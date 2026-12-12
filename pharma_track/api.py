"""The procedures the sales-invoice screen calls over the bridge.

One class, one procedure per verb the page needs: read the screen, read the
invoice, search the catalogue, add and remove a line, edit a cell, switch the
payment kind, save. Streaming and state pushes live in
:mod:`pharma_track.events`; this module only decides what to do and what to
answer.
"""

from __future__ import annotations

import logging

from orpc_bridge import Bridge, Descriptor, StateChannel, SubscriptionHub

from .catalog import Catalog
from .events import SessionClock, SaleBroadcaster, now_clock
from .models import (
    ActionResult,
    AddItemResult,
    CompletedSale,
    InvoiceType,
    SearchResult,
    SaleState,
)
from .requests import (
    AddItemRequest,
    InvokeActionRequest,
    RemoveLineRequest,
    SearchItemsRequest,
    SetInvoiceTypeRequest,
    SetLineRequest,
    SetNotesRequest,
    validate,
)
from .sale import SaleSession
from .screen import screen_config

logger = logging.getLogger(__name__)


class PharmacyApi(Bridge):
    """The backend of the sales-invoice screen."""

    def __init__(
        self,
        hub: SubscriptionHub | None = None,
        catalog: Catalog | None = None,
        session: SaleSession | None = None,
    ) -> None:
        """Wires the screen's backend.

        ``session`` exists for the screenshot harness, which can render the
        screen against a fixture invoice; the app always passes nothing and
        gets a fresh session on the real catalogue.
        """
        super().__init__(hub)
        self._catalog = catalog if catalog is not None else Catalog()
        self._sale = session if session is not None else SaleSession(self._catalog)
        self._sale_broadcaster = SaleBroadcaster(self.hub, self._sale.state)
        self._clock = SessionClock(self.hub, now_clock)

    def attach_window(self, window: StateChannel) -> None:
        """Attaches the window and starts the status-bar clock."""
        super().attach_window(window)
        self._clock.start()

    # ── read ──────────────────────────────────────────────────────────────────

    def screen_config(self) -> dict[str, object]:
        """Every static thing about the screen: labels, columns, shortcuts."""
        return screen_config().model_dump()

    def sale_state(self) -> dict[str, object]:
        """The invoice as it stands."""
        return self._sale.state().model_dump()

    def search_items(self, payload: dict[str, object] | None = None) -> dict[str, object]:
        """Search the catalogue by name, item code or barcode."""
        request = validate(SearchItemsRequest, payload)
        items, matched_on = self._catalog.search(request.query)
        result = SearchResult(
            query=request.query,
            matched_on=matched_on,
            items=items,
        )
        return result.model_dump()

    # ── write ─────────────────────────────────────────────────────────────────

    def add_item(self, payload: dict[str, object] | None = None) -> dict[str, object]:
        """Add a line by item code or barcode and return the new invoice."""
        request = validate(AddItemRequest, payload)
        message = self._sale.add_item(request.code, request.quantity)
        self._sale_broadcaster.broadcast()
        return AddItemResult(sale=self._sale.state(), message=message).model_dump()

    def remove_line(self, payload: dict[str, object] | None = None) -> dict[str, object]:
        """Remove one line."""
        request = validate(RemoveLineRequest, payload)
        self._sale.remove_line(request.line_no)
        self._sale_broadcaster.broadcast()
        return self._sale.state().model_dump()

    def set_line(self, payload: dict[str, object] | None = None) -> dict[str, object]:
        """Set one editable cell of one line."""
        request = validate(SetLineRequest, payload)
        self._sale.set_line_field(request.line_no, request.field, request.value)
        self._sale_broadcaster.broadcast()
        return self._sale.state().model_dump()

    def set_invoice_type(self, payload: dict[str, object] | None = None) -> dict[str, object]:
        """Switch the invoice's payment kind."""
        request = validate(SetInvoiceTypeRequest, payload)
        self._sale.set_invoice_type(request.invoice_type)
        self._sale_broadcaster.broadcast()
        return self._sale.state().model_dump()

    def set_notes(self, payload: dict[str, object] | None = None) -> dict[str, object]:
        """Set the invoice note."""
        request = validate(SetNotesRequest, payload)
        self._sale.set_notes(request.notes)
        self._sale_broadcaster.broadcast()
        return self._sale.state().model_dump()

    def new_invoice(self) -> dict[str, object]:
        """Start a new invoice."""
        self._sale.new_invoice()
        self._sale_broadcaster.broadcast()
        return self._sale.state().model_dump()

    def complete_sale(self) -> dict[str, object]:
        """Save the invoice and start the next one."""
        completed: CompletedSale = self._sale.complete()
        self._sale_broadcaster.broadcast()
        return completed.model_dump()

    def invoke_action(self, payload: dict[str, object] | None = None) -> dict[str, object]:
        """Fire a toolbar action by id, so an F-key and a click share one path."""
        request = validate(InvokeActionRequest, payload)
        action = next(
            (item for item in screen_config().toolbar if item.id == request.action_id),
            None,
        )
        if action is None:
            return ActionResult(
                action_id=request.action_id,
                implemented=False,
                message="هذا الأمر غير معروف",
            ).model_dump()
        if not action.implemented:
            return ActionResult(
                action_id=action.id,
                implemented=False,
                message=f"{action.label}: لم يتم تنفيذها في هذه الشاشة بعد",
            ).model_dump()
        if action.id == "new_invoice":
            self._sale.new_invoice()
            self._sale_broadcaster.broadcast()
        elif action.id == "save_invoice":
            self._sale.complete()
            self._sale_broadcaster.broadcast()
        return ActionResult(
            action_id=action.id,
            implemented=True,
            message=self._sale.state().message,
        ).model_dump()

    # ── stream ────────────────────────────────────────────────────────────────

    def watch_sale(self) -> Descriptor:
        """Stream the invoice on every change.

        Returns the bridge's subscription descriptor, which the link turns into
        an ``AsyncIterator<SaleState>``.
        """
        return self._sale_broadcaster.subscribe()

    # ── helpers used by tests and the fidelity harness ────────────────────────

    def current_state(self) -> SaleState:
        """The invoice snapshot, for Python-side callers."""
        return self._sale.state()

    def set_invoice_type_value(self, invoice_type: InvoiceType) -> SaleState:
        """Switch the payment kind without going through the wire."""
        self._sale.set_invoice_type(invoice_type)
        return self._sale.state()
