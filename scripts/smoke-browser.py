"""Optional local browser smoke. Requires Python playwright and a Chromium binary."""
import functools
import http.server
import os
import threading
from playwright.sync_api import sync_playwright, expect


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def serve(directory):
    server = http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(Quiet, directory=directory)
    )
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_port}"


def main():
    demo, demo_url = serve("dist")
    workspace, workspace_url = serve("dist-workspace")
    try:
        with sync_playwright() as playwright:
            binary = os.environ.get("EMS_TEST_CHROMIUM")
            browser = playwright.chromium.launch(
                executable_path=binary, headless=True, args=["--no-sandbox"]
            )
            page = browser.new_page(viewport={"width": 1366, "height": 850})
            errors, external = [], []
            page.on("pageerror", lambda error: errors.append(str(error)))

            def guard(route):
                if route.request.url.startswith((demo_url + "/", workspace_url + "/")):
                    route.continue_()
                else:
                    external.append(route.request.url.split("?")[0])
                    route.abort()

            page.route("**/*", guard)
            page.goto(demo_url)
            expect(page.get_by_role("note")).to_contain_text("Synthetic demo only")
            page.set_viewport_size({"width": 390, "height": 844})
            page.get_by_role("button", name="Explore manager demo").click()
            expect(page.get_by_role("navigation", name="Manager tools")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth === window.innerWidth")
            expect(page.locator("form").get_by_role("button", name="Create Task", exact=True)).to_be_disabled()
            page.get_by_role("button", name="Set up a demo employee").click()
            page.get_by_role("button", name="Fill sample employee details").click()
            expect(page.get_by_placeholder("Jane Doe")).to_have_value("Demo Employee")
            expect(page.get_by_placeholder("jane@company.com")).to_have_value("employee@ems.test")
            page.set_viewport_size({"width": 1366, "height": 850})
            page.get_by_placeholder("Jane Doe").fill("Fixture Employee")
            page.get_by_placeholder("jane@company.com").fill("fixture@ems.test")
            page.get_by_placeholder("Set an initial password").fill("synthetic-demo-password")
            page.get_by_role("button", name="Create Employee", exact=True).click()
            expect(page.get_by_text("Employee account created.")).to_be_visible()
            page.get_by_role("navigation").get_by_role("button", name="Create Task", exact=True).click()
            page.get_by_placeholder("e.g., Update onboarding guide").fill("Synthetic task")
            page.locator("input[type=date]").fill("2027-01-01")
            page.locator("select").first.select_option(label="Fixture Employee")
            page.get_by_placeholder("e.g., Design, Backend").fill("Testing")
            page.get_by_placeholder("Write details and acceptance criteria for this task...").fill("Synthetic workflow")
            page.locator("form").get_by_role("button", name="Create Task", exact=True).click()
            expect(page.get_by_text("Task created and assigned.")).to_be_visible()
            page.get_by_role("button", name="Log out", exact=True).click()
            page.get_by_placeholder("name@company.com").fill("fixture@ems.test")
            page.get_by_placeholder("Enter your password").fill("synthetic-demo-password")
            page.get_by_role("button", name="Sign in", exact=True).click()
            expect(page.get_by_text("Synthetic task", exact=True)).to_be_visible()
            page.get_by_role("button", name="Accept Task").click()
            page.get_by_role("button", name="Mark Complete").click()
            expect(page.get_by_text("Synthetic task", exact=True)).to_be_visible()
            expect(page.get_by_role("button", name="Mark Complete")).to_have_count(0)
            page.reload()
            expect(page.get_by_text("Synthetic task", exact=True)).to_be_visible()
            expect(page.get_by_role("button", name="Mark Complete")).to_have_count(0)
            page.get_by_role("button", name="Log out", exact=True).click()
            page.goto(workspace_url)
            expect(page.get_by_role("alert")).to_contain_text("Workspace configuration is missing or invalid")
            assert not external, external
            assert not errors, errors
            print("Browser smoke passed: mobile first entry, no horizontal overflow, guided fictional employee provisioning, assignment, acceptance, completion, reload persistence, sign-out and workspace missing-config denial; no external requests or page errors.")
            browser.close()
    finally:
        demo.shutdown()
        workspace.shutdown()


if __name__ == "__main__":
    main()
