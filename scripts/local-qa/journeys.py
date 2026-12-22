"""Verify CV intake, client access, a coding interview and the resulting report on the local fixture."""

import io
from pathlib import Path
from uuid import uuid4

import httpx
from docx import Document

CONTROL = Path("node_modules/.cache/pie-qa-control")
BASE = "http://127.0.0.1:58124/api/v1/"


def call(client, path, *, status=200, **kwargs):
    response = client.request(
        "POST" if "json" in kwargs or "files" in kwargs else "GET", path, **kwargs
    )
    if response.status_code != status:
        raise RuntimeError(
            f"{path.split('/')[0]} request returned {response.status_code}: {response.text[:180]}"
        )
    return response.json()


def sign_in(staff):
    identity = {"email": "acorn@example.com"}
    call(
        staff,
        "auth/login",
        json={**identity, "password": (CONTROL / "password").read_text()},
    )
    result = call(
        staff,
        "auth/verify-otp",
        json={**identity, "otp": (CONTROL / "acorn.otp").read_text()},
    )
    staff.headers["Authorization"] = "Bearer " + result["data"]["access_token"]


def upload(staff, tag):
    doc = Document()
    email = f"tester{tag}@example.com"
    doc.add_paragraph(
        f"Jordan Example\n{email}\nQA engineer with four years of software experience."
    )
    buf = io.BytesIO()
    doc.save(buf)
    files = {
        "file": (
            "Jordan.docx",
            buf.getvalue(),
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        )
    }
    result = call(staff, "candidates/upload", status=201, files=files)
    assert (
        result["created"] and result["email"] == email and len(result["resumes"]) == 1
    )
    again = call(staff, "candidates/upload", status=201, files=files)
    assert (
        not again["created"]
        and result["id"] == again["id"]
        and len(again["resumes"]) == 2
    )
    print("DOCX extraction, duplicate upload and resume history passed", flush=True)


def portal(staff, public, tag):
    name = f"QA partner {tag}"
    email = f"manager{tag}@example.com"
    call(staff, "hire/ats/clients", json={"name": name, "spoc_email": email})
    clients = call(staff, "hire/ats/clients")
    rows = clients["rows"] if isinstance(clients, dict) else clients
    client_id = next(row["id"] for row in rows if row["name"] == name)
    acct = call(
        staff,
        f"hire/clients/{client_id}/accounts",
        json={"email": email, "name": "QA manager"},
    )
    login = call(
        public,
        "hire/public/client-portal/login",
        json={"email": email, "code": acct["code"]},
    )
    ws = call(
        public,
        "hire/client-portal/workspace",
        headers={"X-Hire-Client-Token": login["token"]},
    )
    assert ws["name"] == "QA manager"
    print("Client account, portal sign-in and workspace passed", flush=True)


def balance(staff):
    credits = call(staff, "dashboard/unified")["shared"]["credits"]
    return next(
        row["balance"] for row in credits if row["credit_type"] == "ai_interview"
    )


def interview(staff, candidate, tag):
    iv = call(
        staff,
        "hire/interviews",
        json={
            "title": "QA Developer " + tag,
            "role_type": "coding",
            "modes": ["text"],
            "skills": "JavaScript, algorithms",
            "difficulty": "mid",
        },
    )
    initial = balance(staff)
    invite = "hire/public/assessments/" + iv["link_token"]
    call(candidate, invite)
    (CONTROL / "invite").write_text(iv["link_token"])
    start = call(
        candidate,
        invite + "/attempts",
        json={
            "name": "Jordan Example",
            "email": f"tester{tag}@example.com",
            "phone": "2025550148",
            "experience": 4,
            "monitoringConsent": True,
            "mode": "text",
        },
    )
    assert balance(staff) == initial - 1
    candidate.headers["X-Attempt-Key"] = start["attemptKey"]
    path = "hire/public/attempts/" + start["attemptId"]
    turn = start["turn"]
    assert turn["kind"] == "coding"
    for _ in range(start["total"]):
        data = {
            "answer": "One pass tracks the best sum ending here and the best seen so far. It is linear time and constant space.",
            "responseMs": 32000,
            "signals": {},
            "testResults": {},
        }
        if turn["kind"] == "coding":
            data.update(
                codeLanguage="javascript",
                code=(
                    "function solve(a){let best=a[0],s=0;for(const x of a){s=Math.max(x,s+x);"
                    "best=Math.max(best,s)}return best}"
                ),
            )
        result = call(candidate, path + "/turns/" + turn["id"], json=data)
        if result.get("done"):
            break
        turn = result["turn"]
    event = {"kind": "tabSwitch", "at": 12, "severity": "low"}
    call(
        candidate,
        path + "/finalize",
        json={"mode": "text", "proctor": {"tabSwitch": 1}, "timeline": [event]},
    )
    reports = call(staff, "hire/reports")
    rows = reports["rows"] if isinstance(reports, dict) else reports
    report = next(row for row in rows if row["attempt_id"] == start["attemptId"])
    detail = call(staff, "hire/reports/" + report["id"])
    assert detail["report"]["details"]["forensics_timeline"] == [event]
    assert len(detail["turns"]) == 2 and balance(staff) == initial - 1
    execution = detail["turns"][0]["execution_result"]
    assert execution["total"] == execution["passed"] == 3, execution
    print(
        "Interview, 3 coding cases, explanation, single debit, timeline and report passed"
    )


if __name__ == "__main__":
    if not __debug__ or not (CONTROL / "offline").is_file():
        raise SystemExit(
            "Use the disposable serve.py --offline-interviews fixture with assertions enabled"
        )
    tag = uuid4().hex[:8]
    with httpx.Client(base_url=BASE, trust_env=False, timeout=60) as staff:
        sign_in(staff)
        upload(staff, tag)
        with httpx.Client(base_url=BASE, trust_env=False, timeout=60) as public:
            portal(staff, public, tag)
        with httpx.Client(base_url=BASE, trust_env=False, timeout=60) as candidate:
            interview(staff, candidate, tag)
