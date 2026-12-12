"""pharma-track — pharmacy sales screens.

One window, one screen per pass. This entry point wires the oRPC bridge to
pywebview exactly the way the bridge is documented to be used: the bridge is
the js_api object, the window is attached after creation so the subscription
hub can push frames and state into it.
"""

import os
import sys

# Fix Unicode output on Windows: the console encoding cannot carry the Arabic
# labels this app prints while it starts.
for _stream in (sys.stdout, sys.stderr):
    _reconfigure = getattr(_stream, "reconfigure", None)
    if _reconfigure is not None:
        _reconfigure(encoding="utf-8", errors="replace")

from pathlib import Path

import webview

from orpc_bridge import SubscriptionHub
from pharma_track.api import PharmacyApi
from pharma_track.screen import WINDOW_HEIGHT, WINDOW_TITLE, WINDOW_WIDTH

DIST_INDEX = Path(__file__).parent / "dist" / "index.html"


def main() -> None:
    """Create the window and run the app."""
    if not DIST_INDEX.exists():
        raise SystemExit(
            "Frontend build missing. Build it first:\n"
            "  npm --prefix frontend install\n"
            "  npm --prefix frontend run build"
        )

    # Package defaults written out, as the bridge documents them: a 10 s
    # readiness window and 1024 queued frames per subscription.
    hub = SubscriptionHub(ready_timeout=10.0, max_pending=1024)
    api = PharmacyApi(hub)

    window = webview.create_window(
        WINDOW_TITLE,
        url=str(DIST_INDEX),
        js_api=api,
        width=WINDOW_WIDTH,
        height=WINDOW_HEIGHT,
        min_size=(WINDOW_WIDTH, WINDOW_HEIGHT),
        resizable=True,
        frameless=False,
        text_select=False,
    )
    if window is None:
        raise SystemExit("Failed to create window")

    api.attach_window(window)

    debug = os.environ.get("APP_DEBUG", "").strip().lower() in {"1", "true", "yes", "on"}
    webview.start(debug=debug)


if __name__ == "__main__":
    main()
