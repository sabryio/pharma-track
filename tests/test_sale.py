"""The open invoice: lines, discounts, totals, completion."""

from __future__ import annotations

import pytest

from pharma_track.catalog import Catalog
from pharma_track.models import InvoiceType
from pharma_track.sale import SaleSession


def _session() -> SaleSession:
    return SaleSession(Catalog())


def test_add_by_barcode_takes_the_price_and_nearest_batch() -> None:
    sale = _session()
    sale.add_item("6221047001234", 1)
    state = sale.state()

    assert len(state.lines) == 1
    line = state.lines[0]
    assert line.code == "63987"
    assert line.price == pytest.approx(62.02)
    assert line.batch_expiry == "1.08/2028"
    assert line.line_total == pytest.approx(62.02)
    assert state.totals.count == 1
    assert state.totals.payable == pytest.approx(62.02)


def test_adding_the_same_item_twice_merges_the_quantity() -> None:
    sale = _session()
    sale.add_item("63987", 1)
    sale.add_item("63987", 2)

    state = sale.state()
    assert len(state.lines) == 1
    assert state.lines[0].quantity == pytest.approx(3)
    assert state.totals.gross == pytest.approx(186.06)


def test_unknown_item_is_reported_and_changes_nothing() -> None:
    sale = _session()
    message = sale.add_item("000000", 1)

    assert "غير موجود" in message
    assert sale.state().lines == []


def test_removing_a_line_renumbers_the_rest() -> None:
    sale = _session()
    sale.add_item("63987", 1)
    sale.add_item("64120", 1)
    sale.remove_line(1)

    state = sale.state()
    assert [line.line_no for line in state.lines] == [1]
    assert state.lines[0].code == "64120"


def test_quantity_cannot_exceed_the_shelf_stock() -> None:
    sale = _session()
    sale.add_item("63987", 1)
    message = sale.set_line_field(1, "quantity", "999")

    assert "الرصيد المتاح" in message
    assert sale.state().lines[0].quantity == pytest.approx(1)


def test_discount_percent_reduces_the_line_and_the_invoice() -> None:
    sale = _session()
    sale.add_item("63987", 2)
    sale.set_line_field(1, "discount_percent", "10")

    totals = sale.state().totals
    assert totals.gross == pytest.approx(124.04)
    assert totals.discount_amount == pytest.approx(12.4)
    assert totals.net == pytest.approx(111.64)


def test_unknown_field_is_refused() -> None:
    sale = _session()
    sale.add_item("63987", 1)
    message = sale.set_line_field(1, "cost", "1")

    assert "غير قابلة للتعديل" in message


def test_completing_a_sale_returns_the_invoice_and_starts_the_next() -> None:
    sale = _session()
    sale.add_item("63987", 1)
    completed = sale.complete()

    assert completed.invoice_no == "117001"
    assert completed.total == pytest.approx(62.02)
    assert completed.line_count == 1
    assert sale.state().invoice_no == "117002"
    assert sale.state().lines == []


def test_invoice_type_can_be_switched() -> None:
    sale = _session()
    assert sale.state().invoice_type is InvoiceType.HOME_DELIVERY

    sale.set_invoice_type(InvoiceType.CASH)
    assert sale.state().invoice_type is InvoiceType.CASH
