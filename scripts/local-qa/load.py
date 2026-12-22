"""Exercise only the isolated PieHire QA fixture on loopback. No external target option."""

import argparse
import asyncio
import math
import secrets
import time
from collections import Counter, defaultdict
from pathlib import Path

import aiohttp

BASE = "http://127.0.0.1:58124/api/v1"
CONTROL = Path("node_modules/.cache/pie-qa-control")
PATHS = {
    "dashboard": "/dashboard/unified",
    "pool": "/candidates?page=1&page_size=20",
    "search": "/candidates?page=1&page_size=20&search=Loadlab",
}


def stats(values):
    values = sorted(values)
    return (
        " ".join(
            f"p{q}={values[math.ceil(len(values) * q / 100) - 1]:.1f}"
            for q in [50, 95, 99]
        )
        if values
        else "empty"
    )


async def exercise(client, users, duration, token, origins, writes=False):
    expected = int((CONTROL / "rows").read_text())
    start = time.perf_counter()
    timings = defaultdict(list)
    status = Counter()
    routes = list(PATHS)
    headers = {"Authorization": "Bearer " + token}
    prefix = "Writer " + secrets.token_hex(5)
    committed = 0

    async def writer():
        nonlocal committed
        while time.perf_counter() - start < duration:
            name = f"{prefix} {committed}"
            t = time.perf_counter()
            async with client.post(
                origins[committed % len(origins)] + "/candidates",
                headers=headers, json={"full_name": name}, allow_redirects=False,
            ) as response:
                assert response.status == 201, response.status
                data = await response.json()
                assert data["created"] and data["full_name"] == name
            committed += 1
            timings["create"].append(1000 * (time.perf_counter() - t))
            await asyncio.sleep(1)

    async def reader(index):
        base = origins[index % len(origins)]
        while time.perf_counter() - start < duration:
            label = routes[index % len(routes)]
            index += 1
            t = time.perf_counter()
            try:
                async with client.get(
                    base + PATHS[label], headers=headers, allow_redirects=False
                ) as resp:
                    if resp.status == 200:
                        payload = await resp.json()
                        if label == "dashboard":
                            assert payload["pie"]["analyses"]["total"] == expected
                            assert len(payload["pie"]["recent"]) == 5
                        else:
                            if writes and label == "pool":
                                assert expected <= payload["total"] <= expected + committed + 1
                            else:
                                assert payload["total"] == expected
                            assert len(payload["items"]) == 20
                            assert all(
                                c["full_name"].startswith("Loadlab ")
                                or (writes and label == "pool" and c["full_name"].startswith(prefix))
                                for c in payload["items"]
                            )
                    else:
                        await resp.read()
                    status[str(resp.status)] += 1
                    if resp.status == 200:
                        timings[label].append(1000 * (time.perf_counter() - t))
            except (
                aiohttp.ClientError,
                TimeoutError,
                AssertionError,
                KeyError,
                TypeError,
                ValueError,
            ) as exc:
                status[type(exc).__name__] += 1
                await asyncio.sleep(0.1)

    tasks = [reader(n) for n in range(users)]
    if writes:
        tasks.append(writer())
    await asyncio.gather(*tasks)
    elapsed = time.perf_counter() - start
    if writes:
        assert committed > 0
        for origin in origins:
            for term, count in (("", expected + committed), (prefix, committed)):
                async with client.get(
                    origin + "/candidates", params={"search": term},
                    headers=headers, allow_redirects=False,
                ) as result:
                    assert result.status == 200 and (await result.json())["total"] == count
        print(f"Verified {committed} creates on all workers", flush=True)
    print(
        f"clients={users} elapsed={elapsed:.1f} throughput={sum(status.values()) / elapsed:.1f}/s status={dict(status)}",
        flush=True,
    )
    for key, data in timings.items():
        print(key, len(data), stats(data), flush=True)
    return not (len(status) == 1 and status["200"] and len(timings) == len(PATHS) + int(writes))


async def run(options):
    async with aiohttp.ClientSession(
        timeout=aiohttp.ClientTimeout(total=20), cookie_jar=aiohttp.DummyCookieJar()
    ) as client:
        identity = {"email": "loadlab@example.com"}
        async with client.post(
            BASE + "/auth/login",
            json={**identity, "password": (CONTROL / "password").read_text()},
            allow_redirects=False,
        ) as r:
            assert (await r.json())["success"]
        async with client.post(
            BASE + "/auth/verify-otp",
            json={**identity, "otp": (CONTROL / "loadlab.otp").read_text()},
            allow_redirects=False,
        ) as r:
            token = (await r.json())["data"]["access_token"]
        errors = False
        origins = [BASE]
        if options.distribute or options.compare:
            ports = (CONTROL / "ports").read_text().split(",")
            origins = [f"http://127.0.0.1:{int(port)}/api/v1" for port in ports]
            # Windows workers import the application after the ports file appears.
            deadline = time.monotonic() + 120
            for base in origins:
                while True:
                    try:
                        async with client.get(
                            base + "/health", allow_redirects=False, timeout=5
                        ) as response:
                            assert response.status == 200, "A QA worker is unavailable"
                            break
                    except (aiohttp.ClientConnectionError, TimeoutError):
                        if time.monotonic() >= deadline:
                            raise
                        await asyncio.sleep(1)
        stages = (
            [(1, 5), (10, 10), (30, 5)]
            if options.smoke
            else [(1, 15), (1, 60), (10, 180), (30, 60)]
        )
        if options.compare or options.ten:
            stages = [(10, 10), (10, 60)]
        if options.writes:
            stages = [(10, 180)]
        for group in [[BASE], origins] if options.compare else [origins]:
            print(f"Worker processes: {len(group)}", flush=True)
            for users, seconds in stages:
                errors |= await exercise(client, users, seconds, token, group, options.writes)
        if errors:
            raise SystemExit("One or more responses failed validation")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--writes", action="store_true", help="Add a candidate writer for 180s on a fresh fixture")
    mode.add_argument("--ten", action="store_true", help="Warm up for 10s then measure ten readers for 60s")
    mode.add_argument(
        "--compare",
        action="store_true",
        help="Compare one and all workers at ten readers",
    )
    mode.add_argument(
        "--smoke",
        action="store_true",
        help="Run a short validation at each concurrency level",
    )
    if not __debug__:
        parser.error(
            "Run without Python optimization to keep response assertions enabled"
        )
    parser.add_argument(
        "--distribute",
        action="store_true",
        help="Spread readers over the fixture's workers",
    )
    asyncio.run(run(parser.parse_args()))
