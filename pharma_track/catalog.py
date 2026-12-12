"""The pharmacy catalogue: items, batches, prices.

A real deployment reads this from the pharmacy database. The screen only ever
sees :class:`pharma_track.models.ItemHit`, so swapping this repository for a
SQL one does not touch the screen, the API or the page.
"""

from __future__ import annotations

from typing import Literal

from .models import Batch, ItemHit

#: What a search query matched on.
MatchKind = Literal["none", "code", "barcode", "name"]

#: price tier a / b / c are the three customer price lists the grid shows.
#: Costs carry three decimals because that is how the supplier invoices them.
_ITEMS: tuple[ItemHit, ...] = (
    ItemHit(
        code="63987",
        barcode="6221047001234",
        name="ASPIRIN PROTECT 100 MG 30 T",
        arabic_name="أسبرين بروتكت 100 مجم 30 قرص",
        unit="علبة",
        company="يان",
        place="A-12",
        price=62.02,
        cost=59.068,
        tax_rate=0.0,
        stock=25,
        order_limit=2.0,
        tier_price_a=62.02,
        tier_price_b=63.90,
        tier_price_c=65.10,
        batches=[Batch(batch_no="1", expiry="08/2028", quantity=25, price=62.02)],
    ),
    ItemHit(
        code="64120",
        barcode="6221047002484",
        name="PANADOL EXTRA 24 T",
        arabic_name="بنادول إكسترا 24 قرص",
        unit="علبة",
        company="جلاكسو",
        place="A-14",
        price=48.50,
        cost=45.750,
        tax_rate=0.0,
        stock=41,
        order_limit=5.0,
        tier_price_a=48.50,
        tier_price_b=49.90,
        tier_price_c=51.20,
        batches=[
            Batch(batch_no="2", expiry="03/2028", quantity=24, price=48.50),
            Batch(batch_no="1", expiry="09/2027", quantity=17, price=48.50),
        ],
    ),
    ItemHit(
        code="51233",
        barcode="6221047003152",
        name="CONGESTAL 20 T",
        arabic_name="كونجستال 20 قرص",
        unit="علبة",
        company="أمون",
        place="A-15",
        price=34.75,
        cost=32.400,
        tax_rate=0.0,
        stock=12,
        order_limit=4.0,
        tier_price_a=34.75,
        tier_price_b=35.90,
        tier_price_c=36.80,
        batches=[Batch(batch_no="3", expiry="11/2027", quantity=12, price=34.75)],
    ),
    ItemHit(
        code="70614",
        barcode="6221047004319",
        name="AUGMENTIN 1 GM 14 T",
        arabic_name="أوجمنتين 1 جم 14 قرص",
        unit="علبة",
        company="جلاكسو",
        place="B-03",
        price=189.00,
        cost=178.500,
        tax_rate=0.0,
        stock=8,
        order_limit=2.0,
        tier_price_a=189.00,
        tier_price_b=194.00,
        tier_price_c=198.50,
        batches=[Batch(batch_no="1", expiry="05/2028", quantity=8, price=189.00)],
    ),
    ItemHit(
        code="48871",
        barcode="6221047005422",
        name="VOLTAREN 50 MG 20 T",
        arabic_name="فولتارين 50 مجم 20 قرص",
        unit="علبة",
        company="نوفارتس",
        place="B-07",
        price=57.25,
        cost=53.900,
        tax_rate=0.0,
        stock=33,
        order_limit=6.0,
        tier_price_a=57.25,
        tier_price_b=58.90,
        tier_price_c=60.40,
        batches=[
            Batch(batch_no="4", expiry="02/2029", quantity=20, price=57.25),
            Batch(batch_no="2", expiry="12/2027", quantity=13, price=57.25),
        ],
    ),
    ItemHit(
        code="62409",
        barcode="6221047006559",
        name="CONCOR 5 MG 30 T",
        arabic_name="كونكور 5 مجم 30 قرص",
        unit="علبة",
        company="ميرك",
        place="C-02",
        price=96.40,
        cost=91.200,
        tax_rate=0.0,
        stock=19,
        order_limit=3.0,
        tier_price_a=96.40,
        tier_price_b=99.10,
        tier_price_c=101.30,
        batches=[Batch(batch_no="1", expiry="07/2028", quantity=19, price=96.40)],
    ),
    ItemHit(
        code="77320",
        barcode="6221047007662",
        name="GLUCOPHAGE 1000 MG 30 T",
        arabic_name="جلوكوفاج 1000 مجم 30 قرص",
        unit="علبة",
        company="ميرك",
        place="C-04",
        price=78.00,
        cost=73.450,
        tax_rate=0.0,
        stock=27,
        order_limit=4.0,
        tier_price_a=78.00,
        tier_price_b=80.20,
        tier_price_c=82.10,
        batches=[Batch(batch_no="2", expiry="10/2028", quantity=27, price=78.00)],
    ),
    ItemHit(
        code="39905",
        barcode="6221047008775",
        name="VENTOLIN INHALER 100 MCG",
        arabic_name="فنتولين بخاخة 100 ميكروجرام",
        unit="علبة",
        company="جلاكسو",
        place="D-01",
        price=112.60,
        cost=106.800,
        tax_rate=0.0,
        stock=6,
        order_limit=2.0,
        tier_price_a=112.60,
        tier_price_b=115.40,
        tier_price_c=117.90,
        batches=[Batch(batch_no="1", expiry="04/2029", quantity=6, price=112.60)],
    ),
    ItemHit(
        code="28514",
        barcode="6221047009886",
        name="BETADINE 10% 120 ML",
        arabic_name="بيتادين 10% 120 مل",
        unit="زجاجة",
        company="مونديال",
        place="D-08",
        price=88.30,
        cost=83.100,
        tax_rate=0.0,
        stock=14,
        order_limit=3.0,
        tier_price_a=88.30,
        tier_price_b=90.60,
        tier_price_c=92.40,
        batches=[Batch(batch_no="3", expiry="06/2028", quantity=14, price=88.30)],
    ),
    ItemHit(
        code="81647",
        barcode="6221047010997",
        name="ZINCOVIT 30 T",
        arabic_name="زنكوفيت 30 قرص",
        unit="علبة",
        company="أمون",
        place="E-02",
        price=41.20,
        cost=38.600,
        tax_rate=0.0,
        stock=52,
        order_limit=10.0,
        tier_price_a=41.20,
        tier_price_b=42.30,
        tier_price_c=43.50,
        batches=[Batch(batch_no="1", expiry="01/2029", quantity=52, price=41.20)],
    ),
    ItemHit(
        code="15073",
        barcode="6221047011222",
        name="NORMAL SALINE 0.9% 500 ML",
        arabic_name="محلول ملح 0.9% 500 مل",
        unit="كيس",
        company="النصر",
        place="F-01",
        price=19.75,
        cost=17.900,
        tax_rate=0.0,
        stock=120,
        order_limit=20.0,
        tier_price_a=19.75,
        tier_price_b=20.40,
        tier_price_c=21.00,
        batches=[Batch(batch_no="5", expiry="12/2028", quantity=120, price=19.75)],
    ),
    ItemHit(
        code="93012",
        barcode="6221047012333",
        name="FUCICORT CREAM 15 G",
        arabic_name="فوسيكورت كريم 15 جم",
        unit="أنبوبة",
        company="ليو",
        place="F-06",
        price=67.90,
        cost=63.200,
        tax_rate=0.0,
        stock=9,
        order_limit=2.0,
        tier_price_a=67.90,
        tier_price_b=69.80,
        tier_price_c=71.40,
        batches=[Batch(batch_no="2", expiry="08/2027", quantity=9, price=67.90)],
    ),
)


class Catalog:
    """Read access to the items and their batches."""

    def __init__(self, items: tuple[ItemHit, ...] = _ITEMS) -> None:
        self._items: tuple[ItemHit, ...] = items
        self._by_code: dict[str, ItemHit] = {item.code: item for item in items}
        self._by_barcode: dict[str, ItemHit] = {item.barcode: item for item in items}

    def all(self) -> tuple[ItemHit, ...]:
        """Every item in the catalogue."""
        return self._items

    def by_code(self, code: str) -> ItemHit | None:
        """The item with this code, or None."""
        return self._by_code.get(code.strip())

    def by_barcode(self, barcode: str) -> ItemHit | None:
        """The item with this barcode, or None."""
        return self._by_barcode.get(barcode.strip())

    def search(self, query: str, limit: int = 12) -> tuple[list[ItemHit], MatchKind]:
        """Search by barcode, code, or name.

        Returns the hits and what the query matched on, so the page can tell a
        barcode scan (add immediately) from a name search (show the hits).
        """
        text = query.strip()
        if not text:
            return [], "none"
        barcode_hit = self.by_barcode(text)
        if barcode_hit is not None:
            return [barcode_hit], "barcode"
        code_hit = self.by_code(text)
        if code_hit is not None:
            return [code_hit], "code"
        lowered = text.casefold()
        hits = [
            item
            for item in self._items
            if lowered in item.name.casefold() or lowered in item.arabic_name.casefold()
        ]
        return hits[:limit], "name"
