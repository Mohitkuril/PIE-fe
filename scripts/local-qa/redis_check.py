"""Test shared limits, outage fallback and reconnection on disposable Redis."""
import os
import secrets
import socket
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from contextlib import chdir, contextmanager
from pathlib import Path

import redis
from redis.backoff import NoBackoff
from redis.retry import Retry


@contextmanager
def server(executable, port, password):
    process = subprocess.Popen(
        [executable, "--bind", "127.0.0.1", "--port", str(port),
         "--save", "", "--appendonly", "no", "--requirepass", password],
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
    )
    client = redis.Redis(host="127.0.0.1", port=port, password=password,
                         socket_connect_timeout=1, socket_timeout=1,
                         retry=Retry(NoBackoff(), 0))
    try:
        for _ in range(100):
            if process.poll() is not None:
                raise RuntimeError("Redis exited before startup")
            try:
                if client.ping():
                    break
            except (redis.ConnectionError, redis.TimeoutError):
                time.sleep(0.1)
        else:
            raise RuntimeError("No Redis response")
        print("Loopback Redis ready", flush=True)
        yield
    finally:
        if process.poll() is None:
            try:
                client.execute_command("SHUTDOWN", "NOSAVE")
            except (redis.ConnectionError, redis.TimeoutError):
                pass
            finally:
                if process.poll() is None:
                    process.terminate()
                process.wait(timeout=10)
        client.close()


def check(executable):
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    password = secrets.token_hex(24)
    os.environ.update(REDIS_URL=f"redis://:{password}@127.0.0.1:{port}",
                      RATE_LIMIT_ENABLED="true", POSTGRES_SERVER="127.0.0.1")
    sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "pie-backend"))
    import conftest  # noqa: F401
    from app.core.rate_limiter import RateLimiter

    workers = [RateLimiter() for _ in range(3)]
    with server(executable, port, password):
        assert all(worker.shared_ready() for worker in workers)
        with ThreadPoolExecutor(10) as pool:
            results = list(pool.map(lambda i: workers[i % 3].is_allowed("qa", 5)[0], range(30)))
        assert sum(results) == 5
        print("Shared limit passed", flush=True)
    assert not workers[0].shared_ready()
    assert workers[0].is_allowed("offline", 1)[0]
    assert not workers[0].is_allowed("offline", 1)[0]
    with server(executable, port, password):
        assert all(worker.shared_ready() for worker in workers)
        assert workers[0].is_allowed("again", 1)[0]
        assert not workers[1].is_allowed("again", 1)[0]
    print("Redis shared limit, outage fallback and reconnection passed")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Assertions must be enabled")
    executable = Path(sys.argv[1]).resolve(strict=True)
    with tempfile.TemporaryDirectory() as directory, chdir(directory):
        check(executable)
