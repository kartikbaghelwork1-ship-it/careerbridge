# CareerBridge — complete runnable project

## Start
Requires Python 3.10+ and an internet connection for the first dependency installation.

    python3 run.py

Windows: `py run.py`. Open http://127.0.0.1:8000.

If port 8000 is busy, choose another one: `PORT=8123 python3 run.py` (Windows PowerShell: `$env:PORT=8123; py run.py`) and open that port instead.

The launcher creates a project-local .venv, installs dependencies and starts the frontend and backend together. No API key needed. Do not open index.html directly for account features.

Click **Sign in / Register**, enter an email and a password of 10–128 characters, and create your account. Registration saves your current workspace. Subsequent sign-ins load that account's data. Guest work lasts only while the page is open.

## What it does
- **Career quiz**: five questions, then marks, hours and skills. It names the career your answers point to and lists why.
- **Career map**: six engineering careers drawn as metro lines, with 27 skills as stops. Skills shared by two or more careers are interchanges. Tap a stop to add or remove that skill.
- **Roadmap**: the missing skills, one project, resume and practice stages, with a time estimate from your weekly hours. It updates as you add skills.
- **Courses**: free courses matched to your missing skills, plus NPTEL, SWAYAM, Coursera and Google certificates.
- **Jobs and internships**: opens live searches on LinkedIn, Naukri, Internshala and Indeed with your role and city filled in. Six made-up practice listings are labelled as such.
- **Government jobs**: official central sites and five state commissions.
- **Events**: hackathons, workshops and local events on Unstop, Devfolio, Eventbrite and Google Maps.
- **Resume check**: basics, skills for your career and line-by-line notes.
- **Mock interview**: four common questions and three for each career, with structure feedback.
- **Accounts**: sign in to save everything, download your data as JSON, or reset it.

Everything is rule-based. There is no LLM, no job or event feed inside the app, no PDF parser, no email verification and no password-reset email. Job, event and course links open the provider's own site.

## Database
Created automatically at backend/data/careerbridge.sqlite3. No manual database configuration is needed locally. Backup this file while the server is stopped. CAREERBRIDGE_DB can override its path. The ZIP excludes all database records and credentials.

Account data is not stored in localStorage. The frontend saves to authenticated API routes with an explicit save status and retry control. SQLite queries are parameterized and restricted to the signed-in user. Passwords are scrypt hashes with per-user random salts; session tokens are stored hashed. Login/register attempts are rate limited. Write requests enforce origin and JSON headers. Multi-tab edits use last-write-wins, but a tab with no unsaved edits never writes when it closes, and a tab left open on one account cannot write into another. If a session ends while you are editing, sign in again with the same email in that tab and the unsaved work is saved.

## Manual environment setup

    python3 -m venv .venv
    .venv/bin/python -m pip install -r requirements.txt
    .venv/bin/python backend/server.py

Windows Python executable: .venv\Scripts\python.exe

## Tests

    .venv/bin/python -m unittest discover -s tests -v

Eleven integration checks cover sign-in/logout, persistence after app restart, account isolation, matching, invalid and malformed inputs, stale tabs from another account, matching career lists in the frontend and backend, cross-site requests, login throttling, private-file access and hashed credentials.

## Optional production packaging
Dockerfile, compose.yaml and wsgi.py are supplied for later deployment. `docker compose up --build` runs the app with Gunicorn and a persistent database volume. Docker is optional and this environment has not run that image.
For a future HTTPS deployment set APP_ORIGIN to the exact canonical HTTPS origin and SECURE_COOKIES=true behind a trusted TLS endpoint. Do not expose the Flask development server directly. The Gunicorn build has one worker and four threads; use a shared production database before horizontal scaling.

## API
GET /api/health
POST /api/auth/register — {email,password}
POST /api/auth/login — {email,password}
POST /api/auth/logout — {}
GET /api/auth/me — {email}, or {email:null} for a guest
GET /api/state
PUT /api/state — workspace state
GET /api/recommendations

Mutations require Content-Type: application/json and X-CareerBridge: 1. PUT /api/state also accepts an optional X-CareerBridge-Account header (URL-encoded email) and returns 401 if it does not match the signed-in account. Session cookies are sent on same-origin requests.

## Source
Frontend: dist/index.html, dist/style.css, dist/data.js (careers, skills, quiz, links), dist/app.js, dist/backend.js (accounts and saving)
Backend: backend/app.py, backend/core.py, backend/server.py
Tests: tests/test_app.py
Launcher: run.py

To add a career, edit ROLES in both dist/data.js and backend/core.py, then add its ROLE_INFO, STOPS and LINES entries in dist/data.js and its colour in dist/style.css.

No deployment or domain/DNS changes were made for this version. The older live demo is separate.
