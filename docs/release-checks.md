# Release checks

Run these gates against the same candidate commit. Build and application smoke
are necessary but do not replace the feature suites, security checks, or
evidence review. No line-coverage percentage is a release gate.

## Scaffold checks

Use the locked installs and build steps in the [deployment runbook](deployment.md).
From the repository root, install the pinned backend lint tool into the active
Python environment from the runbook, then run both linters:

```sh
python -m pip install -r backend/requirements-dev.txt
npm --prefix frontend run lint
(cd backend && ruff check .)
```

Start FastAPI against the built `frontend/dist`, not the Vite dev server.
Check the shell, a direct confirmation navigation, and API health on one
origin. Repeat against the hosted test HTTPS origin after deploy. The
confirmation smoke below checks that the shell receives the navigation, not
that a sign-in succeeds; use no real token.

```sh
origin=http://127.0.0.1:8000
curl -fsS "$origin/" | grep -q 'id="root"'
curl -fsS -H 'Accept: text/html' "$origin/auth/confirm" | grep -q 'id="root"'
curl -fsS "$origin/api/health" | python -c \
  'import json, sys; sys.exit(json.load(sys.stdin) != {"status": "ok"})'
```

Require every command to succeed. Verify a built JavaScript asset loads from
that origin and an unknown `/api` route returns a JSON 404, not the shell.
Run scaffold regression suites with `npm --prefix frontend test` and
`(cd backend && pytest)`. Review logs using the runbook's dummy-marker check.

## Required critical-path suites

Run and retain results for **both** feature suites, including their hosted
test scenarios. A missing or unrun suite blocks pilot promotion.

- **FEAT-001 — Private Access:** Invite delivery and confirmation, reused and
  expired link recovery, uninvited and unauthenticated access denial, session
  expiry and current-browser sign-out, state-changing request protections,
  and private response and log handling.
- **FEAT-002 — Create and View Tasks:** Task save and newest-first retrieval,
  failure and uncertain-commit retry without duplicates, cross-device
  retrieval, persistence after compatible redeploy, and backup/restore
  rehearsal. Retain the hosted performance evidence required by ARD-OPS-001.

## Security and evidence

- Scan the full locked frontend dependency tree (`frontend/package-lock.json`)
  and pinned backend dependencies (`backend/requirements.txt`). Scan the
  deployed runtime and OS packages, or the exact deployed image digest when
  containerized. For a Render-managed native runtime, record its effective
  runtime versions and how managed platform components are assessed. Record
  any inapplicable scan surface and the reason; do not silently omit it.
- Block release for any known **high or critical** finding in scope, a missing
  required scan, or missing SBOM evidence. Remediate, rebuild, and rerun checks
  for the replacement candidate. Do not treat missing results as a clean scan.
- Generate and retain dependency SBOMs covering **both** frontend and backend,
  including resolved transitive versions. Verify each against the candidate's
  lock or installed environment and tie it to the reviewed commit and deploy.
- Retain the commit SHA, Render deploy IDs, lockfile identities, effective build
  tool versions and artifact digests, build/lint/smoke and critical-path results,
  runtime and OS package versions or image digest, scan scope and severity
  results, both SBOMs, and the reviewer decision. Use the access-controlled CI or
  release artifact store under `release-evidence/<commit-sha>/<run-id>/` as the
  interim location; link the bundle from the release record. Do not commit
  evidence, secrets, or user data to the repository.

**ARC-OQ-008 remains open.** The Engineering Lead and Security Reviewer must
agree on scanner and SBOM tooling, SBOM format, final artifact store and
retention, and the reproducible performance workload before pilot release.
The interim evidence path is a convention, not a provisioned store or a scan
result. See [the architecture](ard.md) for the open question and policy.
