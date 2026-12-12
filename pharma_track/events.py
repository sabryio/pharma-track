"""Outgoing events: the invoice stream and the session clock push.

This module is the only place that knows how the app's events map onto the
oRPC wire. The API calls these helpers; it never publishes frames itself.

    watch_sale   one frame per invoice change, over a subscription
    session_clock  a plain state write, no subscription (the status-bar clock)
"""

from __future__ import annotations

import logging
import threading
import uuid
from collections.abc import Callable
from datetime import datetime

from orpc_bridge import Descriptor, SubscriptionHub

from .models import SaleState

logger = logging.getLogger(__name__)

#: State key the page listens on for the status-bar clock.
SESSION_CLOCK_KEY = "session_clock"


class SaleBroadcaster:
    """Fans the current invoice out to every open ``watch_sale`` subscription.

    ``subscribe`` opens a topic and replays the current invoice as soon as the
    page confirmed readiness, so a reloaded screen shows the invoice it was
    looking at instead of an empty grid. Every mutation calls ``broadcast``.
    """

    def __init__(self, hub: SubscriptionHub, reader: Callable[[], SaleState]) -> None:
        self._hub = hub
        self._reader = reader
        self._lock = threading.Lock()
        self._topics: set[str] = set()

    def subscribe(self) -> Descriptor:
        """Opens a subscription topic and returns the link descriptor."""
        topic = str(uuid.uuid4())
        with self._lock:
            self._topics.add(topic)
        descriptor = self._hub.open(topic=topic)
        threading.Thread(target=self._replay, args=(topic,), daemon=True).start()
        return descriptor

    def broadcast(self) -> None:
        """Publishes the current invoice to every still-open subscription."""
        active = set(self._hub.topics())
        with self._lock:
            self._topics &= active
            topics = sorted(self._topics)
        if not topics:
            return
        try:
            snapshot = self._reader().model_dump()
        except Exception:
            logger.exception("Sale snapshot failed")
            return
        for topic in topics:
            self._hub.publish(topic, snapshot)

    def _replay(self, topic: str) -> None:
        """Publishes the current invoice once the page is listening."""
        if not self._hub.wait_ready(topic):
            return
        try:
            snapshot = self._reader().model_dump()
        except Exception as exc:
            logger.exception("Sale replay failed for topic %s", topic)
            self._hub.fail(topic, str(exc) or type(exc).__name__)
            return
        self._hub.publish(topic, snapshot)


class SessionClock:
    """Pushes the session clock to ``window.state.session_clock`` every second.

    A plain state write, no subscription: the status bar only needs the newest
    value, and a value that repeats is dropped by pywebview by design.
    """

    def __init__(self, hub: SubscriptionHub, clock_reader: Callable[[], str]) -> None:
        self._hub = hub
        self._clock_reader = clock_reader
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None

    def start(self) -> None:
        """Starts the clock thread. Idempotent: a second call restarts it."""
        self.stop()
        self._stop.clear()
        self._thread = threading.Thread(target=self._loop, name="pharma-clock", daemon=True)
        self._thread.start()

    def stop(self) -> None:
        """Stops the clock thread."""
        self._stop.set()
        thread, self._thread = self._thread, None
        if thread is not None and thread.is_alive():
            thread.join(timeout=2.0)

    def _loop(self) -> None:
        while not self._stop.wait(1.0):
            try:
                self._hub.push(SESSION_CLOCK_KEY, self._clock_reader())
            except Exception:
                logger.exception("Clock push failed")
                return


def now_clock() -> str:
    """The session clock as the status bar shows it."""
    return datetime.now().strftime("%d/%m/%Y %I:%M:%S %p")
