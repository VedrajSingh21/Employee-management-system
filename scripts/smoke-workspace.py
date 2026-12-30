"""Real integration gate: provisions only a fresh, disposable local Supabase stack.

Never uses hosted URLs, project links, user-supplied credentials or external email.
Requires official Supabase CLI 3.8.0, Node dependencies, Python Playwright + Chromium.
"""
import functools
import http.server
import json
import os
from pathlib import Path
import re
import secrets
import shlex
import shutil
import subprocess
import tempfile
import threading
import time
from html.parser import HTMLParser
from urllib.error import HTTPError
from urllib.parse import urlsplit, parse_qs
from urllib.request import Request, build_opener, ProxyHandler, HTTPRedirectHandler


ROOT = Path(__file__).resolve().parent.parent
CLI_VERSION = "3.8.0"
TEST_EMAILS = ["admin@ems.test", "employee1@ems.test", "employee2@ems.test", "unprovisioned@ems.test"]
EXCLUDE = "realtime,storage,functions,studio,analytics,pooler"


class GateError(RuntimeError):
    pass


def local_origin(value):
    parsed = urlsplit(value)
    if (parsed.scheme != "http" or parsed.hostname not in {"127.0.0.1", "localhost"}
            or not parsed.port or parsed.username or parsed.password or parsed.query
            or parsed.fragment or parsed.path not in {"", "/"}):
        raise GateError("Only explicit loopback HTTP origins are accepted")
    return value.rstrip("/")


def parse_status(text):
    """Parse connection variables, without evaluating shell syntax or printing secrets."""
    result = {}
    names = {"API_URL", "MAILPIT_URL", "INBUCKET_URL", "ANON_KEY", "PUBLISHABLE_KEY", "SERVICE_ROLE_KEY", "SECRET_KEY"}
    for line in text.splitlines():
        match = re.fullmatch(r"(?:export )?([A-Z_]+)=(.*)", line.strip())
        if not match:
            continue
        name, value = match.groups()
        if name not in names:
            continue
        values = shlex.split(value, posix=True)
        if len(values) != 1 or name in result:
            raise GateError("Unexpected or duplicate CLI status variable")
        result[name] = values[0]
    api = local_origin(result.get("API_URL", ""))
    mail = local_origin(result.get("MAILPIT_URL") or result.get("INBUCKET_URL", ""))
    anon = result.get("ANON_KEY") or result.get("PUBLISHABLE_KEY")
    service = result.get("SERVICE_ROLE_KEY") or result.get("SECRET_KEY")
    if not anon or not service or anon == service:
        raise GateError("Local CLI did not provide distinct public and service credentials")
    if anon.startswith("sb_secret_") or service.startswith("sb_publishable_"):
        raise GateError("Unexpected local key type")
    return api, mail, anon, service


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


HTTP = build_opener(ProxyHandler({}), NoRedirect())


def request(origin, path, method="GET", body=None, key=None, token=None):
    local_origin(origin)
    if not path.startswith("/") or path.startswith("//"):
        raise GateError("Invalid local request path")
    headers = {"Accept": "application/json", "Prefer": "return=representation"}
    if key:
        headers["apikey"] = key
    if token:
        headers["Authorization"] = "Bearer " + token
    if body is not None:
        headers["Content-Type"] = "application/json"
    req = Request(origin + path, headers=headers, method=method,
                  data=json.dumps(body).encode() if body is not None else None)
    try:
        with HTTP.open(req, timeout=15) as response:
            raw = response.read(2_000_001)
            return response.status, json.loads(raw) if raw else None
    except HTTPError as error:
        return error.code, None


def checked(status, body, label, expected=(200, 201, 204)):
    if status not in expected:
        raise GateError(f"{label}: unexpected HTTP {status}")
    return body


def auth_headers(key):
    # Legacy local service JWTs need Bearer auth; modern API secret keys
    # are authenticated by the gateway's apikey header, never browser code.
    return {"key": key, "token": None if key.startswith("sb_secret_") else key}


def provision(api, service, password):
    headers = auth_headers(service)
    for table in ("profiles", "tasks"):
        rows = checked(*request(api, f"/rest/v1/{table}?select=id", **headers), "Fresh schema preflight")
        if rows != []:
            raise GateError("Disposable stack is not empty; refusing fixture writes")
    existing = checked(*request(api, "/auth/v1/admin/users", **headers), "Fresh Auth preflight")
    if existing.get("users") != []:
        raise GateError("Disposable Auth is not empty; refusing fixture writes")
    ids = []
    for index, email in enumerate(TEST_EMAILS):
        created = checked(*request(api, "/auth/v1/admin/users", "POST", {
            "email": email, "password": password, "email_confirm": True,
            "user_metadata": {"role": "admin"},  # must not confer admin privilege
        }, **headers), "Provision synthetic account")
        user_id = created["id"]
        ids.append(user_id)
        if index < 3:
            checked(*request(api, "/rest/v1/profiles", "POST", {
                "id": user_id, "email": email, "full_name": ("Test Manager" if index == 0 else f"Fixture Employee {index}"),
                "role": "admin" if index == 0 else "employee",
            }, **headers), "Provision trusted profile")
    return ids


def sign_in(api, anon, email, password):
    result = checked(*request(api, "/auth/v1/token?grant_type=password", "POST",
                              {"email": email, "password": password}, key=anon), "Password sign-in")
    return result["access_token"]


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.urls.extend(value for name, value in attrs if name == "href" and value)


def recovery_url(html, api, ui):
    parser = Links()
    parser.feed(html)
    candidates = []
    for link in parser.urls:
        parts = urlsplit(link)
        if (parts.scheme + "://" + parts.netloc != api
                or parts.path != "/auth/v1/verify"):
            continue
        query = parse_qs(parts.query)
        if query.get("type") == ["recovery"] and query.get("redirect_to") == [ui]:
            candidates.append(link)
    if len(candidates) != 1:
        raise GateError("Expected exactly one local recovery link to the exact UI origin")
    return candidates[0]


def wait_for_mail(mail, api, ui, email):
    deadline = time.monotonic() + 45
    while time.monotonic() < deadline:
        result = checked(*request(mail, "/api/v1/messages"), "Mailpit list")
        for message in result.get("messages", []):
            if not any(target.get("Address") == email for target in message.get("To", [])):
                continue
            message_id = message.get("ID", "")
            if not re.fullmatch(r"[A-Za-z0-9_-]+", message_id):
                raise GateError("Unexpected Mailpit message identifier")
            with HTTP.open(mail + "/view/" + message_id + ".html", timeout=10) as response:
                html = response.read(200_001).decode("utf-8")
            return recovery_url(html, api, ui)
        time.sleep(1)
    raise GateError("No actual recovery email captured by Mailpit")


def verify_browser(ui, api, mail, anon, ids, password):
    from playwright.sync_api import sync_playwright, expect
    # Test real browser interactions and independent REST access with real Auth tokens.
    users = [sign_in(api, anon, email, password) for email in TEST_EMAILS]
    status, _ = request(api, "/auth/v1/signup", "POST",
                        {"email": "uninvited@ems.test", "password": password}, key=anon)
    if status not in (400, 403, 422):
        raise GateError("Public signup was not denied")
    status, _ = request(api, "/rest/v1/tasks?select=id", key=anon)
    if status not in (401, 403):
        raise GateError("Anonymous task read was not denied")
    missing = checked(*request(api, "/rest/v1/tasks?select=id", key=anon, token=users[3]), "Missing profile read")
    if missing != []:
        raise GateError("Account without workspace profile can read tasks")
    status, _ = request(api, "/rest/v1/tasks?select=id", key=anon, token="invalid.jwt.signature")
    if status not in (401, 403):
        raise GateError("Forged token was not denied")

    directory = checked(*request(api, "/rest/v1/profiles?select=id&role=eq.employee", key=anon, token=users[0]),
                        "Admin employee directory")
    if {row["id"] for row in directory} != set(ids[1:3]):
        raise GateError("Authorized manager did not receive exactly the two fixture employees")
    print("Gate: Auth tokens, directory and anonymous/forged-token/signup denial validated", flush=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("EMS_TEST_CHROMIUM"),
                                             headless=True, args=["--no-sandbox"])
        context = browser.new_context(viewport={"width": 390, "height": 844})
        external, errors = [], []

        def guard(route):
            origin = urlsplit(route.request.url)
            if origin.scheme + "://" + origin.netloc in {ui, api}:
                route.continue_()
            else:
                external.append(origin.hostname)
                route.abort()
        context.route("**/*", guard)
        page = context.new_page()
        page.on("pageerror", lambda _: errors.append("page error"))

        def login(email, value):
            page.get_by_label("Email", exact=True).fill(email)
            page.get_by_label("Password", exact=True).fill(value)
            page.get_by_role("button", name="Sign in", exact=True).click()

        page.goto(ui)
        login(TEST_EMAILS[0], password)
        expect(page.get_by_text("Test Manager · admin", exact=True)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth === window.innerWidth")

        for i in (1, 2):
            page.get_by_label("title", exact=True).fill(f"Test assignment {i}")
            page.get_by_label("description", exact=True).fill("Synthetic only")
            employee_select = page.get_by_role("combobox", name="Employee", exact=True)
            expect(employee_select).to_be_visible()
            expect(employee_select.get_by_role("option")).to_have_count(3)
            employee_select.select_option(ids[i])
            page.get_by_role("button", name="Assign task").click()
            expect(page.get_by_text(f"Test assignment {i}", exact=True)).to_be_visible()

        print("Gate: manager browser assignment validated", flush=True)
        rows = checked(*request(api, "/rest/v1/tasks?select=id,assigned_to_id", key=anon, token=users[0]), "Admin task read")
        task_ids = {row["assigned_to_id"]: row["id"] for row in rows}
        if set(task_ids) != set(ids[1:3]):
            raise GateError("Wrong persisted assignments")
        employee_rows = checked(*request(api, "/rest/v1/tasks?select=id", key=anon, token=users[1]), "Employee task read")
        if employee_rows != [{"id": task_ids[ids[1]]}]:
            raise GateError("Employee saw cross-assignee data")

        def employee_patch(path, body):
            return request(api, path, "PATCH", body, key=anon, token=users[1])
        cross = employee_patch("/rest/v1/tasks?id=eq." + task_ids[ids[2]], {"status": "accepted"})
        if cross != (200, []) and cross[0] not in (401, 403):
            raise GateError("Cross-assignee mutation not denied")
        if employee_patch("/rest/v1/profiles?id=eq." + ids[1], {"role": "admin"})[0] not in (401,403):
            raise GateError("Employee role escalation not denied")
        if employee_patch("/rest/v1/tasks?id=eq." + task_ids[ids[1]], {"title": "Forbidden"})[0] not in (401,403):
            raise GateError("Employee task title mutation not denied")
        if employee_patch("/rest/v1/tasks?id=eq." + task_ids[ids[1]], {"status": "completed"})[0] != 400:
            raise GateError("Invalid workflow transition not denied")

        print("Gate: independent REST isolation and transition denial validated", flush=True)
        page.get_by_role("button", name="Sign out").click()
        login(TEST_EMAILS[1], password)
        expect(page.get_by_text("Fixture Employee 1 · employee", exact=True)).to_be_visible()
        expect(page.get_by_text("Test assignment 1", exact=True)).to_be_visible()
        expect(page.get_by_text("Test assignment 2", exact=True)).to_have_count(0)
        page.get_by_role("button", name="accepted", exact=True).click()
        expect(page.get_by_text("Status: accepted", exact=False)).to_be_visible()
        page.get_by_role("button", name="completed", exact=True).click()
        expect(page.get_by_text("Status: completed", exact=False)).to_be_visible()
        page.reload()
        expect(page.get_by_text("Status: completed", exact=False)).to_be_visible()
        page.get_by_role("button", name="Sign out").click()

        login(TEST_EMAILS[3], password)
        expect(page.get_by_role("alert")).to_contain_text("Unable to verify workspace access")
        expect(page.get_by_text("Test assignment 1", exact=True)).to_have_count(0)

        print("Gate: assignee completion, reload and missing-profile denial validated", flush=True)
        # Clear the unprovisioned Auth session using the UI, then use the
        # same browser context for both PKCE request and captured email link.
        page.get_by_role("button", name="Clear existing session").click()
        expect(page.get_by_role("button", name="Sign in", exact=True)).to_be_enabled()
        page.get_by_label("Email", exact=True).fill(TEST_EMAILS[1])
        page.get_by_role("button", name="Request recovery email").click()
        expect(page.get_by_role("status")).to_contain_text("check its email")
        recovery = wait_for_mail(mail, api, ui, TEST_EMAILS[1])
        print("Gate: local Mailpit captured recovery email and validated redirect", flush=True)
        page.goto(recovery)
        expect(page.get_by_text("Choose a new password", exact=True)).to_be_visible()
        new_password = secrets.token_urlsafe(24)
        page.get_by_label("New password", exact=True).fill(new_password)
        page.get_by_role("button", name="Update password").click()
        expect(page.get_by_role("status")).to_contain_text("Password changed")
        if request(api, "/auth/v1/token?grant_type=password", "POST", {
            "email": TEST_EMAILS[1], "password": password}, key=anon)[0] not in (400, 401):
            raise GateError("Old password still accepted")
        login(TEST_EMAILS[1], new_password)
        expect(page.get_by_text("Status: completed", exact=False)).to_be_visible()
        page.get_by_role("button", name="Sign out").click()
        if external or errors:
            raise GateError("Browser attempted external request or had a runtime exception")
        browser.close()


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def run_gate(cli, runtime):
    # Nothing in this command accepts a hosted URL or credentials. A fresh,
    # private SUPABASE_HOME and project directory are owned by this run alone.
    with tempfile.TemporaryDirectory(prefix="ems-disposable-") as temp:
        path = Path(temp)
        project = path / "project"
        migrations = project / "supabase/migrations"
        migrations.mkdir(parents=True)
        shutil.copyfile(ROOT / "supabase/production-schema.sql", migrations / "20261230000100_initial.sql")
        web_root = path / "web"
        web_root.mkdir()
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0),
                    functools.partial(Quiet, directory=str(web_root)))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        ui = f"http://127.0.0.1:{server.server_port}"
        config = {
            "project_id": "ems-disposable",
            "experimental": {"stack": {"enabled": True}},
            "api": {"enabled": True, "schemas": ["public"], "extra_search_path": ["public", "extensions"]},
            "db": {"major_version": 17, "seed": {"enabled": False}},
            "local_smtp": {"enabled": True},
            "auth": {"enabled": True, "site_url": ui, "additional_redirect_urls": [ui],
                     "enable_signup": False, "email": {"enable_confirmations": True}},
        }
        (project / "supabase/config.jsonc").write_text(json.dumps(config), encoding="utf-8")
        env = {k: v for k, v in os.environ.items() if not k.startswith(("SUPABASE_", "VITE_"))}
        env.update(SUPABASE_HOME=str(path / "supabase-home"), SUPABASE_EXPERIMENTAL_STACK_ENABLED="1",
                   SUPABASE_TELEMETRY_DISABLED="1")
        def command(args, timeout):
            return subprocess.run([cli, *args], cwd=project, env=env, capture_output=True,
                                  text=True, timeout=timeout)
        version = command(["--version"], 20)
        if version.returncode or version.stdout.strip() != CLI_VERSION:
            raise GateError(f"Required Supabase CLI {CLI_VERSION} is unavailable")
        started = False
        try:
            print("Preflight: starting fresh local Auth/REST/Mailpit stack", flush=True)
            result = command(["stack", "start", "--runtime", runtime, "--eager", "--exclude", EXCLUDE], 900)
            started = result.returncode == 0
            if not started:
                combined = result.stdout + result.stderr
                if "Unable to prepare" in combined or "Unable to download" in combined:
                    raise GateError("Official local runtime artifacts unavailable (download/preparation failed)")
                raise GateError("Fresh local Supabase stack could not start")
            print("Preflight: local stack started", flush=True)
            result = command(["stack", "status", "--env", "--output-format", "text"], 45)
            if result.returncode:
                raise GateError("Local stack status unavailable")
            api, mail, anon, service = parse_status(result.stdout)
            print("Preflight: loopback origins and distinct key types validated", flush=True)
            password = secrets.token_urlsafe(24)
            ids = provision(api, service, password)
            print("Preflight: synthetic accounts and profiles provisioned", flush=True)
            # Pass only local public key and API URL to the frontend build.
            build_env = {k: v for k,v in env.items() if not k.startswith("SUPABASE_")}
            build_env.update(VITE_SUPABASE_URL=api, VITE_SUPABASE_ANON_KEY=anon)
            build = subprocess.run(["npm", "run", "build:workspace", "--", "--outDir", str(web_root)],
                                   cwd=ROOT, env=build_env, capture_output=True, timeout=120)
            if build.returncode:
                raise GateError("Workspace frontend build failed")
            print("Preflight: configured workspace frontend built", flush=True)
            verify_browser(ui, api, mail, anon, ids, password)
            print("PASS: real local Auth, REST policies, browser task flow and Mailpit recovery", flush=True)
        finally:
            server.shutdown()
            # A private, unique SUPABASE_HOME limits cleanup to this run's own stack.
            cleanup = command(["stack", "destroy", "--yes"], 120)
            if started and cleanup.returncode:
                raise GateError("Disposable stack cleanup failed")


def main():
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cli", default=shutil.which("supabase"), help="Path to official pinned Supabase CLI")
    parser.add_argument("--runtime", choices=["native", "docker"], default="native")
    args = parser.parse_args()
    if not args.cli:
        parser.error(f"Install official Supabase CLI {CLI_VERSION}; no services were started")
    try:
        run_gate(str(Path(args.cli).resolve()), args.runtime)
    except GateError as error:
        parser.exit(1, f"BLOCKED/FAILED: {error}\n")
    except Exception as error:
        # Exception messages can include payloads, tokens or recovery URLs.
        # Report only exception class and source line, never dynamic data.
        import traceback
        frames = traceback.extract_tb(error.__traceback__)
        own = [frame for frame in frames if Path(frame.filename).resolve() == Path(__file__).resolve()]
        location = " > ".join(f"{frame.name}:{frame.lineno}" for frame in own[-3:])
        parser.exit(1, f"BLOCKED/FAILED: {type(error).__name__} at {location}; no pass claimed\n")


if __name__ == "__main__":
    main()
