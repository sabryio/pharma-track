"""Typed wire models for the sales-invoice screen.

Everything the page receives is declared here once, and the frontend contract
(frontend/src/rpc/contract.ts) mirrors these shapes key for key. No dicts of
unknown shape cross the bridge: the API validates input models on the way in
and dumps these models on the way out.
"""

from __future__ import annotations

from enum import Enum
from typing import Literal

from pydantic import BaseModel, Field

#: How a ticker segment is painted: plain black, red alert, green note.
Tone = Literal["plain", "alert", "ok"]
#: Grid cell alignment, in the screen's own right-to-left sense.
Align = Literal["start", "center", "end"]
#: What a grid cell holds, which decides how it is formatted and edited.
ColumnKind = Literal["text", "int", "money", "percent", "date"]


class InvoiceType(str, Enum):
    """Payment kind of the invoice, as the four radio buttons show it."""

    CASH = "cash"
    CREDIT = "credit"
    VISA = "visa"
    HOME_DELIVERY = "home_delivery"


class MenuModule(BaseModel):
    """One entry of the top module bar."""

    id: str
    label: str


class ToolbarAction(BaseModel):
    """One button of the left vertical toolbar."""

    id: str
    label: str
    #: Icon key the page resolves to its own drawing; no image paths on the wire.
    icon: str
    #: Key chord that fires this action, e.g. "F2" or "Ctrl+F1".
    shortcut: str
    #: Buttons sharing a group number sit together; a rule separates groups.
    group: int
    #: False for actions this pass does not implement yet.
    implemented: bool = True


class GridColumn(BaseModel):
    """One column of the item grid, in right-to-left display order."""

    key: str
    label: str
    width: int = Field(gt=0)
    align: Align
    kind: ColumnKind
    editable: bool = False
    #: Decimal places a money or percent cell shows.
    decimals: int = Field(default=2, ge=0, le=4)
    #: How the cell is painted: plain ink, a price, or an alert.
    tone: Literal["plain", "price", "alert"] = "plain"


class InvoiceTypeOption(BaseModel):
    """One radio button of the invoice-type row."""

    value: InvoiceType
    label: str


class TickerSegment(BaseModel):
    """One run of text in the bottom warning ticker."""

    text: str
    tone: Tone


class AddressRow(BaseModel):
    """One saved delivery address of the customer."""

    address: str
    receiver: str
    phone: str


class SessionInfo(BaseModel):
    """The identifiers and fixed strings of the running session."""

    user_code: str
    user_name: str
    cashier: str
    terminal: str
    branch_note: str
    clock: str
    b2b_line: str
    session_note: str
    hotline: str
    offers_line: str


class ScreenConfig(BaseModel):
    """Everything static about the screen, read once when it opens."""

    title: str
    window_title: str
    modules: list[MenuModule]
    toolbar: list[ToolbarAction]
    columns: list[GridColumn]
    invoice_types: list[InvoiceTypeOption]
    warehouse: str
    pharmacy: str
    pharmacy_stock: float
    customer_code: str
    customer_name: str
    customer_balance: float
    delegate: str
    price_list: str
    price_lists: list[str]
    addresses: list[AddressRow]
    ticker: list[TickerSegment]
    session: SessionInfo
    stock_line: str


class Batch(BaseModel):
    """One stock batch of an item: what the cashier picks the expiry from."""

    batch_no: str
    expiry: str
    quantity: int
    price: float

    @property
    def label(self) -> str:
        """How the grid shows the batch: `<batch>.<expiry>`."""
        return f"{self.batch_no}.{self.expiry}"


class ItemHit(BaseModel):
    """A catalogue item as the search box and the grid need it."""

    code: str
    barcode: str
    name: str
    arabic_name: str
    unit: str
    company: str
    place: str
    price: float
    cost: float
    tax_rate: float
    stock: int
    order_limit: float
    tier_price_a: float
    tier_price_b: float
    tier_price_c: float
    batches: list[Batch]

    @property
    def expiry(self) -> str:
        """The nearest expiry of this item, as the grid shows it."""
        return min(self.batches, key=lambda batch: batch.expiry).label


class SearchResult(BaseModel):
    """Answer to a product search: the hits plus what the search matched on."""

    query: str
    matched_on: Literal["none", "code", "barcode", "name"]
    items: list[ItemHit]


class SaleLine(BaseModel):
    """One line of the invoice, flattened for the grid."""

    line_no: int
    code: str
    name: str
    unit: str
    batch_expiry: str
    quantity: float
    price: float
    stock: int
    order_limit: float
    value_a: float
    value_b: float
    value_c: float
    discount_a: float
    discount_b: float
    discount_c: float
    discount_percent: float
    profit_margin: float
    cost: float
    tax_rate: float
    tax_date: str
    place: str
    company: str
    notes: str
    line_total: float


class SaleTotals(BaseModel):
    """The invoice totals strip under the header."""

    count: int
    gross: float
    discount_percent: float
    discount_amount: float
    net: float
    tax: float
    payable: float


class SaleState(BaseModel):
    """The whole invoice: header, lines, totals."""

    invoice_no: str
    customer_code: str
    customer_name: str
    customer_balance: float
    delegate: str
    invoice_type: InvoiceType
    date: str
    notes: str
    tax: float
    lines: list[SaleLine]
    totals: SaleTotals
    stock_line: str
    message: str


class AddItemResult(BaseModel):
    """Answer to adding a line: the new invoice plus what happened."""

    sale: SaleState
    message: str


class CompletedSale(BaseModel):
    """What completing a sale leaves behind."""

    invoice_no: str
    total: float
    line_count: int
    saved_at: str
    next_invoice_no: str


class ActionResult(BaseModel):
    """Answer to a toolbar action fired from the page."""

    action_id: str
    implemented: bool
    message: str
