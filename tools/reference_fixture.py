"""A fixture invoice carrying the reference screenshot's own values.

The screenshot harness can render the screen with this invoice instead of the
demo one, so tools/compare.py measures geometry and typography rather than the
difference between two sets of digits.

It is a fixture, not a default: the app always opens on an empty invoice, and
nothing in pharma_track imports this module. Mutations still run on the real
session, but the fixture's snapshot is what the page shows.
"""

from __future__ import annotations

from pharma_track.catalog import Catalog
from pharma_track.models import InvoiceType, SaleLine, SaleState, SaleTotals
from pharma_track.sale import SaleSession
from pharma_track.screen import STOCK_LINE

#: The row the reference shows, column by column.
_REFERENCE_LINE = SaleLine(
    line_no=1,
    code="63987",
    name="ASPIRIN PROTECT 100 MG 30 T",
    unit="علبة",
    batch_expiry="1.08/2028",
    quantity=1,
    price=62.02,
    stock=25,
    order_limit=2.0,
    value_a=0.0,
    value_b=62.02,
    value_c=62.02,
    discount_a=0.0,
    discount_b=0.0,
    discount_c=0.0,
    discount_percent=0.0,
    profit_margin=24.271,
    cost=59.068,
    tax_rate=0.0,
    tax_date="4.76",
    place="",
    company="يان",
    notes="",
    line_total=62.02,
)

_REFERENCE_TOTALS = SaleTotals(
    count=1,
    gross=62.02,
    discount_percent=0.0,
    discount_amount=0.0,
    net=62.02,
    tax=0.0,
    payable=62.02,
)


class ReferenceSession(SaleSession):
    """A session that always reports the reference screenshot's invoice."""

    def __init__(self, catalog: Catalog) -> None:
        super().__init__(catalog)

    def state(self) -> SaleState:
        """The reference invoice, whatever the session itself has been doing."""
        return SaleState(
            invoice_no=str(self.invoice_no),
            customer_code=self.customer_code,
            customer_name=self.customer_name,
            customer_balance=self.customer_balance,
            delegate=self.delegate,
            invoice_type=InvoiceType.HOME_DELIVERY,
            date="12/12/2026",
            notes="",
            tax=0.0,
            lines=[_REFERENCE_LINE],
            totals=_REFERENCE_TOTALS,
            stock_line=STOCK_LINE,
            message="",
        )
