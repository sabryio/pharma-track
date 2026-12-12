"""The open invoice: lines, discounts, totals, completion.

The session is the only mutable state of the screen. Everything the page sees
is a :class:`pharma_track.models.SaleState` snapshot built here, so the page
never computes money itself.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime

from .catalog import Catalog
from .models import (
    Batch,
    CompletedSale,
    InvoiceType,
    ItemHit,
    SaleLine,
    SaleState,
    SaleTotals,
)

#: Fields a cashier may edit in a grid cell, mapped to their wire names.
EDITABLE_FIELDS: frozenset[str] = frozenset(
    {"quantity", "price", "discount_percent", "notes", "discount_a", "discount_b", "discount_c"}
)


@dataclass
class _Line:
    """One invoice line as the session keeps it."""

    line_no: int
    item: ItemHit
    batch: Batch
    quantity: float = 1.0
    price: float = 0.0
    discount_percent: float = 0.0
    discount_a: float = 0.0
    discount_b: float = 0.0
    discount_c: float = 0.0
    notes: str = ""

    def discount_amount(self) -> float:
        """The line's discount: its percentage plus the three tier discounts."""
        gross = self.quantity * self.price
        return round(gross * self.discount_percent / 100 + self.discount_a + self.discount_b + self.discount_c, 2)

    def net(self) -> float:
        """The line total before tax."""
        return round(self.quantity * self.price - self.discount_amount(), 2)


@dataclass
class SaleSession:
    """The invoice being entered at the till."""

    catalog: Catalog
    invoice_no: int = 117001
    customer_code: str = "1"
    customer_name: str = "د صبرى"
    customer_balance: float = 0.0
    delegate: str = "د صبرى"
    invoice_type: InvoiceType = InvoiceType.HOME_DELIVERY
    notes: str = ""
    tax_rate: float = 0.0
    stock_line: str = "رصيد الصيدلية = 25.00"
    message: str = ""
    _lines: list[_Line] = field(default_factory=list)

    # ── lines ─────────────────────────────────────────────────────────────────

    def add_item(self, code: str, quantity: float = 1.0) -> str:
        """Adds a line for `code`, merging into the existing line if present.

        Returns a short status message for the screen's status line.
        """
        item = self.catalog.by_code(code) or self.catalog.by_barcode(code)
        if item is None:
            self.message = f"الصنف {code} غير موجود"
            return self.message
        if quantity <= 0:
            self.message = "الكمية يجب أن تكون أكبر من صفر"
            return self.message
        if item.stock <= 0:
            self.message = f"{item.name}: لا يوجد رصيد"
            return self.message
        for line in self._lines:
            if line.item.code == item.code:
                line.quantity = round(line.quantity + quantity, 2)
                self.message = f"تم تحديث {item.name}"
                return self.message
        batch = min(item.batches, key=lambda b: b.expiry)
        self._lines.append(
            _Line(
                line_no=len(self._lines) + 1,
                item=item,
                batch=batch,
                quantity=quantity,
                price=item.price,
            )
        )
        self.message = f"تم إضافة {item.name}"
        return self.message

    def remove_line(self, line_no: int) -> str:
        """Removes one line and renumbers the rest."""
        before = len(self._lines)
        self._lines = [line for line in self._lines if line.line_no != line_no]
        if len(self._lines) == before:
            self.message = f"لا يوجد سطر رقم {line_no}"
            return self.message
        for index, line in enumerate(self._lines, start=1):
            line.line_no = index
        self.message = "تم حذف الصنف"
        return self.message

    def set_line_field(self, line_no: int, name: str, value: str) -> str:
        """Sets one editable field of one line from a grid cell edit."""
        if name not in EDITABLE_FIELDS:
            self.message = f"الخانة {name} غير قابلة للتعديل"
            return self.message
        line = next((candidate for candidate in self._lines if candidate.line_no == line_no), None)
        if line is None:
            self.message = f"لا يوجد سطر رقم {line_no}"
            return self.message
        if name == "notes":
            line.notes = value
            self.message = "تم تحديث الملاحظات"
            return self.message
        try:
            number = float(value.replace(",", ".").strip() or "0")
        except ValueError:
            self.message = f"قيمة غير صحيحة: {value}"
            return self.message
        if number < 0:
            self.message = "لا يمكن إدخال قيمة سالبة"
            return self.message
        if name == "quantity":
            if number > line.item.stock:
                self.message = f"الرصيد المتاح {line.item.stock} فقط"
                return self.message
            line.quantity = round(number, 2)
        elif name == "price":
            line.price = round(number, 3)
        elif name == "discount_percent":
            line.discount_percent = round(min(number, 100.0), 2)
        elif name == "discount_a":
            line.discount_a = round(number, 2)
        elif name == "discount_b":
            line.discount_b = round(number, 2)
        elif name == "discount_c":
            line.discount_c = round(number, 2)
        self.message = "تم تحديث السطر"
        return self.message

    # ── header ────────────────────────────────────────────────────────────────

    def set_invoice_type(self, invoice_type: InvoiceType) -> str:
        """Switches the payment kind of the invoice."""
        self.invoice_type = invoice_type
        self.message = f"نوع الفاتورة: {invoice_type.value}"
        return self.message

    def set_notes(self, notes: str) -> str:
        """Sets the invoice note."""
        self.notes = notes
        self.message = "تم تحديث ملاحظات الفاتورة"
        return self.message

    # ── lifecycle ─────────────────────────────────────────────────────────────

    def new_invoice(self) -> str:
        """Clears the invoice and starts the next one."""
        self._lines.clear()
        self.notes = ""
        self.invoice_type = InvoiceType.HOME_DELIVERY
        self.tax_rate = 0.0
        self.invoice_no += 1
        self.message = f"فاتورة جديدة رقم {self.invoice_no}"
        return self.message

    def complete(self) -> CompletedSale:
        """Closes the invoice and advances the counter."""
        completed = CompletedSale(
            invoice_no=str(self.invoice_no),
            total=self.totals().payable,
            line_count=len(self._lines),
            saved_at=datetime.now().strftime("%d/%m/%Y %H:%M:%S"),
            next_invoice_no=str(self.invoice_no + 1),
        )
        self.new_invoice()
        self.message = f"تم حفظ الفاتورة {completed.invoice_no}"
        return completed

    # ── snapshots ─────────────────────────────────────────────────────────────

    def totals(self) -> SaleTotals:
        """The invoice totals as the strip under the header shows them."""
        gross = round(sum(line.quantity * line.price for line in self._lines), 2)
        discount = round(sum(line.discount_amount() for line in self._lines), 2)
        net = round(gross - discount, 2)
        tax = round(net * self.tax_rate / 100, 2)
        discount_percent = round(discount / gross * 100, 2) if gross else 0.0
        return SaleTotals(
            count=len(self._lines),
            gross=gross,
            discount_percent=discount_percent,
            discount_amount=discount,
            net=net,
            tax=tax,
            payable=round(net + tax, 2),
        )

    def state(self) -> SaleState:
        """The whole invoice as one snapshot for the page."""
        return SaleState(
            invoice_no=str(self.invoice_no),
            customer_code=self.customer_code,
            customer_name=self.customer_name,
            customer_balance=self.customer_balance,
            delegate=self.delegate,
            invoice_type=self.invoice_type,
            date=datetime.now().strftime("%d/%m/%Y"),
            notes=self.notes,
            tax=self.tax_rate,
            lines=[self._to_line(line) for line in self._lines],
            totals=self.totals(),
            stock_line=self.stock_line,
            message=self.message,
        )

    def _to_line(self, line: _Line) -> SaleLine:
        item = line.item
        margin = round((line.price - item.cost) / line.price * 100, 3) if line.price else 0.0
        return SaleLine(
            line_no=line.line_no,
            code=item.code,
            name=item.name,
            unit=item.unit,
            batch_expiry=line.batch.label,
            quantity=line.quantity,
            price=line.price,
            stock=item.stock,
            order_limit=item.order_limit,
            value_a=round(item.tier_price_a * line.quantity, 2),
            value_b=round(item.tier_price_b * line.quantity, 2),
            value_c=round(item.tier_price_c * line.quantity, 2),
            discount_a=line.discount_a,
            discount_b=line.discount_b,
            discount_c=line.discount_c,
            discount_percent=line.discount_percent,
            profit_margin=margin,
            cost=item.cost,
            tax_rate=item.tax_rate,
            tax_date=line.batch.expiry,
            place=item.place,
            company=item.company,
            notes=line.notes,
            line_total=line.net(),
        )
