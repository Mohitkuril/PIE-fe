"""Local synthetic PieHire stack, with a private PostgreSQL instance and no user database."""

import argparse
import os
import secrets
import shutil
import socket
import subprocess
import sys
import tempfile
from contextlib import chdir
from pathlib import Path

repo = Path(__file__).resolve().parents[2]
source = repo.parent / "pie-backend"
web = repo / "node_modules/.cache/pie-qa-web"
control = web.parent / "pie-qa-control"


def read_worker(sock, stop):
    """Serve the same app with its own engine and pool for the optional concurrency comparison."""
    import threading

    import uvicorn
    from app.main import app

    server = uvicorn.Server(uvicorn.Config(app, access_log=False, log_level="warning"))

    def watch():
        stop.wait(5400)
        server.should_exit = True

    threading.Thread(target=watch, daemon=True).start()
    server.run(sockets=[sock])


def local_mailbox():
    import re
    import ssl
    from email import policy
    from email.parser import BytesParser

    sys.path.append(str(control.parent / "pie-qa-mail"))
    import trustme
    from aiosmtpd.controller import Controller

    class Receiver:
        async def handle_DATA(self, server, session, envelope):
            message = BytesParser(policy=policy.default).parsebytes(envelope.content)
            name, _, domain = str(message["To"]).partition("@")
            if domain != "example.com" or name not in (
                "acorn",
                "birch",
                "cedar",
                "loadlab",
            ):
                return "550 Unexpected QA recipient"
            body = message.get_body(preferencelist=("html",)).get_content()
            code = re.search(r"<span>([0-9]{6})</span>", body)
            if not code or not session.ssl:
                return "550 Expected login code over TLS"
            (control / (name + ".otp")).write_text(code[1])
            print("Local SMTP received login code via STARTTLS", flush=True)
            return "250 OK"

    tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    trustme.CA().issue_cert("127.0.0.1").configure_cert(tls)
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    smtp = Controller(
        Receiver(),
        hostname="127.0.0.1",
        port=port,
        tls_context=tls,
        require_starttls=True,
        ready_timeout=15,
    )
    smtp.start()
    os.environ.update(MAIL_SERVER="127.0.0.1", MAIL_PORT=str(port), MAIL_PASSWORD="")
    return smtp


def seed_applications(session, company):
    from app.modules.hire.context import resolve_pie_principal
    from app.modules.hire.db import HireDB

    db = HireDB(session)
    with db.transaction():
        user = resolve_pie_principal(db, company)
        owner = {"owner_id": user.id, "org_id": user.org_id}
        role = (
            db.table("ats_roles").insert({**owner, "title": "QA Engineer"}).execute()[0]
        )
        for index in range(29):
            name = "Alpha Applicant" if not index else f"QA Applicant {index:02}"
            person = (
                db.table("ats_candidates")
                .insert(
                    {
                        **owner,
                        "full_name": name,
                        "email": f"applicant{index}@example.com",
                    }
                )
                .execute()[0]
            )
            db.table("ats_applications").insert(
                {**owner, "candidate_id": person["id"], "role_id": role["id"]}
            ).execute()


def rehearse(engine, rows):
    """Only for the newly created local cluster with generated data."""
    from time import perf_counter

    from alembic import command
    from alembic.config import Config
    from sqlalchemy import text

    shutil.copytree(
        source / "alembic", "alembic", ignore=shutil.ignore_patterns("__pycache__")
    )
    shutil.copyfile(source / "alembic.ini", "alembic.ini")
    config = Config("alembic.ini")
    command.stamp(config, "head")
    for cycle in range(2):
        start = perf_counter()
        command.downgrade(config, "f4a5b6c7d8e9")
        middle = perf_counter()
        command.upgrade(config, "head")
        end = perf_counter()
        with engine.connect() as conn:
            total, valid = conn.execute(
                text(
                    "SELECT count(*), count(*) FILTER (WHERE report_status = COALESCE(raw_json->>'status','COMPLETED')) FROM analysis_results"
                )
            ).one()
            if valid != rows + 24 or valid != total:
                raise RuntimeError("Status or row count mismatch")
            if conn.scalar(text("SELECT count(*) FROM analysis_jobs")) != 0:
                raise RuntimeError("Unexpected analysis jobs")
            if (
                conn.scalar(
                    text("SELECT count(*) FROM candidates WHERE phone_key='9123456789'")
                )
                != 1
            ):
                raise RuntimeError("Phone key mismatch")
        print(
            f"Cycle {cycle + 1}: downgrade {middle - start:.2f}s upgrade {end - middle:.2f}s verified {total} analyses",
            flush=True,
        )


def verify_backup(engine, bin, rows):
    import importlib.util
    import tarfile

    import psycopg2

    spec = importlib.util.spec_from_file_location(
        "backup", source / "scripts/backup.py"
    )
    backup = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(backup)
    uploads = Path("uploads")
    uploads.mkdir(exist_ok=True)
    (uploads / "qa.txt").write_text("synthetic")
    os.environ["PG_BINDIR"] = str(bin)
    completed = []

    class RehearsalDone(Exception):
        pass

    def advance(seconds):
        assert seconds == 86400
        new = set(Path("backups").glob("*/COMPLETE")) - set(completed)
        assert len(new) == 1
        completed.extend(new)
        if len(completed) == 2:
            raise RehearsalDone
        (uploads / "qa.txt").write_text("second snapshot")

    try:
        backup.run_backups(Path("backups"), uploads, daily=True, wait=advance)
    except RehearsalDone:
        pass
    assert len(completed) == 2
    with tarfile.open(completed[0].parent / "uploads.tar.gz") as archive:
        assert archive.extractfile("uploads/qa.txt").read() == b"synthetic"
    dest = completed[1].parent
    with tarfile.open(dest / "uploads.tar.gz") as archive:
        assert archive.extractfile("uploads/qa.txt").read() == b"second snapshot"
    # The launcher checked the cluster's data directory before creating any tables.
    with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as conn:
        conn.exec_driver_sql("CREATE DATABASE qa_restore")
    url = engine.url
    subprocess.run(
        [
            str(bin / "pg_restore.exe"),
            "-w",
            "--exit-on-error",
            "-d",
            "qa_restore",
            str(dest / "database.dump"),
        ],
        env={
            **os.environ,
            "PGHOST": url.host,
            "PGPORT": str(url.port),
            "PGUSER": url.username,
            "PGPASSWORD": url.password,
        },
        check=True,
    )
    conn = psycopg2.connect(
        host=url.host,
        port=url.port,
        user=url.username,
        password=url.password,
        dbname="qa_restore",
    )
    with conn.cursor() as cur:
        cur.execute("SELECT count(*) FROM analysis_results")
        assert cur.fetchone()[0] == rows + 24
    conn.close()
    print("Database restore and archived upload verified", flush=True)


def serve(options):
    sys.path.insert(0, str(Path.cwd()))
    # Inherit only the Windows and tool paths needed by the disposable stack.
    for key in list(os.environ):
        if key.upper() not in {
            "PATH",
            "PATHEXT",
            "SYSTEMROOT",
            "WINDIR",
            "COMSPEC",
            "USERPROFILE",
            "TEMP",
            "TMP",
            "PG_BINDIR",
            "LOCALAPPDATA",
            "APPDATA",
            "PROGRAMDATA",
        }:
            del os.environ[key]
    from_source = source / "app"
    shutil.copytree(
        from_source,
        Path.cwd() / "app",
        ignore=shutil.ignore_patterns("__pycache__", ".env*", "*.pyc", "uploads"),
    )
    shutil.copyfile(source / "conftest.py", "conftest.py")
    bin = Path(os.environ.get("PG_BINDIR", r"C:\Program Files\PostgreSQL\15\bin"))
    here = Path.cwd()
    data = here / "pgdata"
    pw = secrets.token_hex(18)
    password_file = here / "test_password"
    password_file.write_text(pw + "\n")
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = str(sock.getsockname()[1])

    def run(*args):
        proc = subprocess.run(
            list(map(str, args)),
            creationflags=0
            if args[0] == sys.executable
            else getattr(subprocess, "CREATE_NO_WINDOW", 0),
            check=False,
        )
        if proc.returncode:
            raise RuntimeError(
                f"test step failed: {Path(args[0]).name} ({proc.returncode})"
            )

    run(
        bin / "initdb.exe",
        "-D",
        data,
        "-U",
        "pie_scratch",
        "--auth=scram-sha-256",
        "--encoding=UTF8",
        "--locale=C",
        "--pwfile=" + str(password_file),
    )
    os.environ.update(
        POSTGRES_SERVER="127.0.0.1",
        POSTGRES_PORT=port,
        POSTGRES_DB="postgres",
        POSTGRES_USER="pie_scratch",
        POSTGRES_PASSWORD=pw,
        PIE_AI_DISABLED="1",
        HIRE_TEST_DATABASE_URL=f"postgresql+psycopg2://pie_scratch:{pw}@127.0.0.1:{port}/postgres",
    )
    smtp = None
    workers = []
    try:
        run(
            bin / "pg_ctl.exe",
            "-D",
            data,
            "-w",
            "-l",
            here / "pg.log",
            "-o",
            "-p "
            + port
            + " -h 127.0.0.1 -c shared_buffers=16MB"
            + (
                " -c shared_preload_libraries=pg_stat_statements"
                if options.profile
                else ""
            ),
            "start",
        )
        import psycopg2

        with (
            psycopg2.connect(
                host="127.0.0.1",
                port=port,
                dbname="postgres",
                user="pie_scratch",
                password=pw,
            ) as conn,
            conn.cursor() as cur,
        ):
            cur.execute("SHOW data_directory")
            if Path(cur.fetchone()[0]).resolve() != data.resolve():
                raise RuntimeError("Incorrect test cluster")
        conn.close()
        if options.postgres_tests:
            # The database above was created by this invocation. Fixtures drop tables.
            shutil.copyfile(source / "pytest.ini", "pytest.ini")
            run(
                sys.executable,
                "-B",
                "-m",
                "pytest",
                "-q",
                "--tb=short",
                "app/modules/hire/tests/test_hire.py",
                "app/modules/credits/tests/test_credits_and_dashboard.py",
                "app/modules/candidates/tests/test_candidate_pool.py",
                "-k",
                "parallel or concurrent or unified_dashboard or pagination or client_portal or assessment_end_to_end or normalized_phone",
            )
            return
        import importlib
        import threading
        import time

        control.mkdir(exist_ok=True)
        os.environ.update(
            RATE_LIMIT_PUBLIC_PER_IP="50000",
            RATE_LIMIT_AUTHENTICATED_PER_IP="50000",
            SECRET_KEY=secrets.token_hex(32),
            AUTH_COOKIE_SECURE="false",
            RATE_LIMIT_AUTH_PER_IP="100",
            RATE_LIMIT_AUTH_PER_IDENTIFIER="50",
            RATE_LIMIT_OTP_PER_IDENTIFIER="50",
            REDIS_URL="",
            MAIL_SERVER="127.0.0.1",
        )
        if options.smtp:
            smtp = local_mailbox()
        import conftest
        import uvicorn
        from app.core.database import SessionLocal, engine
        from app.core.security import get_password_hash
        from app.main import app
        from app.modules.analysis.models import AnalysisResult
        from app.modules.candidates.models import Candidate
        from app.modules.jobs.models import JDStatus, JobDescription
        from app.modules.org.models import Company, CompanyStatus
        from app.modules.resumes.models import Resume
        from app.shared.db.base import Base
        from fastapi import HTTPException
        from fastapi.responses import FileResponse
        from sqlalchemy import insert

        if engine.url.host != "127.0.0.1" or engine.url.port != int(port):
            raise RuntimeError("Unexpected application database")
        Base.metadata.create_all(bind=engine)
        password = secrets.token_urlsafe(18) + "Z9!"
        password_hash = get_password_hash(password)
        with SessionLocal() as s:
            conftest.seed_features(s, [])
            for name, n in [
                ("Acorn", 24),
                ("Birch", 1),
                ("Cedar", 0),
                ("Loadlab", options.rows),
            ]:
                email = name.lower() + "@example.com"
                org = Company(
                    admin_name=name + " Recruiter",
                    email=email,
                    name=name + " QA",
                    password_hash=password_hash,
                    status=CompanyStatus.ACTIVE,
                    is_active=True,
                    is_blocked=False,
                    remaining_credits=100,
                )
                s.add(org)
                s.commit()
                cid = org.id
                codes = ("HIRE",) if name == "Birch" else ("PIE", "HIRE")
                conftest.seed_features(s, [cid], codes)
                if name == "Cedar":
                    continue
                job = JobDescription(
                    company_id=cid,
                    created_by_user_id=cid,
                    title=name + " Backend Engineer",
                    description="Build reliable Python API services for hiring teams.",
                    department="Engineering",
                    experience_level="Mid",
                    status=JDStatus.OPEN,
                    must_have_skills=["Python"],
                )
                s.add(job)
                s.flush()
                jd = job.id
                for start in range(0, n, 500):
                    seq = range(start, min(start + 500, n))
                    ids = list(
                        s.scalars(
                            insert(Candidate).returning(Candidate.id),
                            [
                                {
                                    "company_id": cid,
                                    "full_name": f"{name} Demo {i:05d}",
                                    "email": f"{name.lower()}{i}@example.com",
                                    "phone": "+91 91234 56789"
                                    if name == "Loadlab" and i == 0
                                    else None,
                                }
                                for i in seq
                            ],
                        )
                    )
                    if name == "Birch":
                        continue
                    resumes = list(
                        s.scalars(
                            insert(Resume).returning(Resume.id),
                            [
                                {
                                    "company_id": cid,
                                    "candidate_id": i,
                                    "job_description_id": jd,
                                    "uploaded_by_user_id": cid,
                                    "file_name": "demo.pdf",
                                    "file_type": "pdf",
                                    "file_path": "demo.pdf",
                                    "file_size": 10,
                                    "upload_status": "PROCESSED",
                                }
                                for i in ids
                            ],
                        )
                    )
                    s.execute(
                        insert(AnalysisResult),
                        [
                            {
                                "resume_id": rid,
                                "job_description_id": jd,
                                "score": 80,
                                "strengths": [],
                                "risks": [],
                                "raw_json": {
                                    "status": "FAILED"
                                    if options.mixed
                                    and name == "Loadlab"
                                    and i % 10 == 0
                                    else "COMPLETED",
                                    "job_title": job.title,
                                    "global_context": {
                                        "candidate_name": f"{name} Demo {i:05d}",
                                        "executive_summary": "x" * 4096,
                                    },
                                },
                            }
                            for rid, i in zip(resumes, seq)
                        ],
                    )
                s.commit()
                if name == "Acorn":
                    seed_applications(s, org)
                print("SEEDED", name, n, flush=True)
        if options.rehearse:
            rehearse(engine, options.rows)
        if options.backup:
            verify_backup(engine, bin, options.rows)
        with engine.begin() as conn:
            conn.exec_driver_sql("ANALYZE")
            if options.profile:
                conn.exec_driver_sql("CREATE EXTENSION pg_stat_statements")
                conn.exec_driver_sql("SELECT pg_stat_statements_reset()")
        auth = importlib.import_module("app.modules.auth.router")

        def mailbox(email, code, **kwargs):
            name = email.partition("@")[0]
            assert name in ("acorn", "birch", "loadlab", "cedar")
            (control / (name + ".otp")).write_text(code)

        if not options.smtp:
            auth.send_otp_email = mailbox
        if options.offline_interviews:
            # Use a deterministic question bank in this disposable copy only.
            from app.modules.hire.services import assessment, recruiter

            def offline_ai(system, user, fallback, *args, **kwargs):
                return fallback

            assessment.ai_json = offline_ai
            recruiter.plan_round = lambda *args, **kwargs: {
                "question_count": 2,
                "duration_min": 20,
            }
        # The browser uses the website at /. Keep all API endpoints under /api/v1.
        app.router.routes[:] = [
            r for r in app.router.routes if getattr(r, "path", None) != "/"
        ]

        @app.get("/{path:path}", include_in_schema=False)
        def asset(path: str):
            if path.startswith("api/"):
                raise HTTPException(404)
            target = (web / path).resolve()
            if not target.is_relative_to(web):
                raise HTTPException(404)
            if not target.is_file():
                if path.startswith("remotes/") or target.suffix:
                    raise HTTPException(404)
                target = web / "index.html"
            return FileResponse(target, headers={"Cache-Control": "no-cache"})

        (control / "stop").unlink(missing_ok=True)
        (control / "rows").write_text(str(options.rows))
        if options.offline_interviews:
            (control / "offline").touch()
        (control / "password").write_text(password)
        server = uvicorn.Server(
            uvicorn.Config(
                app, host="127.0.0.1", port=58124, access_log=False, log_level="warning"
            )
        )

        def watch():
            end = time.monotonic() + 5400
            while time.monotonic() < end and not (control / "stop").exists():
                time.sleep(1)
            server.should_exit = True

        if options.workers > 1:
            import multiprocessing

            ports = [58124]
            ctx = multiprocessing.get_context("spawn")
            finished = ctx.Event()
            for _ in range(options.workers - 1):
                with socket.socket() as sock:
                    sock.bind(("127.0.0.1", 0))
                    ports.append(sock.getsockname()[1])
                    proc = ctx.Process(
                        target=read_worker, args=(sock, finished), daemon=True
                    )
                    proc.start()
                    workers.append(proc)
            (control / "ports").write_text(",".join(map(str, ports)))
        threading.Thread(target=watch, daemon=True).start()
        print("LOCAL QA START 58124", flush=True)
        server.run()
        if options.profile:
            with engine.connect() as conn:
                for query, calls, ms, total_ms in conn.exec_driver_sql(
                    "SELECT query, calls, mean_exec_time, total_exec_time FROM pg_stat_statements "
                    "WHERE calls >= 3 ORDER BY total_exec_time DESC LIMIT 18"
                ):
                    print(
                        f"{calls} calls {ms:.2f}ms mean {total_ms:.0f}ms total",
                        " ".join(query.split())[:125],
                    )
    finally:
        if workers:
            finished.set()
            for proc in workers:
                proc.join(timeout=15)
                if proc.is_alive():
                    proc.terminate()
                    proc.join()
        if smtp is not None:
            smtp.stop()
        if (data / "postmaster.pid").is_file():
            run(bin / "pg_ctl.exe", "-D", data, "-w", "-m", "fast", "stop")
        for key in (
            "password",
            "acorn.otp",
            "birch.otp",
            "cedar.otp",
            "loadlab.otp",
            "rows",
            "offline",
            "invite",
            "ports",
        ):
            if options.postgres_tests:
                break
            (control / key).unlink(missing_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rows", type=int, choices=[1000, 5000, 50000], default=5000)
    parser.add_argument("--workers", type=int, choices=[1, 2, 3, 4], default=1)
    parser.add_argument("--mixed", action="store_true")
    parser.add_argument("--rehearse", action="store_true")
    parser.add_argument("--profile", action="store_true")
    parser.add_argument("--backup", action="store_true")
    parser.add_argument(
        "--smtp",
        action="store_true",
        help="Receive real OTP messages over loopback STARTTLS",
    )
    parser.add_argument(
        "--release",
        action="store_true",
        help="Use the complete assembled root/dist build",
    )
    parser.add_argument("--offline-interviews", action="store_true")
    parser.add_argument("--qa", action="store_true", help="Serve the isolated assembled shell")
    parser.add_argument(
        "--postgres-tests",
        action="store_true",
        help="Run focused tests in a dedicated cluster, then stop",
    )
    options = parser.parse_args()
    if options.release:
        web = repo / "root/dist"
    if options.qa:
        web = repo / "node_modules/.cache/pie-final-shell"
    if not options.postgres_tests:
        if not (web / "index.html").is_file():
            raise SystemExit("Build the frontend first. See scripts/local-qa/README.md")
        with socket.socket() as probe:
            probe.bind(("127.0.0.1", 58124))
    with tempfile.TemporaryDirectory(prefix="pie-local-") as scratch, chdir(scratch):
        serve(options)
