# Local PieHire browser and API checks

Run from the PIE-fe root in PowerShell. These checks use a sibling `pie-backend` checkout with its virtual environment, Node 24.4+ with the frontend packages installed, PostgreSQL 15 tools and Chrome or Edge. The Python environment needs the backend test dependencies, psycopg2 and aiohttp. Set `PG_BINDIR` if the PostgreSQL executables are outside the standard Windows install directory.

## Start a clean run

```powershell
node scripts/local-qa/build.mjs
../pie-backend/venv/Scripts/python.exe -B scripts/local-qa/serve.py
```

Wait for `LOCAL QA START 58124`. The build covers the shell and the eleven remotes used by these tests. The launcher copies backend source to a temporary directory, starts a private password-protected PostgreSQL cluster, creates the current schema from model metadata and serves the UI and API on 127.0.0.1. It uses dummy accounts, disables AI and substitutes a local OTP mailbox. It raises per-IP limits for the shared loopback address. This setup does not verify upgrades, email delivery or deployment configuration.

## Exercise browser flows

Use another PowerShell window in the same directory. Run once per fresh database so the first-visit, creation and count assertions have the expected starting data. The browser checks use disposable profiles. A failed assertion, HTTP error, page exception or detected layout overflow gives a nonzero exit code.

```powershell
node scripts/local-qa/browser.mjs public
node scripts/local-qa/browser.mjs firstVisit
node scripts/local-qa/browser.mjs account
node scripts/local-qa/browser.mjs jobflow
node scripts/local-qa/browser.mjs intel
```

To use Edge, set `$env:QA_BROWSER = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'` before the relevant command. Chrome is the default.

| Suite | What it checks |
| --- | --- |
| public | Home, redirects from /old, /new and /new2, login, scrolling and an incomplete invitation |
| motion | Reduced motion, loading animation code on demand, scroll progress and cleanup |
| firstVisit | Cedar's initial Hire requests succeed on the first attempt |
| account | OTP, paging, search, duplicate phone reuse, logout and switching to a Hire-only company |
| jobflow | Add and reload a job, view analysis selection and open narrow-screen dashboard, candidate and ATS routes |
| intel | Enable Intelligence, page through 29 applications, search, sort, clear filters and open details |
| invitation | Open the valid public link created by journeys.py, enter candidate details and advance to screening on a phone viewport |

## Rehearse the assembled release

Use Python 3.11+ with the backend requirements (including quickjs-ng) and httpx. The optional SMTP fixture installs into an ignored QA directory.

```powershell
$python = '../pie-backend/venv/Scripts/python.exe'
& $python -m pip install --only-binary=:all: --target node_modules/.cache/pie-qa-mail aiosmtpd==1.4.6 trustme==1.2.1
$env:VITE_API_BASE_URL = '/api/v1'
$env:VITE_PUBLIC_ORIGIN = ''
$env:LOCAL_DEV = '0'
pnpm run build:gated
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
& $python -B scripts/local-qa/serve.py --release --smtp --offline-interviews --workers 3 --rehearse
```

The release option serves `root/dist`. The SMTP option routes the regular login email to an in-process loopback mailbox with STARTTLS and checks the received HTML for the OTP. The offline option supplies two deterministic assessment questions and fallback scoring. Run the browser flows above first, then run the following commands in the second terminal.

```powershell
../pie-backend/venv/Scripts/python.exe -B scripts/local-qa/journeys.py
node scripts/local-qa/browser.mjs invitation
```

The API test uploads the same generated DOCX twice, checks the extracted email and résumé history, signs in to the client portal and completes a coding interview. It checks three JavaScript cases using the backend engine, one interview credit, a timestamped observation and the final recruiter report.

### Additional local checks

- Add `--backup` to the release server command to run two scheduled snapshots with a simulated 24-hour wait, check both upload versions and restore the second database dump into a separate disposable database.
- Run `node scripts/local-qa/browser.mjs media` for simulated devices only. Use `performance` for three cache-disabled trials of each public page at 390 px, 4× CPU slowdown, 80 ms latency and 10 Mbps down. The report includes median LCP and maximum CLS. Avoid other workloads during timing.
- Run `../pie-backend/venv/Scripts/python.exe -B scripts/local-qa/redis_check.py PATH_TO_REDIS_SERVER` with a trusted local Redis executable. This starts a password-protected loopback instance, tests the limit with three clients, checks fallback while stopped and checks reconnection after restart. It uses a disposable directory with persistence disabled.
- For a separate large-data run start the server with `--release --workers 3 --mixed --rows 50000`. Run `../pie-backend/venv/Scripts/python.exe -B scripts/local-qa/load.py --distribute --ten` after all workers are ready. Avoid running other suites during the measurement.
- Run `../pie-backend/venv/Scripts/python.exe -B scripts/local-qa/load.py --distribute --writes` last. Ten readers and one writer share the Loadlab tenant for three minutes. Each successful insert is followed by a one-second pause. The final check validates both filtered and overall totals on every worker. Restart the fixture before repeating because this run changes the seed counts.

The rehearsal stamps the disposable schema at head, downgrades to `f4a5b6c7d8e9`, upgrades to head and repeats. It checks phone normalization, derived statuses and the empty job queue. It cannot assess historical schema drift or active locks on a deployed database. The independent command `../pie-backend/venv/Scripts/python.exe -B scripts/local-qa/serve.py --postgres-tests` creates a separate cluster, runs selected PostgreSQL tests and exits.

## Measure reads

For comparable timings, finish the browser runs and other builds first. Append `--smoke` for a 20-second check of the three concurrency levels without a warm-up.

```powershell
../pie-backend/venv/Scripts/python.exe -B scripts/local-qa/load.py
```

Discard the first 15-second warm-up block for timing comparisons. The next blocks measure 1, 10 and 30 concurrent readers for 60, 180 and 60 seconds. Readers share one Loadlab session with 5,000 candidates and alternate between dashboard, page one and broad search. The script prints milliseconds and requests per second, checks response contents and fails on errors. Compare p95 manually with the [release tracker](../../docs/pre-release-issues.md). This run measures continuous API reads without user think time.

Use `--rows 1000`, `--rows 5000` or `--rows 50000` on the launcher to change the size. Add `--mixed` for 10% failed analyses, or `--profile` to summarize pg_stat_statements on shutdown. To compare processes, start with `--workers 3`, wait for all workers to finish importing, then pass `--compare` to load.py. The client runs 10 seconds of warm-up and 60 seconds of measurement at 10 readers for each configuration. It assigns readers directly to independent local API ports sharing the same database. This isolates worker scaling from load balancer behavior. The primary process handles sign-in and browser flows. Use `--distribute` to spread the standard load run across workers.

## Stop

```powershell
New-Item -ItemType File -Path node_modules/.cache/pie-qa-control/stop
```

Wait for the launcher to exit. It stops its own cluster and removes the temporary database, password and OTP files. It also shuts down automatically after 90 minutes. The UI build stays under `node_modules/.cache/pie-qa-web` for reuse. Rebuild after frontend changes and restart after backend changes.
