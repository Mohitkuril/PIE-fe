# Batch 7: "Request this plan" (7 Dec 2026)

Priyanka chose: the Super Admin approves plans for now, payments come later. This batch lets a company Admin ask for a plan
and lets the Super Admin find and approve those requests. It does not hand out credits or change access by itself.

Backup: `%TEMP%\pie-plans-backup-20261207-214451` (+ .zip, both repos). Package tag plans.

## Backend (`pie-backend`, no schema change, no migration)
- `POST /api/v1/subscriptions/request` (Admin only), body `{ "plan_id": 1 }`. 404 if the plan does not exist, 400 if the company is
  already on it, 401/403 without an Admin token. Writes an `admin.plan.request` audit event (company, requester, plan, product scope)
  and emails every active Super Admin. A repeat request for the same plan while one is pending returns the pending request
  (`already_requested: true`) and sends nothing. Plans have no "active" flag, so "exists" is the check.
- `GET /api/v1/subscriptions/request` (Admin): the company's latest pending request, or `data: null`.
- `GET /api/v1/subscriptions/requests` (Super Admin): all pending requests with company name and email.
- Pending = an `admin.plan.request` row newer than 30 days with no later `super_admin.plan.assign` for that company.
  Code: `app/services/plan_request_service.py`; email: `send_plan_request_email` in `email_service.py`.
- Users with the ADMIN role inside a company can request too; the request is recorded for their company.
- Tests: `tests/test_plan_requests.py` (11).

## Frontend
- `@pie/api-client`: `planRequestsApi` (`request`, `getMine`, `listPending`) in `planRequests.ts`.
- Subscriptions app: Admins see "Request this plan" on every plan except their current one (marked "Your plan"), a confirm
  dialog that names the scope (PIE only / PIE Hire only / PIE + PIE Hire), success and error toasts, and a disabled
  "Requested, awaiting approval" button on the plan they asked for. Other roles do not see the button.
- Super Admin: a "Plan requests" list above the plans (only when something is waiting) with an "Assign <plan>" button that
  uses the existing assign endpoint after a confirm step. Audit Logs has a "Plan requests (from Admins)" action filter.
- Tests: `SubscriptionPlans.test.tsx`, `AuditLogs.test.tsx`, `planRequests.test.ts`.

## Not done on purpose
- No payment, no auto-assign, no email to the requesting Admin when approved (they see the plan change on the page).
