"""Render the built bundle in a stand-in window and save a screenshot.

The reference capture is a whole Windows window (1280x688): a 20px title bar
the OS draws, then the 1280x668 client area the app fills. pywebview lets the
OS draw that bar, so the app must not draw one; this harness adds it to the
page it serves, for the comparison only (--no-titlebar turns it off).

Why this exists: pywebview needs a real web engine (WebView2 on Windows, GTK or
Qt elsewhere). A headless Linux box has none, so the screen cannot be started
the normal way there. This tool serves `dist/` to Chrome together with a
stand-in for `window.pywebview` (see tools/pywebview_stub.js) that talks to the
real `PharmacyApi` over localhost. The procedures, the bridge protocol, the
subscription hub and the state pushes are the app's own; only the window is
substituted.

    python3 tools/screenshot.py --out /tmp/screen.png
    python3 tools/screenshot.py --width 1366 --height 736 --out /tmp/wide.png
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import threading
import time
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
STUB = ROOT / "tools" / "pywebview_stub.js"
#: A Tahoma-metric face for the harness only (Wine's metric-compatible clone).
#: It is fetched, not committed: tools/fetch-font.sh. The shipped CSS names
#: Tahoma, which is what the target Windows machines have.
HARNESS_FONT = ROOT / "tools" / "fonts" / "tahoma.ttf"
#: The OS title bar the reference capture includes, measured off its top 20px.
TITLEBAR_HEIGHT = 20

if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
if str(ROOT / "tools") not in sys.path:
    sys.path.insert(0, str(ROOT / "tools"))

from orpc_bridge import SubscriptionHub  # noqa: E402
from pharma_track.api import PharmacyApi  # noqa: E402
from pharma_track.catalog import Catalog  # noqa: E402


class StandInState:
    """The `window.state` a pywebview window exposes, recorded for the page."""

    def __init__(self, events: list[tuple[str, object]], lock: threading.Lock) -> None:
        object.__setattr__(self, "_events", events)
        object.__setattr__(self, "_lock", lock)

    def __setattr__(self, key: str, value: object) -> None:
        if key.startswith("_"):
            object.__setattr__(self, key, value)
            return
        lock: threading.Lock = object.__getattribute__(self, "_lock")
        events: list[tuple[str, object]] = object.__getattribute__(self, "_events")
        with lock:
            events.append((key, value))


class StandInWindow:
    """The slice of a pywebview window the bridge writes to."""

    def __init__(self) -> None:
        self.events: list[tuple[str, object]] = []
        self.lock = threading.Lock()
        self.state = StandInState(self.events, self.lock)


def _titlebar_style() -> str:
    """The OS title bar's own look, measured off the reference's top 20px."""
    return (
        "<style>"
        f".hz-titlebar{{position:fixed;inset:0 0 auto 0;height:{TITLEBAR_HEIGHT}px;"
        "background:linear-gradient(#eff4f8 75%,#f6f7f8);z-index:99;"
        'font-family:Tahoma,sans-serif;direction:ltr}'
        ".hz-titlebar .hz-icon{position:absolute;left:2px;top:3px;width:10px;height:10px;"
        "background:#2b66c9;border:1px solid #1b4f9c}"
        ".hz-titlebar .hz-title{position:absolute;left:15px;right:60px;top:0;height:20px;"
        "line-height:17px;direction:rtl;text-align:left;font-size:8px;color:#111;"
        "white-space:nowrap;overflow:hidden}"
        ".hz-titlebar .hz-btn{position:absolute;top:3px;width:7px;height:7px}"
        ".hz-titlebar .hz-min{left:1229px;border-bottom:2px solid #333;height:5px}"
        ".hz-titlebar .hz-max{left:1260px;border:1px solid #333;border-top-width:2px}"
        ".hz-titlebar .hz-close{left:1272px;background:"
        "linear-gradient(45deg,transparent 44%,#333 44%,#333 56%,transparent 56%),"
        "linear-gradient(-45deg,transparent 44%,#333 44%,#333 56%,transparent 56%)}"
        f".stage{{margin-top:{TITLEBAR_HEIGHT}px}}"
        "</style>"
    )


def _titlebar_markup() -> str:
    """The bar itself: icon, the window's own title, the three window buttons."""
    return (
        '<div class="hz-titlebar" aria-hidden="true">'
        '<span class="hz-icon"></span>'
        '<span class="hz-title">[e-Plus 13.0.92] - [فاتورة بيع - توصيل منزلى]</span>'
        '<i class="hz-btn hz-min"></i><i class="hz-btn hz-max"></i>'
        '<i class="hz-btn hz-close"></i></div>'
    )


def build_handler(api: PharmacyApi, window: StandInWindow, with_titlebar: bool = True) -> type[BaseHTTPRequestHandler]:
    """Builds the request handler that serves the bundle and the bridge."""
    call_lock = threading.Lock()

    class Handler(BaseHTTPRequestHandler):
        server_version = "pharma-track-fidelity/0.1"

        def log_message(self, format: str, *args: object) -> None:  # noqa: A002
            """Silences the per-request log; the tool prints its own lines."""

        def _send(self, status: HTTPStatus, body: bytes, content_type: str) -> None:
            self.send_response(status)
            self.send_header("content-type", content_type)
            self.send_header("content-length", str(len(body)))
            self.send_header("cache-control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def _json(self, payload: dict[str, object]) -> None:
            self._send(HTTPStatus.OK, json.dumps(payload).encode("utf-8"), "application/json")

        def do_GET(self) -> None:  # noqa: N802
            parsed = urlparse(self.path)
            if parsed.path == "/__state":
                since = int(parse_qs(parsed.query).get("since", ["0"])[0])
                with window.lock:
                    events = [
                        {"key": key, "value": value}
                        for key, value in window.events[since:]
                    ]
                    cursor = len(window.events)
                self._json({"events": events, "cursor": cursor})
                return
            if parsed.path == "/__fonts/tahoma.ttf":
                if not HARNESS_FONT.exists():
                    self._send(HTTPStatus.NOT_FOUND, b"no harness font", "text/plain")
                    return
                self._send(HTTPStatus.OK, HARNESS_FONT.read_bytes(), "font/ttf")
                return
            if parsed.path == "/__names":
                self._json({"names": _procedure_names(api)})
                return
            if parsed.path == "/__pywebview_stub.js":
                self._send(HTTPStatus.OK, STUB.read_bytes(), "text/javascript")
                return
            if parsed.path in {"/", "/index.html"}:
                html = (DIST / "index.html").read_text(encoding="utf-8")
                stub = (
                    "<script>window.__PHARMA_TRACK_SYNC_BRIDGE__=true;</script>"
                    '<script src="/__pywebview_stub.js"></script>'
                    + _harness_font_style()
                    + (_titlebar_style() if with_titlebar else "")
                )
                html = html.replace("</head>", f"  {stub}\n  </head>", 1)
                if with_titlebar:
                    html = html.replace("<body>", "<body>\n" + _titlebar_markup(), 1)
                self._send(HTTPStatus.OK, html.encode("utf-8"), "text/html; charset=utf-8")
                return
            candidate = (DIST / parsed.path.lstrip("/")).resolve()
            if candidate.is_file() and DIST in candidate.parents:
                self._send(HTTPStatus.OK, candidate.read_bytes(), _content_type(candidate))
                return
            self._send(HTTPStatus.NOT_FOUND, b"not found", "text/plain")

        def do_POST(self) -> None:  # noqa: N802
            if urlparse(self.path).path != "/__call":
                self._send(HTTPStatus.NOT_FOUND, b"not found", "text/plain")
                return
            length = int(self.headers.get("content-length", "0"))
            request = json.loads(self.rfile.read(length) or b"{}")
            name = request.get("name")
            args = request.get("args") or []
            if not isinstance(name, str) or not hasattr(api, name):
                self._json({"ok": False, "error": f"unknown procedure: {name}"})
                return
            method = getattr(api, name)
            if not callable(method):
                self._json({"ok": False, "error": f"not callable: {name}"})
                return
            try:
                with call_lock:
                    result = method(*args) if args else method()
            except Exception as exc:  # noqa: BLE001 - reported to the page as a failure
                self._json({"ok": False, "error": f"{type(exc).__name__}: {exc}"})
                return
            self._json({"ok": True, "result": result})

    return Handler


def _harness_font_style() -> str:
    """The @font-face that makes `font-family: Tahoma` resolve in the harness."""
    if not HARNESS_FONT.exists():
        return ""
    return (
        "<style>@font-face{font-family:Tahoma;"
        'src:url("/__fonts/tahoma.ttf") format("truetype");'
        "font-weight:normal;font-style:normal;}</style>"
    )


def _procedure_names(api: PharmacyApi) -> list[str]:
    """The procedures pywebview would expose on the bridge object."""
    names: list[str] = []
    for name in dir(api):
        if name.startswith("_"):
            continue
        member = getattr(api, name, None)
        if not callable(member):
            continue
        if getattr(member, "_serializable", True) is False:
            continue
        names.append(name)
    return sorted(names)


def _content_type(path: Path) -> str:
    suffix = path.suffix.lower()
    if suffix == ".js":
        return "text/javascript"
    if suffix == ".css":
        return "text/css"
    if suffix == ".svg":
        return "image/svg+xml"
    if suffix == ".png":
        return "image/png"
    if suffix == ".woff2":
        return "font/woff2"
    return "application/octet-stream"


def _chrome_binary() -> str:
    for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser"):
        found = shutil.which(name)
        if found is not None:
            return found
    raise SystemExit("No Chrome/Chromium found on PATH; install one to render screenshots.")


def main() -> None:
    """Serves the bundle, drives Chrome headless, writes the screenshot."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--width", type=int, default=1280)
    parser.add_argument("--height", type=int, default=668)
    parser.add_argument(
        "--no-titlebar",
        dest="titlebar",
        action="store_false",
        help="render the client area only (the app never draws the OS title bar)",
    )
    parser.add_argument("--out", type=Path, default=Path("/tmp/pharma-track-screen.png"))
    parser.add_argument("--settle-ms", type=int, default=1500)
    parser.add_argument(
        "--fixture",
        choices=["demo", "reference"],
        default="demo",
        help="'reference' renders the reference screenshot's own invoice values",
    )
    parser.add_argument(
        "--seed-item",
        default="",
        help="item code the harness adds through add_item before the shot (default: none)",
    )
    args = parser.parse_args()

    if not (DIST / "index.html").exists():
        raise SystemExit("dist/index.html is missing: run `npm --prefix frontend run build` first.")

    window = StandInWindow()
    hub = SubscriptionHub(ready_timeout=10.0, max_pending=1024)
    if args.fixture == "reference":
        from reference_fixture import ReferenceSession  # noqa: PLC0415

        api = PharmacyApi(hub, session=ReferenceSession(Catalog()))
    else:
        api = PharmacyApi(hub)
    api.attach_window(window)

    if args.seed_item:
        # The reference shows an invoice with one line on it. The harness puts
        # that line there through the real procedure, the same way a barcode
        # scan does, so the screenshot shows a screen in use rather than an
        # empty one. The app itself always opens on an empty invoice.
        api.add_item({"code": args.seed_item, "quantity": 1})

    height = args.height + (TITLEBAR_HEIGHT if args.titlebar else 0)
    server = ThreadingHTTPServer(("127.0.0.1", 0), build_handler(api, window, args.titlebar))
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    print(f"serving dist/ on http://127.0.0.1:{port}/")

    args.out.parent.mkdir(parents=True, exist_ok=True)
    command = [
        _chrome_binary(),
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-extensions",
        f"--window-size={args.width},{height}",
        f"--virtual-time-budget={args.settle_ms}",
        f"--screenshot={args.out}",
        f"http://127.0.0.1:{port}/",
    ]
    try:
        completed = subprocess.run(command, capture_output=True, text=True, timeout=120)
        if completed.returncode != 0:
            print(completed.stdout, file=sys.stderr)
            print(completed.stderr, file=sys.stderr)
            raise SystemExit(f"chrome exited {completed.returncode}")
        time.sleep(0.2)
        print(f"wrote {args.out} ({args.out.stat().st_size} bytes)")
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
