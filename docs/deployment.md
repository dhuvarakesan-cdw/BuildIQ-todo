# Deployment runbook

The [Render Blueprint](../render.yaml) creates a Python web service and a
persistent disk for each hosted environment. The build installs the pinned
Python requirements and builds Vite from the npm lockfile. A single FastAPI
process serves the built shell, static assets, and `/api` on the same origin.
Render checks `/api/health`; this is process liveness, not a database, mail, or
auth readiness check.

| Environment | Render service | SQLite location |
| --- | --- | --- |
| Local | None | `backend/data/tasks.sqlite3` by default |
| Hosted test | `private-todo-hosted-test` | `/var/data/hosted-test/tasks.sqlite3` |
| Pilot | `private-todo-pilot` | `/var/data/pilot/tasks.sqlite3` |

Each hosted service has one instance and its own disk. Do not scale out, point
the database at ephemeral storage, or move data between environments. Disk
mounts are available at runtime, not during the build. Plan for downtime during
deploys with an attached disk. The Blueprint's runtime and disk settings are
the scaffold baseline; track final choices and migration tooling in ARC-OQ-002.

## Local setup and smoke

Use Python 3.13 and a Node.js version supported by `frontend/package.json`
(use Node 22 for parity with Render). From the repository root:

```sh
python -m venv backend/.venv
. backend/.venv/bin/activate
python -m pip install -r backend/requirements.txt
npm --prefix frontend ci --include=dev --no-audit
npm --prefix frontend run build
(cd backend && python -m api.main)
```

With FastAPI running, use the [same-origin smoke checks](release-checks.md#scaffold-checks).
For live frontend edits, run `npm --prefix frontend run dev` in another
terminal. Open Vite's local URL; Vite proxies `/api` to FastAPI on port 8000.
Stop both processes when finished. Local auth, when added, uses non-pilot
credentials and a separate localhost callback allowlist.

## Render and provider setup

1. Connect the repository and intended branch as one Render Blueprint. Review
   the two services, instance counts, and mount paths before applying. Confirm
   auto-deploys and both Blueprint and per-service previews are disabled. Do not
   enable pilot access during provisioning.
2. Deploy the candidate commit to hosted test first. Use synthetic tasks and
   non-pilot inboxes only. After the [release gates](release-checks.md) pass,
   deploy that commit to pilot with user access still disabled. Record both
   Render deploy IDs. The services build separately, so a matching commit alone
   is not sufficient: before admitting users, compare the pilot's effective
   build tool versions and artifact digests, resolved dependencies, and runtime
   and OS package versions (or image digest) against the retained evidence. If
   any identity differs or cannot be verified, rerun the applicable release
   checks, including scans, against the exact pilot deploy and retain fresh
   evidence and SBOMs for it. Keep access disabled until all required checks
   pass and the evidence is approved.
3. Use Render-managed TLS on each public origin and verify HTTP redirects to
   HTTPS before admitting users. Use HTTPS for provider APIs and remote backups
   and TLS for SMTP. Verify encryption at rest for each disk and backup store.
4. Configure a separate Supabase project for each environment outside the
   Blueprint. Keep sign-up invite only; configure the matching site origin,
   exact `/auth/confirm` redirect allowlist, invite email/template, and effective
   link and session lifetimes under FEAT-001. Do not allow hosted test, pilot,
   and local callbacks to overlap. Use separate SMTP configuration and sender
   credentials, and verify delivery with the intended environment's inboxes.
5. Set server-side provider, session, and backup secrets in each Render
   service's managed environment settings when the corresponding features use
   them. Manage SMTP credentials in the provider's secret settings. Keep backup
   destinations, keys, and access controls separate; store verified backups off
   the service disk. Restrict secret access and record rotation owners and the
   procedure before pilot launch. Never put secret values into the Blueprint,
   repository, `VITE_*` variables, static assets, logs, or release evidence.

## URL and log redaction

Start with `python -m api.main` so raw Uvicorn access logging stays off. Keep
route templates, status, timing, and request IDs; omit raw URLs, queries,
confirmation values, referrers, request bodies, credentials, and user data.
Do not put a credential in a URL path segment. Before launching FEAT-001,
send a dummy marker through the actual confirmation URL shape on hosted test.
Check Render request logs, application logs, exports, and any proxy, provider,
or telemetry sinks for the marker. Redact or disable unsafe collection; if a
managed layer cannot be made safe, block release until the callback design
avoids sending the credential to that layer. Never use a real sign-in link for
this check.

## Rollback

Record the last known-good deploy and the schema versions it supports. Confirm
a verified, off-disk backup before a schema-changing release. If the previous
application can operate on the current schema, redeploy that revision on the
same service and disk without restoring data. Verify health, sign-in, and task
reads and saves before reopening access.

If the old application cannot use the current schema, stop writes and follow
the FEAT-002 SQLite backup and restore procedure (ARD-OPS-002 in the
[architecture](ard.md)). Preserve a recoverable copy of the current database,
restore a verified compatible backup, and verify integrity, schema, auth, and
task persistence before reopening. Record changes lost since the backup and
never overwrite the only recoverable copy. Rehearse the procedure in hosted
test before using it in the pilot.
