"""Offline safety tests for the separate live-stack runner; not integration evidence."""
import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("workspace_gate", Path(__file__).with_name("smoke-workspace.py"))
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)


class PreflightTests(unittest.TestCase):
    def test_loopback_only(self):
        self.assertEqual(gate.local_origin("http://127.0.0.1:54321/"), "http://127.0.0.1:54321")
        for bad in ("https://example.com:54321", "http://127.0.0.1.example.com:54321",
                    "http://127.0.0.1", "http://user:pw@localhost:54321", "http://127.0.0.1:54321/path",
                    "http://127.0.0.1:54321/?url=remote", "http://localhost:54321/#secret"):
            with self.subTest(origin=bad), self.assertRaises(gate.GateError):
                gate.local_origin(bad)

    def test_status_strict_credentials(self):
        valid = 'API_URL="http://127.0.0.1:54321"\nMAILPIT_URL="http://127.0.0.1:54324"\nANON_KEY="anon.synthetic"\nSERVICE_ROLE_KEY="service.synthetic"'
        expected = ("http://127.0.0.1:54321", "http://127.0.0.1:54324", "anon.synthetic", "service.synthetic")
        self.assertEqual(gate.parse_status(valid), expected)
        self.assertEqual(gate.parse_status(valid + '\nUNUSED_VAR='), expected)
        self.assertEqual(gate.parse_status(valid.replace('API_URL=', 'export API_URL=')), expected)
        for invalid in (valid.replace("127.0.0.1", "example.net"), valid.replace("service.synthetic", "anon.synthetic"),
                        valid.replace("anon.synthetic", "sb_secret_synthetic"), valid + '\nAPI_URL="http://localhost:9999"'):
            with self.assertRaises(gate.GateError):
                gate.parse_status(invalid)

    def test_recovery_link_must_match_exact_api_and_ui(self):
        api, ui = "http://127.0.0.1:54321", "http://127.0.0.1:4173"
        url = api + "/auth/v1/verify?token=synthetic&type=recovery&redirect_to=" + ui
        self.assertEqual(gate.recovery_url(f'<a href="{url}">Recover</a>', api, ui), url)
        for unsafe in (url.replace(api, "http://example.net:54321"), url.replace(ui, "http://example.net:4173"),
                       url.replace("type=recovery", "type=signup"), url.replace("/auth/v1/verify", "/redirect")):
            with self.assertRaises(gate.GateError):
                gate.recovery_url(f'<a href="{unsafe}">Recover</a>', api, ui)
        with self.assertRaises(gate.GateError):
            gate.recovery_url(f'<a href="{url}">First</a><a href="{url}">Second</a>', api, ui)


if __name__ == "__main__":
    unittest.main()
