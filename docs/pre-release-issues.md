# PieHire pre-release issue tracker

## Paused on 25 December 2026 — resume after backend deployment

- Frontend base `d2738be`. The isolated shell uses `/api/v1`, disables Vercel analytics outside Vercel unless explicitly enabled, and passed typechecking, targeted lint and distribution checks for the homepage, shell and 28 remotes. The largest shell chunk measured 488 KB. Both simulated daily backups and the restore check passed.
- The previous build called localhost:8000 and requested an unavailable analytics script. The replacement browser suite was paused before verification. Do not count login, the full browser rerun or mobile timings as signed off. Keep mixed-load latency open. The last local three-minute run validated 4,536 reads and 138 writes, with p95 dashboard 1,459 ms, list 624 ms and search 1,150 ms under host contention.
- Resume with the deployed API URL and release revision. Verify health, readiness, migration state, frontend API settings, CORS, cookies and session refresh. Rerun browser journeys, mobile timing and authorized load tests on a test environment. Keep media simulated and do not repeat the one-time email. Docker Desktop was unavailable locally.

17 December 2026 · [PIE-fe](../) at `1e926ed` · [pie-backend](../../pie-backend/) at `373f77f`

**Release status — local verification completed with open performance and infrastructure items.** See the [latest results](#release-rehearsal) for performance, integrations and outstanding deployment work. Four migrations are required. Earlier test runs are retained for comparison. No hosted environment was available.

Both working trees already had local edits. The hashes identify their base revisions. Paths below start at the indicated repository root. The initial review used synthetic records and local test doubles. This follow-up changed application code in both repositories and did not access production accounts.

<a id="release-rehearsal"></a>

## Local release rehearsal

The [replay guide](../scripts/local-qa/README.md) describes the isolated Windows setup. A non-loopback database was configured in the backend checkout. These checks used disposable PostgreSQL 15 databases with synthetic data. No changes were made to the configured database, DNS, cloud services or a deployed site.

### Latest local verification on 22 December 2026

The current homepage serves the previous /new2 design. The current shell redirects /old, /new and /new2 to /. The initial website page chunk fell from 192.27 KB to 78.27 KB before compression. The 114.89 KB animation module loads independently. Workspace layouts load on demand and the assembled HTML preloads shared and route-specific assets. The shell and website passed typechecking. All 28 assembled remotes passed verification.

The Chrome public checks covered the homepage, redirects and login at 1440, 360 and 768 px. Signed-in flows passed for first visit, account switching, candidate paging and duplicates, job creation, Intelligence, client and assessment journeys and a mobile invitation. These ran on the same synthetic database. The public checks were rerun after rebuilding the updated routes.

| Page | Three mobile LCP samples in ms | Median | Maximum CLS |
| --- | --- | ---: | ---: |
| Home, initial | 10,196 / 4,856 / 4,588 | 4,856 ms | 0 |
| Login, initial | 3,164 / 2,652 / 2,696 | 2,696 ms | 0 |
| Home, final | 10,056 / 5,588 / 5,708 | 5,708 ms | 0 |
| Login, final | 3,136 / 3,076 / 3,000 | 3,076 ms | 0 |

**Mobile loading remains open.** Chrome had caching disabled, a 390 px viewport, 4× CPU slowdown, 80 ms latency and 10 Mbps down. Initial trials overlapped with automated tests. The final run followed the motion cleanup fix without other QA suites. The first homepage trial was especially slow on both runs. The old homepage and current page differ, so these timings cannot isolate the effect of the bundle changes. The shared shell theme chunk still exceeds 500 KB before compression. Profile first-load JavaScript, static file compression and request delays separately. The local server recorded some static file responses above one second.

Chrome verified reduced motion avoids the optional bundle. Switching motion on activated scroll progress. Switching back initially left smooth scrolling enabled. The corrected version passed the complete preference-change test. Shell tests passed 59/59. Website tests passed 20/20 serially after two workspace failures under concurrent load. The focused backend rerun passed 12/12 including the limiter, candidate paging and readiness checks.

The API now reuses scalar counts and grouped score totals for repeated reads under the same PostgreSQL snapshot. Keys include the database binding, company and relevant search or caller scope. Each worker retains at most 256 entries for reuse within five seconds. A different visible snapshot bypasses an old count immediately. Local edits, older PostgreSQL versions and unsupported isolation levels bypass reuse. Candidate rows, report details, authorization and credits still come from the live request.

The following tests used three API processes, ten continuous readers, 50,000 candidates and 50,000 analyses with 10% failed. The read-only measurement followed ten seconds of warm-up. The mixed test added one candidate writer with a one-second pause after each successful insert.

| Workload | Read responses | Reads/s | Dashboard p95 | List p95 | Search p95 | Create p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 60 s read-only | 6,498 | 107.4 | 276.3 ms | 124.6 ms | 178.0 ms | — |
| 180 s mixed | 14,359 | 79.7 | 653.3 ms | 117.2 ms | 265.0 ms | 227.1 ms |

All responses passed content checks. All three workers agreed on overall and filtered counts after 159 successful inserts. Ten PostgreSQL regression tests passed, including tenant separation and read-after-write. The read-only results meet the earlier 5,000-row targets at 50,000 rows. **PH-07 remains open for mixed workloads**. Writes to unrelated tables can also invalidate aggregate reuse. Repeat with realistic traffic and distinct searches before sizing infrastructure. Historical runs used varying host loads.

- [x] Three limiter clients sharing a real portable Redis 8.12.2 instance admitted five of 30 concurrent requests. Verified fallback during shutdown and shared enforcement after restart. Automatic command retries are disabled to avoid replay after a timeout.
- [x] Two daily backup iterations ran with a simulated wait. Each preserved a different version of a sample upload. The second database dump restored into an empty database with 50,024 analysis records.
- [ ] The local Docker Desktop Linux engine is unavailable and WSL is absent. The Compose model passed validation. Container startup, the exact Redis 7 image and wall-clock scheduled operation remain unverified.

### Earlier checks on 22 December 2026

- [ ] **PH-07 · Large tenant latency**. A separate three-worker run with 50,000 rows and ten readers passed 1,081 of 1,081 measured requests after warm-up. Throughput was 17.9 requests/s over 60.4 seconds. Dashboard, list and broad search p95 were 1,475.3 ms, 375.4 ms and 695.2 ms respectively. The experimental page/count join and aggregation change were removed after this run. These numbers describe the experiment only. Host conditions varied between runs. Compare old and proposed queries side by side on the same fixture before drawing conclusions.

- [x] The focused backend suite passed 83 tests with three skips. The isolated PostgreSQL run passed all 10 selected tests. Dependency checks and Compose validation with the backups profile passed. See the [operations guide](../../pie-backend/docs/local-operations.md).
- [x] Restored a synthetic PostgreSQL dump to a second database, verified analysis counts and checked an archived upload. The scheduled service still needs a running Docker environment and a retention policy.
- [x] The initial shared limiter test used a Redis test double and three worker instances. The test enforced one five-request limit across 30 concurrent attempts. See the later live Redis test above.
- [x] Repeated duplicate DOCX upload, résumé history, portal login, interview, three JavaScript cases, explanation, one credit debit, timeline and report with the backend QuickJS-NG dependency and deterministic interview responses.
- [x] Gemini returned structured results for synthetic inputs. SMTP accepted the single approved self-addressed test. Inbox delivery remains unconfirmed. No further live messages are part of the replay scripts.
- [x] Simulated Chrome camera and microphone tracks started and stopped without recording. Physical devices were excluded by request.
- [ ] **P1 · Mobile loading**. One 390 px Chrome run with 4× CPU slowdown, 80 ms latency and 10 Mbps down recorded largest contentful paint of 12.65 s on `/`, 13.13 s on `/new2` and 6.18 s on `/login`. All three recorded zero layout shift and no horizontal overflow. PostgreSQL tests were running concurrently. Repeat on an idle machine, inspect the network waterfall and main thread, then compare median timings over several cold loads.

### Earlier release checks

- [x] Frontend lint and workspace typechecks passed. The full test run passed 386 of 387 tests. One invitation test assumed the current browser origin despite an explicit public-origin setting. The corrected test passed in three separate processes with the default origin, an HTTPS origin with a trailing slash and the local QA origin. The changed package passed lint and typecheck. All 387 tests have a passing result across runs.
- [x] Built the shell and 28 remotes with `/api/v1` and same-origin public links. The assembled distribution passed `verify:dist`, including shared React and remote asset paths. Repeat against the exact release host if the frontend and API use separate domains.
- [x] Backend Ruff, 16 import boundaries and single Alembic head passed. The isolated backend suite passed 162 tests with three PostgreSQL-only skips. The separate PostgreSQL run passed including first-visit, credit and duplicate-candidate concurrency.
- [x] Edge checked public routes and Chrome checked login, company switching, first Hire visit, paging, search, duplicate save, job creation, Intelligence and mobile-width views on the assembled release. Chrome opened a valid public invitation signed out, submitted the details step and reached screening at 360 px.
- [x] Local SMTP received login messages via STARTTLS using the real sender and HTML template. The API test uploaded a DOCX twice and checked extraction, one candidate and two résumé history entries. It created a client login, opened its workspace and completed a two-turn interview with three passing server-side JavaScript cases, a single interview debit and a saved observation in the recruiter report.
- [x] Two rollback and forward cycles of all four migrations passed on 50,024 analyses and again on 5,024. Each cycle verified row counts, derived status, normalized phone and an empty analysis job queue. Upgrade times were 3.07 and 3.80 seconds on the larger fixture. These trials started from a model-created schema stamped at head and downgraded to `f4a5b6c7d8e9`. A real historical backup can differ.

### Database performance

The new migration adds ordered indexes for candidate pages and recent analyses. The backend counts open and total jobs together, groups related Hire counts, narrows the rows sorted in candidate searches, uses an independent total for unfiltered pages and serializes the candidate response once. Tests cover empty pages and ties with and without a search. PostgreSQL profiling on 50,000 records measured 0.32 ms mean for the latest analyses query after indexing. Status aggregation remained the largest database cost at 351 ms mean under mixed load.

The following runs shared the machine with frontend building or test processes. They measure contention and should not be used as isolated before/after comparisons. Each five-minute run used a 15-second warm-up followed by 60, 180 and 60 seconds at 1, 10 and 30 concurrent readers. All **18,177 measured requests** passed status and response validation. The 1,000-record smoke run separately passed 1,385 requests.

| Rows | Readers | Requests | Requests/s | Dashboard p95 ms | List p95 ms | Search p95 ms |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 5,000 | 1 | 1,412 | 23.5 | 68 | 45 | 66 |
| 5,000 | 10 | 6,345 | 35.2 | 535 | 531 | 493 |
| 5,000 | 30 | 2,274 | 37.6 | 1,395 | 1,295 | 1,285 |
| 50,000 | 1 | 402 | 6.7 | 286 | 79 | 196 |
| 50,000 | 10 | 5,754 | 31.9 | 727 | 231 | 397 |
| 50,000 | 30 | 1,990 | 32.7 | 1,539 | 1,052 | 1,241 |

### Controlled concurrency comparison

After frontend checks finished, ten continuous readers used the same synthetic tenant, API routes, credentials and PostgreSQL instance. Each run had ten seconds of warm-up followed by 60 seconds of measurement. Readers were distributed directly over local API ports. This measures application process scaling without a proxy or external network. The 5,000-record target is dashboard p95 ≤300 ms and list and search p95 ≤200 ms.

| Rows | API processes | Requests | Requests/s | Dashboard p95 ms | List p95 ms | Search p95 ms |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 5,000 | 1 | 4,400 | 73.2 | 244.0 | 255.8 | 202.5 |
| 5,000 | 3 | 9,007 | 150.0 | 115.7 | 80.9 | 95.5 |
| 50,000 | 1 | 2,726 | 45.3 | 497.4 | 203.8 | 348.5 |
| 50,000 | 3 | 3,370 | 56.0 | 457.9 | 98.6 | 224.1 |

All 19,503 measured comparison requests passed, bringing the combined total to 37,680 across the two five-minute runs and four one-minute windows, excluding warm-up and smoke checks. The larger dataset included 10% failed analyses. The 50,000-row dashboard and broad search remain slower than the targets defined at 5,000 rows. Keep PH-07 open for those workloads. Profile aggregation and full-match filtering on the intended host before committing to a 50,000-record latency target.

Three local API processes met all three 5,000-row targets. The single-process configuration exceeded both candidate targets. Compose now defaults to three workers with a private Redis limiter. Budget database connections and memory per process and verify the shared limiter is active. In-memory limits apply separately to each process. Retest through the deployed proxy with the actual rate limits and monitor CPU, pool waits, errors and p95.

### Deployment checks still open

- [ ] Rehearse on the actual destination with a backup, measure locks and apply the four migrations in the order below. Validate the deployed hostname, cookies, CORS, persistent uploads, monitoring, restore and rollback.
- [ ] Verify inbox receipt, a full provider-backed interview and the coding runtime in the release image. Confirm isolation and resource limits before accepting untrusted submissions.
- [ ] Validate physical camera, microphone and screen permissions, device performance and the production traffic mix. The benchmark is continuous API reads from one session. It excludes network distance, model calls, writes, report downloads and concurrent interview media.

## Release sign-off queue

Check each item only after its acceptance test passes. Record the fix commit, test run and reviewer alongside the checkbox. **P0** gates the release. **P1** should be fixed or the affected workflow held back before rollout. **P2** is a follow-up with a measurable outcome. A source trace identifies a risk to verify. A local reproduction proves only the behavior described.

- [ ] **P0** [PH-01 · Isolate account data across login and logout](#ph-01) — FE · Cache probe + source
- [ ] **P0** [PH-02 · Recover interrupted paid analyses](#ph-02) — BE · Reproduced
- [ ] **P0** [PH-03 · Repair Intelligence search, filters and paging](#ph-03) — FE + BE · Reproduced at API
- [ ] **P1** [PH-04 · Open candidate invitation links while signed out](#ph-04) — FE · Source trace
- [ ] **P1** [PH-05 · Prevent duplicate candidate records](#ph-05) — BE · Reproduced
- [ ] **P1** [PH-06 · Preserve assessment observations at submission](#ph-06) — FE + BE · Source trace
- [ ] **P1** [PH-07 · Reduce dashboard latency as history grows](#ph-07) — BE · Timed
- [ ] **P1** [PH-08 · Limit Intelligence work per search](#ph-08) — FE + BE · Source trace
- [ ] **P1** [PH-09 · Reduce repeated interview and report transfers](#ph-09) — FE + BE · Source trace
- [ ] **P1** [PH-10 · Hide unavailable actions and refresh totals](#ph-10) — FE · Source trace
- [ ] **P1** [PH-11 · Split heavy reports, exports and assessment code](#ph-11) — FE · Built + source
- [ ] **P2** [PH-12 · Avoid decoding successful responses twice](#ph-12) — FE · Source trace
- [x] **P2** [PH-13 · Make candidate search punctuation predictable](#ph-13) — BE · API regression passed on SQLite and PostgreSQL, uncommitted
- [ ] **P1** [PH-14 · Verify the current shell and all remotes together](#ph-14) — Release · Artifact check
- [ ] **P1** [PH-15 · Restore /new in the root router](#ph-15) — FE · Route matcher
- [ ] **P1** [PH-16 · Keep controls clickable after login](#local-verification) — FE · Verify in release build
- [ ] **P1** [PH-17 · Handle concurrent first visits to Hire](#local-verification) — BE · Repeat on a fresh staging company
- [ ] **P1** [PH-18 · Refresh the pool and dashboard once per mutation](#local-verification) — FE · Verify sync and ATS transfer in staging
- [ ] **P1** [PH-19 · Keep application rows and page labels in sync](#local-verification) — FE · Verify under slow network conditions
- [ ] **P2** [PH-20 · Skip disabled evidence requests](#local-verification) — FE · Verify with a company that has optional evidence enabled

<a id="local-verification"></a>

## Earlier local browser and load pass · 18 December 2026

The [replay instructions](../scripts/local-qa/README.md) use production-mode frontend assets, FastAPI and a disposable PostgreSQL 15 instance on Windows. All users and application data are synthetic. Only the test process raises per-IP limits to allow concurrent requests from localhost. The test mailbox supplies login codes locally.

| Finding | Reproduction and change | Local coverage |
| --- | --- | --- |
| PH-16 | Login success notifications carried over to the next screen and intercepted a click on Next page. Removed the redundant success notifications in Login and VerifyOtp. Inline OTP guidance, errors and resend feedback remain. | Chrome exercised password login, OTP entry and pointer clicks on candidate paging. |
| PH-17 | The first simultaneous Hire requests could return HTTP 400 when creating the same company or staff record. Hire now handles conflicting inserts, checks the winning identity and claims only an unlinked staff row. | Chrome requested jobs, reports and interviews exactly once each with HTTP 200. The PostgreSQL regression uses four parallel requests. |
| PH-18 | Saving a candidate invalidated dashboard queries repeatedly. Sync and ATS submission missed the same refresh. All three success paths now call one shared function. | Component tests and Chrome save followed by a dashboard refresh. With 24 screening records and 29 ATS applicants, two formats of one phone number produced a single record and a total of 54 both times. |
| PH-19 | Chrome displayed the second page range while all 25 first-page applicants remained clickable. The page keeps search mounted, hides old counts and replaces stale results with a loading status until the requested rows arrive. | A delayed-response test passed. Chrome found 29 unique names across two pages, tested missing and matching searches, triggered sorting, cleared filters and opened a matching application. |
| PH-20 | The application detail page called `fnBhList` for disabled advisory evidence and received HTTP 400. The evidence panel and enhancements link now share a settings query and the panel only requests enabled evidence. | Chrome opened details with one successful settings request and zero disabled evidence requests. A component test turned the feature on and off and confirmed the panel followed the setting. |

Edge exercised `/`, `/old`, `/new`, `/new2` and `/login` at 360, 768 and 1440 pixels, landing-page scrolling and an incomplete invitation. Chrome exercised switching from an account with both features to a Hire-only company in one tab, job creation and persistence after reload, CV analysis selection and narrow-screen dashboard, candidates, Hire and ATS routes. These checks found no horizontal overflow on the tested screens.

### PH-07 · Throughput improved, latency remains open

The revised queries read a generated report status, reuse the feature list, project the fields needed for list views and group application work. Candidate paging now computes totals with the page query and retrieves the total separately for an empty out-of-range page.

One Uvicorn process served continuous reads from one authenticated tenant with 5,000 candidates and 5,000 analyses. The client rotated between the unified dashboard, 20 candidates and a search matching the entire tenant. It checked HTTP status, totals, result sizes and candidate names. Times include receiving and validating JSON. The 15-second warm-up is excluded from the **11,654 measured requests with zero HTTP or validation failures**.

| Readers | Measured seconds | Requests | Requests/s before → after | Dashboard p95 ms | Candidate list p95 ms | Search p95 ms |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 60 | 1,293 | 16.0 → 21.5 | 145 → 88 | 53 → 85 | 68 → 77 |
| 10 | 180 | 7,771 | 37.6 → 43.1 | 426 → 393 | 446 → 403 | 395 → 350 |
| 30 | 60 | 2,590 | 37.7 → 42.8 | 1,124 → 1,057 | 1,104 → 1,006 | 1,130 → 988 |

The earlier windows were shorter at 30, 60 and 45 seconds. Background activity varied. Single-reader list and search p95 rose. Throughput flattened near 43 requests/s and p95 reached about a second at 30 readers. At 10 readers the dashboard still exceeds the proposed 300 ms target and both candidate paths exceed 200 ms. Profile worker CPU, pool wait, SQL plans and serialization separately before changing concurrency settings. Repeat the longer release matrix with additional dataset sizes, mixed companies, report reads and production-like hardware.

### Regression checks and remaining scope

The auth and candidate suites passed seven targeted tests, lint and typechecks. The Intelligence suite passed four tests. The backend run passed 49 tests with three PostgreSQL-specific skips. A separate PostgreSQL run passed nine targeted checks including concurrent writes and first visits. All 16 import contracts passed. The Alembic head at this point was `c71e6b8f0231`. A scratch upgrade, downgrade and repeat upgrade of this revision verified the derived status on 5,024 existing rows.

A short replay of the saved load script checked another 693 requests at 1, 10 and 30 readers with zero failures. It ran alongside frontend checks without warm-up and is excluded from the timing comparison.

Staging still needs a complete release build, migration rehearsal on a realistic backup, real email delivery, valid invitation and interview journeys, CV upload and AI processing, real-device performance and the full load matrix. No staging or production deployment was performed.

<a id="fix-pass"></a>

## Fix pass · 17–18 December 2026

**Local changes are uncommitted.** The baseline findings below describe the original code. Use this table for current status. The checkboxes track release sign-off, including tests that need staging. Neither application was deployed.

| ID | Change in this pass | Verification and remaining work |
| --- | --- | --- |
| PH-01 | The shell remounts a private QueryClient per user, company and permission scope. Session changes clear legacy Hire state and reject late refreshes and requests. | Shell test switches same-role companies with no stale render. Separate tests cover stale responses, cancellation and feature scope. Repeat with two real test logins and Back in staging. |
| PH-02 | Store the pending job and original options in the debit transaction. Lock the résumé for allocation. One claimant runs the job, with a 20-minute lease and 30-second recovery scan. A claim ID prevents stale result writes. Three expired claims lead to a visible failed result with a free retry. | Interrupted work, expiry, stale worker and one-debit retry passed. Two PostgreSQL transactions produced one debit, one analysis and one worker claim. Stop a worker during real processing on staging. Monitor expired leases and tune them to provider latency. A provider request can repeat after expiry. |
| PH-03 | Parse URL filters into typed numeric paging, validate sort and default to 25 rows. Open a detail on page zero. | UI tests cover search, size, next, sort and clear. API tests cover the positive and negative payloads. Check history navigation and a 51-row dataset end to end. |
| PH-04 | The candidate invitation lives outside staff routing and uses the public Hire wrapper. Isolate visit data, retain server verification, and offer a recovery message. | Signed-out route and backend capability tests passed. Exercise a full issued link, consent, expiry and submission in a clean browser. |
| PH-05 | Normalize phones on write and backfill indexed per-company lookup keys. Preserve the existing India +91 and ten-digit matching rule, keep other country prefixes, avoid merging conflicting emails, and serialize matching inserts on PostgreSQL. | Format, company separation and country-code tests passed. Parallel inserts of two formats on PostgreSQL returned the same candidate ID. Review historical duplicates and shared numbers before any merge. No historical records were merged. |
| PH-06 | The interval, reconnection, finalization and termination share a single upload buffer. Batch acknowledgements remove only sent IDs. A failed upload keeps events for retry. | Delayed parallel drain and offline retry passed, as did the assessment component tests. Check browser termination, consent and camera recovery on staging. The queue remains in memory. |
| PH-07 | SQL groups counts and scores by status. A separate ordered limit selects only five recent IDs for display fields. | Mixed statuses, tenant filtering and equivalent payloads passed. See paired timings below. Measure under concurrent PostgreSQL traffic before setting a production target. |
| PH-08 | Debounce searches for 300 ms, replace search history and cancel obsolete reads. Scoped SQL joins perform the search, sort, counts and paging. Fetch report and screening details only for one application. | UI and API tests cover a keystroke burst, candidate sorting, ID lookup and CV score visibility. Measure plans with large organizations and different recruiter permissions. |
| PH-09 | Replaced periodic full report reads with invalidation on changed interview completion counts and focus refresh. Poll interview lists for active work every 15 s, open links every 60 s, and stop when idle. Group attempts and outcomes once. The dashboard requests selected fields for all reports and displays 20 per page. Export fetches the selected report and turns on demand. | Recruiter tests cover the compact response, paging and PDF selection. Search and comparison work across pages. All compact summaries still travel in one response. Check large accounts, externally created interviews and idle/live network traces. |
| PH-10 | Require PIE write access on both analysis buttons. Refresh dashboard totals when jobs or the candidate pool change. | Hire-only empty-state test passed. Check combined, viewer and recruiter mutations in a browser. |
| PH-11 | Lazy-load Hire views inside normal federation exports. Dynamically import jsPDF on PDF actions and XLSX during attendance import. | Fresh builds show separate dynamic chunks. Verify first-use downloads, failed import recovery and mobile assessment performance on staging. |
| PH-12 | Return successful authenticated responses before any clone or JSON inspection. Keep authentication error handling and one replay. | Unit tests cover JSON, 204, binary, session change and refresh. Measure download time to first byte with a larger staging file. |
| PH-13 | Treat search terms as literal substrings by escaping SQL pattern characters. | API regression covers percent, underscore, mixed case and company scope. |
| PH-14 | Built the root and all 28 remotes into an isolated temporary distribution using each production Vite configuration. Assembled and verified this output. | Structural check passed. This was a scratch build. Run the release pipeline from the reviewed commits and smoke-test a cached upgrade and rollback. |
| PH-15 | Mount the original WebsiteHome at /new in the root. Map remote imports to workspace sources in Vitest. | Five shell route tests passed with remote content stubbed. Recheck refresh and navigation with the deployed CDN paths. |

### Measurements from this pass

A paired rerun used the original dashboard calculation and the revised one in the same process against exactly the same records. Two warm-ups and ten measured reads per variant, in-memory SQLite. All response bodies matched. Each revised request uses ten SQL statements instead of nine. Timings varied during concurrent builds, so use this paired run for comparison.

| Analyses | Original median | Revised median | Revised maximum |
| ---: | ---: | ---: | ---: |
| 10 | 16.3 ms | 23.6 ms | 28.9 ms |
| 1,000 | 114.8 ms | 70.7 ms | 81.7 ms |
| 5,000 | 543.4 ms | **171.0 ms** | 199.2 ms |

The 5,000-row median fell by 68.5%. The ten-row case cost 7.3 ms more. Production network and database times remain unmeasured.

A second comparison used a password-protected, disposable PostgreSQL 15 cluster bound to loopback, with concurrent local checks. The original and revised dashboard responses matched at each size. The fixture held one company and a single job with generated analyses. The benchmark used sequential TestClient requests.

| Analyses | Original median | Revised median | Revised maximum |
| ---: | ---: | ---: | ---: |
| 10 | 46.9 ms | 50.6 ms | 59.3 ms |
| 1,000 | 257.2 ms | 87.0 ms | 91.4 ms |
| 5,000 | 1,295.7 ms | **337.5 ms** | 424.4 ms |

The PostgreSQL 5,000-row median dropped by 74.0%. Even the revised median exceeded the proposed 300 ms goal in this run. The [subsequent load pass](#local-verification) added a stored status column and measured concurrent requests. The staging matrix remains open.

After the final report changes, the Hire dashboard exposed a 2,090-byte gzip entry and a separate 126,356-byte gzip dashboard chunk. C2H exposes a 14,077-byte gzip entry. The generated PDF library is about 129 kB gzip and the spreadsheet library about 143 kB gzip, both dynamic. Assessment model chunks still exist behind dynamic imports. These are individual file sizes. Capture a network trace to measure total cold-load transfers.

### Deployment order

1. Review both working trees together. Existing local edits are mixed with these changes. Drain old analysis workers, take a backup, and rehearse on a disposable clone.
2. Apply backend migrations `a17c94e2b031`, `b82a30f1d925`, `c71e6b8f0231` and `d51b4f7a9302` in order via Alembic before starting new workers. The second backfills phone keys and builds an index. The third adds a stored generated status to `analysis_results` and can rewrite the table. The fourth builds two ordered indexes. Allow for blocked writes and measure lock duration and disk usage during rehearsal.
3. Start the backend with FastAPI lifespan enabled. Confirm the recovery task runs and that workers can read the original résumé files. Previously pending analyses have no persisted options. Retry them with the original job and inputs to create work items without another debit.
4. Release one verified shell and remote set. Check recruiter, candidate and client paths. Keep the old build available. Before downgrading, drain pending jobs and preserve job rows because the downgrade drops their table.

### Earlier test runs before the browser and load pass

- FE Vitest passed **384 distinct tests across 85 files** in batches, counting the latest result for each file. The final Hire dashboard pass included 16 tests, including summary pagination and PDF selection.
- FE TypeScript shared scan passed with 478 files across 34 projects. ESLint passed on the changed FE source, tests and Vitest config.
- The isolated shell and 28 remotes passed distribution verification before the final report-list changes. The updated Hire dashboard then passed its own lint, package typecheck, tests and production Vite rebuild. Reassemble the complete release from the reviewed revisions before deployment.
- The isolated BE suite passed 160 tests. After the first query changes, all 19 credit and dashboard tests and all 20 Hire tests passed, including the additional Intelligence regression. Ruff passed, 16 import contracts were kept and the Alembic head at that point was `b82a30f1d925`.
- The first two migrations ran forward and backward on an isolated PostgreSQL 15 database using fixture tables for the previous schema. The phone-key backfill returned the expected values. Nine PostgreSQL tests passed, including the two new concurrency tests. The scratch server was stopped afterward. A full upgrade from an actual release backup remains open.
- The dashboard, Hire report and route tests use mocked browser dependencies. No real email, AI billing or customer account was used.

## Original audit checks before fixes

| Check | Result | What remains |
| --- | --- | --- |
| FE Vitest | **368 passed in 79 files**, 740.18 s with three workers maximum | Browser workflows against a running API |
| FE ESLint | Exit 0 | No claim about warning count |
| FE TypeScript | Shared compiler scan, 470 files across 34 projects, zero diagnostics | Run each package configuration in the release job |
| FE Vite | Rebuilt hire-dashboard, c2h and hire-public in memory with their own Vite configs | Full fresh production assembly, PH-14 |
| FE distribution | Existing assembled copy passed `scripts/verify-dist.mjs` for 28 remotes | Output freshness and actual browser navigation |
| FE ↔ BE | 154 distinct literal Hire RPC names matched 154 registered names | Validate payloads and response shapes, especially PH-03 |
| BE pytest | **157 passed** in 487.36 s, isolated copy with test fixtures | PostgreSQL, workers, storage, email, live providers and concurrency |
| BE static checks | Ruff clean, 16 import contracts kept, 0 broken, one Alembic head `f4a5b6c7d8e9` | Test an actual upgrade on a disposable copy |

## Correctness and workflow issues

<a id="ph-01"></a>

### PH-01 · Prevent account A's cached data from appearing for B

**Observed.** Using the real root QueryClient, two sequential reads with different synthetic labels and the same key returned A both times. B's function never ran. All four keys below behaved this way. This demonstrates cache reuse. A browser disclosure across two actual logins remains unconfirmed.

- `["dashboard-unified"]`, `["dashboard","admin"]`, `["candidate-pool",1,""]`, `["reports","cookie-session"]`
- **Trace.** FE `root/src/App.tsx:10`, `root/src/store/queryClient.ts:4–20`, `packages/auth/src/AuthContext.tsx:68–95`, `packages/api-client/src/session.ts:111–116`, `packages/hire/src/utils/session-client.ts:1–28`. The shared client treats data as fresh for five minutes. Auth updates do not clear its queries. The separate Hire session also needs explicit cleanup.
- **Fix.** Scope private caches by stable tenant and user identity, clear them on session or access changes, cancel old requests and block late responses from repopulating the next session. Clear the Hire session at the same boundary. Keep credentials out of keys.
- **Close when** two same-role test users from different companies can switch in one tab without reloading. Prime dashboard, reports and candidates as A, delay one request, log out, log in as B, release A's request, then use Back. B must never see A's rows or metrics, including during loading. Repeat on feature revocation.

<a id="ph-02"></a>

### PH-02 · Recover paid work after an analysis worker stops

**Reproduced.** In BE `app/modules/credits/tests/test_credits_and_dashboard.py`'s `ctx` fixture, start with five PIE report credits. Create a job and processed résumé, call `process_resume_analysis`, discard its FastAPI background tasks before execution, then repeat the same request in a fresh DB session. This simulates losing the process between commit and execution.

| Attempt | Analysis ID | Status | Tasks queued by this call | Balance |
| --- | --- | --- | --- | --- |
| Original | 1 | PENDING | 1 | 4 |
| Retry after simulated loss | 1 | PENDING | 0 | 4 |

There was no double charge. The retry did not recover the missing work. BE `app/modules/analysis/service.py:189–263` commits before dispatch and retries failed work while reusing pending records. See also `app/modules/analysis/router.py:20–31`.

**Fix and retest.** Commit a durable job with the debit. Have a worker claim it with an expiring lease, retry abandoned work and reconcile terminal failures with the credit policy. Simulate interruption after commit, during processing and before result write. Retry concurrently. Require one logical result and one debit on success, a visible terminal state or credit restoration on failure, and an alert for overdue pending jobs.

<a id="ph-03"></a>

### PH-03 · Match Intelligence URL filters to the RPC schema

**Reproduced.** Enable Intelligence in BE `app/modules/hire/tests/test_hire.py`'s `env` fixture. POST the following bodies to `/api/v1/hire/rpc/fnIntelligenceRead`.

| Body | Observed |
| --- | --- |
| `{"filters":{}}` | 200 |
| `{"filters":{"q":"Demo","page":"0"}}` | 422, invalid filters.page |
| `{"filters":{"page":"1","size":"50"}}` | 422, invalid filters.page |
| `{"filters":{"size":"50"}}` | 422, invalid filters.size |
| `{"filters":{"q":"Demo","page":0}}` | 200 |
| `{"filters":{"page":1,"size":50}}` | 200 |

FE `intelligence/src/components/intelligence-page.tsx:16–40` reads URL strings and resets page to a string on filter changes. `packages/api-client/src/hire/methods.ts:99` accepts loose input. BE `app/modules/hire/services/intelligence.py:54–68,200–202` expects numbers. The default page size is 25 even when the selector displays All.

**Fix and retest.** Parse once into a typed DTO, validate bounds and allowed sort fields, and display the actual default. Keep URL serialization separate. With 51 rows, search, sort, clear, change size, navigate both ways, refresh and use Back. Assert numeric JSON, correct counts and no 422. Keep negative API tests for invalid sizes.

<a id="ph-04"></a>

### PH-04 · Let candidates follow their invitation without staff login

FE `enhancements/src/components/bh-workspace.tsx:36` creates `/hire/candidate-enhancements?application=…&phase=…#capability=…`. The root route is under staff protection and the HIRE gate in `root/src/Router.tsx:133–155`. `candidate-enhancements/src/views/index.ts:5` also wraps the view in a staff workspace. BE `app/modules/hire/services/bh.py:519,778–817` provides capability-based candidate operations.

**Fix and retest.** Give the candidate view a separate public entry with its existing server-side capability checks. Keep staff screens protected. Open a synthetic invitation in a fresh signed-out browser. Verify the intended application and consent flow, reload, submit, and confirm staff receipt. Invalid or expired invitations should show a useful recovery message. Keep private link values out of logs and tickets.

<a id="ph-05"></a>

### PH-05 · Recognize equivalent phone formats before creating a candidate

**Reproduced.** POST to `/api/v1/candidates` twice in one company with `full_name` set to `Test Alpha`, no email, and `phone` first `202-555-01-42` then `2025550142`. Both returned 201 with `created:true` and distinct IDs. Control pair `202-555-0143` then `2025550143` reused one ID. BE `app/modules/candidates/service.py:39,58–112` narrows by four contiguous digits in the stored text before normalizing. Punctuation can exclude the intended match.

**Fix and retest.** Normalize on write and lookup using an explicit country policy. Index the normalized field per company, review historical conflicts before merging and make concurrent creation atomic under the agreed identity rule. Test both pairs, country codes, shared phones, two companies and simultaneous requests. Preserve linked applications and history.

<a id="ph-06"></a>

### PH-06 · Serialize the final assessment observation upload

FE `hire-public/src/views/Assessment.tsx:525–536,754–813` sends batches of 25 every five seconds. Finalization also drains the same array. Each path can remove the first N entries after its own await. If both send the same batch, the second removal can discard newer events. Termination sends summary and timeline data without explicitly draining queued observations. This risk concerns individual events, even when the report is saved.

**Fix and retest.** Use a single in-flight drain, acknowledge event IDs, and coordinate both completion paths with it. Keep the candidate informed if saving is incomplete. With fake timers, queue 26 distinct events, delay the first upload, finalize during that delay, then reconnect. Repeat on termination and retry. Assert all expected event IDs are accounted for once, evidence respects consent, and the UI cannot hang indefinitely.

## Performance and usability

<a id="ph-07"></a>

### PH-07 · Compute dashboard totals in the database

**Measured.** Local FastAPI TestClient, in-memory SQLite, one synthetic company, one job, one résumé and analysis per candidate. Each additional record included a 4,096-character summary. The Hire side had no populated organization. Two warm-ups then ten sequential reads per cell, with other local checks running. Values are **median / maximum in milliseconds**, including local request handling. Every response returned 200 and the expected total.

| GET under `/api/v1` | 10 rows | 1,000 rows | 5,000 rows | SQL statements per sampled request |
| --- | ---: | ---: | ---: | ---: |
| `/dashboard/unified` | 33.6 / 47.0 | 227.8 / 340.6 | **850.2 / 1,040.8** | 9 |
| `/candidates?page_size=20` | 32.9 / 39.7 | 41.0 / 52.4 | 61.1 / 77.4 | 5 |
| `/candidates?page_size=20&search=Demo` | 38.2 / 42.7 | 51.5 / 57.8 | 81.5 / 99.5 | 5 |

Dashboard median increased **25.3×** while the response grew from 1,700 to 1,734 bytes. The statement count stayed flat. BE `app/modules/analysis/joins.py:174–178` loads all matching analyses with full JSON. `app/modules/dashboard/router.py:42–54` computes counts and averages in Python and only needs five recent items for display. This is the first place to optimize. Profile the populated Hire side separately.

**Fix.** Use scoped SQL aggregates and an ordered, projected query limited to five. Preserve company and role filters, status defaults, failed/pending exclusions, rounding and deterministic order. Compare query plans and rows read before adding indexes. Avoid caching tenant data globally.

**Close when** old and new outputs agree on mixed-status fixtures, full report JSON is no longer materialized for every row, and the 5,000-row median drops materially on the same machine. Suggested first target ≤200 ms locally. Confirm tail latency with the PostgreSQL plan below before claiming production improvement.

<a id="ph-08"></a>

### PH-08 · Bound the work for each Intelligence search

FE `intelligence/src/components/intelligence-page.tsx:16–32` updates filters while typing. BE `app/modules/hire/services/intelligence.py:87–178` gathers applications and related data before filtering, sorting and slicing in Python. PH-03 currently hides some of this cost because invalid filters stop early.

**Fix and retest.** After PH-03, debounce text input by about 300 ms, cancel stale reads and avoid a browser history entry per keystroke. Apply access scope, search, sort and pagination before loading details. Project list fields and fetch full detail only when requested. Type ten characters quickly against 5,000 applications. Expect one settled search, the latest result, correct totals and consistent order across pages. Measure rows loaded for a 25-row page and compare results across recruiter scopes.

<a id="ph-09"></a>

### PH-09 · Stop repeatedly downloading full reports

FE `hire-dashboard/src/views/Dashboard.tsx:62–77` polls interviews and reports every 15 seconds with a session. That implies about **eight list requests per minute per active tab**, excluding initial loads and retries. BE `app/modules/hire/services/recruiter.py:75–90,143–158` builds lists with related attempts, screening and proctoring data and repeatedly searches related collections.

**Fix and retest.** Separate summary and detail responses. Page lists, group related rows once by ID, and fetch heavy fields when a report opens. Poll active work only, slow down during inactivity and refresh after changes. Record request count and bytes over five idle minutes and five live minutes. With no pending work, expect no periodic full report downloads. Verify newly completed interviews still appear within the agreed freshness interval.

<a id="ph-10"></a>

### PH-10 · Match dashboard actions and totals to available workflows

- **Availability.** FE `dashboard/src/views/Dashboard.tsx:127` and the empty state show “New CV analysis” based on viewer status. FE `root/src/Router.tsx:101,122` also requires PIE. Use the same feature and role checks as the destination. Verify HIRE-only, PIE-only, combined and viewer accounts, including empty dashboards.
- **Freshness.** FE `job-descriptions/src/views/Jobs.tsx:83–114` and `candidates/src/views/CandidatePool.tsx:58,146,232` refresh local lists but omit `dashboard-unified`. FE `dashboard/src/views/UnifiedOverview.tsx:36` can show cached totals for five minutes. Invalidate affected summary keys after successful changes. Visit the dashboard, create a candidate, open or close a job, and return immediately. Totals should agree with the lists without a hard refresh.

<a id="ph-11"></a>

### PH-11 · Keep exports and vision models off unrelated routes

Fresh Vite builds with `write:false`. Each line is one selected output, in **KiB** using 1,024 bytes and local gzip. Some are lazy or standalone chunks. These numbers cannot establish a page's initial transfer size.

| App and chunk | Raw | gzip | Main content to inspect |
| --- | ---: | ---: | --- |
| hire-dashboard exposed Pages | 894.3 | 264.3 | jsPDF, compression, charts |
| c2h index | 963.3 | 315.5 | XLSX, React DOM, jsPDF |
| hire-public index | 1,251.1 | 195.4 | ML layers and training |
| hire-public emscripten module | 668.0 | 255.7 | Browser runtime |
| hire-public version | 636.1 | 111.4 | Graph execution |

**Fix.** Load PDF and spreadsheet libraries on export. Start with FE `hire-dashboard/src/components/reports-panel.tsx:8`, `hire-dashboard/src/utils/report-pdf.ts:1`, `c2h/src/components/c2h-panels.tsx:4` and `c2h/src/utils/c2h-pdf.ts:1`. Separate route imports in `hire-dashboard/src/views/index.ts` and `hire-public/src/views/index.ts` where the waterfall confirms unnecessary downloads. Retain normal component exports for the root lazy loader. Assessment vision monitoring already uses dynamic import. Verify that boundary before changing it.

**Close when** cold production traces show exports download on demand and model assets stay off application and client-access pages. Compare compressed bytes, parse time and long tasks before and after. Test exports, failed chunk retry and the first camera-enabled interview on a lower-powered device.

<a id="ph-12"></a>

### PH-12 · Return successful responses without parsing a clone

FE `packages/api-client/src/auth.ts:284–310` awaits `response.clone().json()` even on success. Consumers such as `packages/api-client/src/hire/client.ts:174–200` then parse the original. This adds body work and can delay downloads. No timing saving has been measured yet.

**Fix and retest.** Return successful responses directly once the auth contract is covered. Inspect only relevant error bodies and preserve the 401 refresh, single replay and 403 feature refresh. Test 200 JSON, 204, a large binary download, expired credentials and feature revocation. Instrument JSON parse count and time to first chunk.

<a id="ph-13"></a>

### PH-13 · Clarify how punctuation works in candidate search

**Reproduced.** With the three records from PH-05, `GET /api/v1/candidates?search=%25` and `?search=_` each returned all three. `?search=notpresent` returned zero. BE `app/modules/candidates/router.py:83–89` lets SQL pattern wildcards affect user input.

**Fix and retest.** If the search box promises literal substring matching, escape pattern characters and the escape character itself. If wildcard search is intended, explain it in the UI. Verify names with and without literal percent and underscore characters, Unicode names, blank input and pagination.

## Release verification

<a id="ph-14"></a>

### PH-14 · Test one fresh shell plus all remotes

The existing distribution passed structural checks, but **27 of 28** remote output directories had at least one newer source or test file. Timestamps alone cannot determine whether deployable code changed. Run `pnpm run build:gated` from a clean FE release checkout, verify that exact output and serve it under deployment paths. Keep the previous complete build for rollback. Verify a direct refresh, cached tab during upgrade and remote-load retry without a white screen. Test the following route mismatch explicitly.

<a id="ph-15"></a>

### PH-15 · Restore the /new alias in the root application

**Reproduced at router level.** Extracting the actual JSX route tree in FE `root/src/Router.tsx` and running React Router's `matchRoutes` returned `/` for home, `/old/*` for `/old`, `/new2` for `/new2`, and **only the wildcard** for `/new`. That wildcard renders `root/src/views/NotFound.tsx`. The standalone website maps `new` to WebsiteHome in `website/src/standalone-pages.tsx:20`. The preview test in `website/src/views/New2.test.tsx:50` therefore passes without exercising the root router.

**Fix and retest.** Mount the intended original page at `/new` in the shell or agree on a redirect that preserves query and hash. Add a root integration test. Open and reload all four paths through the production-like shell, follow navigation, and check for fallback UI and console errors.

### Remaining sign-off checks

These are open tests. No production latency, browser accessibility score or live integration success is implied.

- [ ] **Two-company browser regression.** Exercise admin, recruiter, viewer and client accounts with synthetic records. Include login, session expiry, account switch, feature changes, invite and sign-out on desktop and mobile.
- [ ] **Hiring journey.** Create a job, upload valid and invalid CVs, process and compare candidates, move pipeline stages, invite, complete and reconnect an interview, review the report, share to the client, export and reconcile credits. Simulate empty results, slow responses, 429, 5xx, cancellation and double-clicks. Verify one persisted outcome per action.
- [ ] **Accessibility and mobile.** Check keyboard focus, menus, dialogs, table overflow, error announcements, contrast, reduced motion and 200% zoom. At 360, 768 and 1440 px verify the hidden sidebar scrollbar still permits wheel, keyboard and touch scrolling. Test camera denial, interrupted audio and offline recovery.
- [ ] **Browser performance.** Capture three cold and three warm runs per route for home, /new2, dashboard, candidates, Intelligence and assessment. Record device, network, LCP, interaction latency, layout shifts, route transition time, long tasks and actual JS transferred. Proposed field goals at p75 are LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. Check scroll animation on a slower phone.
- [ ] **API load.** On disposable PostgreSQL seed 1k, 5k and 50k rows with mixed statuses, two tenants and populated Hire data. Run separate and mixed dashboard, list, search and report reads at 1, 10 and 30 concurrent users. Warm up for one minute, measure five minutes per level and repeat. Capture p50/p95/p99, throughput, errors, DB time, pool waits, rows, bytes, CPU and memory. Initial proposed p95 goals at 10 users and 5k rows are ≤300 ms dashboard and ≤200 ms paged candidates, with no unexpected errors. Agree targets against launch hardware.
- [ ] **Background processing and dependencies.** Measure queue wait, provider latency, retry rate and end-to-end completion separately from request acceptance. Test timeouts, restart, duplicate delivery and provider failures with sandbox email, storage and AI accounts. Confirm recovery of credits and visible progress.
- [ ] **Deployment and operations.** Upgrade a disposable database from the previous release, verify data counts, restore a backup, roll back the FE and check version compatibility. Track request IDs, route duration, query time, oldest pending analysis, failed reports and remote-load errors. Keep CV text, tokens, invitation URLs and evidence images out of telemetry.

## Repeating the checks

Use a separate test checkout with the same dependency versions and local changes. For the BE suite use an isolated temporary copy of source, tests, migrations, scripts and test configuration, with no real environment files or uploads. Keep `HIRE_TEST_DATABASE_URL` unset. Some fixtures recreate tables and a test creates and removes a local database file. Use only disposable databases. Do not point tests at a shared instance.

```powershell
# FE workspace
pnpm.cmd exec eslint .
pnpm.cmd exec vitest run --pool=threads --minWorkers=1 --maxWorkers=3 --testTimeout=40000 --hookTimeout=40000

# BE isolated copy with its virtual environment activated
python -B -m pytest -q --disable-warnings --durations=12 --tb=short
ruff check . --no-cache
lint-imports --no-cache
python -B scripts/check_alembic_heads.py
```

**CI improvement.** The slowest backend import checks each took roughly 21–24 seconds in this run. Frontend suite collection and test environment startup also contributed substantial time across workers. Profile both separately on a quiet runner. Move pure logic tests to a lightweight environment where possible and cache dependencies. Preserve isolation tests and a complete release run. Suite elapsed time does not measure API response time.

<details>
<summary>Replay PH-07 with synthetic data</summary>

Run from the isolated BE copy with the repository's Python environment. Save as a scratch Python script in that copy and run with `python -B`. This uses current internal pytest fixture functions and expects a fresh database. Keep the same seed and machine for before/after comparisons.

```python
import os, sys, tempfile, time, statistics
from pathlib import Path
from sqlalchemy import event, insert
import pytest
sys.path.insert(0,str(Path.cwd()))
os.environ.pop("HIRE_TEST_DATABASE_URL",None)
from contextlib import chdir
with tempfile.TemporaryDirectory() as scratch, chdir(scratch):
    import conftest
    from app.modules.candidates.tests.test_candidate_pool import ctx, ACME, API, make_analysis
    from app.modules.candidates.models import Candidate
    from app.modules.analysis.models import AnalysisResult
    from app.modules.resumes.models import Resume
    fake=pytest.MonkeyPatch()
    fixture=ctx.__wrapped__(fake)
    client, Session, ids=next(fixture)
    cid=ids["acme@pool.test"]
    with Session() as db:
        engine=db.get_bind()
        db.add(Candidate(id=1,company_id=cid,full_name="Demo 1"))
        db.commit()
    _,jd=make_analysis(Session,cid,1)
    sql=[]
    @event.listens_for(engine,"before_cursor_execute")
    def count(conn,cursor,statement,parameters,context,executemany):
        sql.append(statement.split()[0])
    prev=1
    for n in [10, 1000, 5000]:
        seq=range(prev+1,n+1)
        with Session() as s:
            s.execute(insert(Candidate),[dict(id=i,company_id=cid,full_name=f"Demo {i}",email=f"test{i}@example.org") for i in seq])
            s.execute(insert(Resume),[dict(id=i,company_id=cid,candidate_id=i,job_description_id=jd,uploaded_by_user_id=cid,file_name="demo.pdf",file_type="pdf",file_path="demo.pdf",file_size=10,upload_status="PROCESSED") for i in seq])
            s.execute(insert(AnalysisResult),[dict(resume_id=i,job_description_id=jd,score=80,strengths=[],risks=[],raw_json={"job_title":"Dev","global_context":{"candidate_name":f"Demo {i}","executive_summary":"x"*4096}}) for i in seq])
            s.commit()
        prev=n
        for route in ("/dashboard/unified","/candidates?page_size=20","/candidates?page_size=20&search=Demo"):
            samples=[]
            for repeat in range(12):
                sql.clear()
                start=time.perf_counter()
                response=client.get(API+route,headers=ACME)
                elapsed=(time.perf_counter()-start)*1000
                assert response.status_code==200,(route,response.status_code)
                body=response.json()
                assert (body["pie"]["analyses"]["total"] if "pie" in body else body["total"])==n
                if repeat>=2:samples.append(elapsed)
            print(n,route,"median_ms",round(statistics.median(samples),1),"max_ms",round(max(samples),1),"statements",len(sql),"bytes",len(response.content),flush=True)
    next(fixture,None)
    fake.undo()
```

</details>

<details>
<summary>Replay PH-01 cache behavior and PH-11 chunk measurements</summary>

From the FE workspace in PowerShell with Node 24 and installed dependencies, run the following independent checks. The first runs the session isolation checks. The second records selected chunk sizes in bytes, raw then gzip.

```powershell
pnpm.cmd exec vitest run root/src/App.test.tsx root/src/store/queryClient.test.ts packages/api-client/src/session.test.ts

@'
import {build} from 'vite';
import {gzipSync} from 'node:zlib';
import {resolve} from 'node:path';
const repo=process.cwd();
for(const name of ['hire-dashboard','c2h','hire-public']){
  process.chdir(resolve(repo,name));
  const result=await build({configFile:resolve('vite.config.mjs'),base:'/remotes/'+name+'/',logLevel:'error',build:{write:false}});
  const chunks=result.output.filter(x=>x.type==='chunk');
  for (const chunk of chunks.filter(x=>x.fileName.includes('expose_Pages')||x.code.length>250000)){
    const mods=Object.entries(chunk.modules).sort((a,b)=>b[1].renderedLength-a[1].renderedLength).slice(0,4);
    console.log('AUDIT',name,chunk.fileName,Buffer.byteLength(chunk.code),gzipSync(chunk.code).length,mods.map(([key])=>key.split('/').slice(-2).join('/')).join(','));
  }
}
'@ | node --input-type=module
```

</details>
