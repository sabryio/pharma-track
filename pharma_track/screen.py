"""The static definition of the sales-invoice screen.

Labels, widths and fixed strings live here rather than in the page: the screen
is a business form whose wording is the pharmacy's, not the frontend's.
"""

from __future__ import annotations

from .models import (
    AddressRow,
    GridColumn,
    InvoiceType,
    InvoiceTypeOption,
    MenuModule,
    ScreenConfig,
    SessionInfo,
    TickerSegment,
    ToolbarAction,
)

#: Outer window size of the reference screen; the window opens maximized.
WINDOW_WIDTH = 1280
WINDOW_HEIGHT = 688
#: Window caption, exactly as the incumbent titles the screen.
WINDOW_TITLE = "فاتورة بيع توصيل منزلى - [EPlus 13.0.92]"

SCREEN_TITLE = "فاتورة البيع"

#: The ten modules of the top bar, right to left.
MODULES: tuple[MenuModule, ...] = (
    MenuModule(id="general", label="بيانات عامة"),
    MenuModule(id="stores", label="مخازن"),
    MenuModule(id="purchases", label="مشتريات"),
    MenuModule(id="suppliers", label="موردين"),
    MenuModule(id="customers", label="عملاء"),
    MenuModule(id="accounts", label="حسابات"),
    MenuModule(id="b2b", label="B2B"),
    MenuModule(id="staff", label="شئون عاملين"),
    MenuModule(id="reports", label="تقارير"),
    MenuModule(id="help", label="مساعدة"),
)

#: The left toolbar, top to bottom, with the key that fires each action.
TOOLBAR: tuple[ToolbarAction, ...] = (
    ToolbarAction(id="new_invoice", label="جديد", icon="new", shortcut="F1", group=1),
    ToolbarAction(id="save_invoice", label="حفظ", icon="save", shortcut="F2", group=1),
    ToolbarAction(id="print_invoice", label="طباعة", icon="print", shortcut="F3", group=1, implemented=False),
    ToolbarAction(id="options", label="خيارات", icon="options", shortcut="F4", group=1, implemented=False),
    ToolbarAction(id="add_item", label="أضافة صنف", icon="add_item", shortcut="F5", group=2),
    ToolbarAction(id="delete_item", label="حذف صنف", icon="delete_item", shortcut="F6", group=2),
    ToolbarAction(id="zoom_in", label="تكبير الأصناف", icon="zoom_in", shortcut="F7", group=3, implemented=False),
    ToolbarAction(id="zoom_out", label="تصغير الأصناف", icon="zoom_out", shortcut="F8", group=3, implemented=False),
    ToolbarAction(id="new_clinic", label="أضافة عيادة جديدة", icon="clinic", shortcut="F9", group=3, implemented=False),
    ToolbarAction(id="new_customer", label="أضافة عميل جديد", icon="customer", shortcut="F10", group=3, implemented=False),
    ToolbarAction(id="held_invoices", label="فواتير معلقة", icon="held", shortcut="F11", group=3, implemented=False),
    ToolbarAction(id="calculator", label="Calculator", icon="calculator", shortcut="F12", group=3),
    ToolbarAction(id="sales_report", label="تقرير مبيعات", icon="report", shortcut="Ctrl+F1", group=3, implemented=False),
    ToolbarAction(id="sales_returns", label="أسترجاع فواتير بيع", icon="returns", shortcut="Ctrl+F2", group=3, implemented=False),
)

#: Grid columns, right to left, with the widths measured off the reference.
COLUMNS: tuple[GridColumn, ...] = (
    GridColumn(key="code", label="م.الصنف", width=87, align="end", kind="text"),
    GridColumn(key="name", label="أسم الصنف", width=128, align="start", kind="text"),
    GridColumn(key="unit", label="الوحدة", width=46, align="center", kind="text"),
    GridColumn(key="batch_expiry", label="ن.الصلاحية", width=59, align="center", kind="text"),
    GridColumn(key="quantity", label="الكمية", width=33, align="end", kind="int", editable=True),
    GridColumn(key="price", label="س.البيع", width=38, align="end", kind="money", editable=True, tone="price"),
    GridColumn(key="stock", label="الرصيد", width=40, align="end", kind="int"),
    GridColumn(key="order_limit", label="حد الطلب", width=40, align="end", kind="int"),
    GridColumn(key="value_c", label="قيمة ج", width=47, align="end", kind="money", tone="price"),
    GridColumn(key="value_b", label="قيمة ب", width=47, align="end", kind="money", tone="price"),
    GridColumn(key="value_a", label="قيمة أ", width=38, align="end", kind="money", tone="price"),
    GridColumn(key="discount_c", label="خصم ج", width=36, align="end", kind="money", editable=True, tone="price"),
    GridColumn(key="discount_b", label="خصم ب", width=44, align="end", kind="money", editable=True, tone="price"),
    GridColumn(key="discount_a", label="خصم أ", width=45, align="end", kind="money", editable=True, tone="price"),
    GridColumn(key="discount_percent", label="خصم %", width=45, align="end", kind="percent", editable=True, tone="alert"),
    GridColumn(key="profit_margin", label="م.الربح", width=38, align="end", kind="percent", decimals=3),
    GridColumn(key="cost", label="التكلفة", width=64, align="end", kind="money", decimals=3),
    GridColumn(key="tax_rate", label="ضريبة", width=64, align="end", kind="percent"),
    GridColumn(key="tax_date", label="تاريخ ف", width=64, align="center", kind="text"),
    GridColumn(key="place", label="مكان الصنف", width=56, align="start", kind="text"),
    GridColumn(key="company", label="الشركة", width=56, align="start", kind="text"),
    GridColumn(key="notes", label="ملاحظات", width=70, align="start", kind="text", editable=True),
)

INVOICE_TYPES: tuple[InvoiceTypeOption, ...] = (
    InvoiceTypeOption(value=InvoiceType.CASH, label="كاش"),
    InvoiceTypeOption(value=InvoiceType.CREDIT, label="آجل"),
    InvoiceTypeOption(value=InvoiceType.VISA, label="فيزا"),
    InvoiceTypeOption(value=InvoiceType.HOME_DELIVERY, label="توصيل منزلى"),
)

ADDRESSES: tuple[AddressRow, ...] = (
    AddressRow(address="د صبرى", receiver="01030320366", phone="المدير"),
)

TICKER: tuple[TickerSegment, ...] = (
    TickerSegment(text="تأكد من أخذ النسخة على الفلاشة...", tone="plain"),
    TickerSegment(text=" تحذير :", tone="ok"),
    TickerSegment(
        text=(
            " نحذر بي كونكت عملائها من أي فرد أو شركة لديها برنامج ضعيف أو مسروق أو منسوخ"
            " بالتعامل على قاعدة البيانات و بي كونكت غير مسئولة عن أي خسائر تحدث من هذا التصرف"
            " و شكرا ..."
        ),
        tone="alert",
    ),
    TickerSegment(text="  لخدمة الدعم الفني في كونكت يرجى الأتصال:", tone="ok"),
    TickerSegment(text=" 0233380091 - 01227420455", tone="alert"),
)

SESSION = SessionInfo(
    user_code="1",
    user_name="د صبرى",
    cashier="admin",
    terminal="(local)",
    branch_note="مغلقة النسخ",
    clock="12/12/2026 07:46:01 م",
    b2b_line="الرد السريع لطلبات ال B2B يعمل الآن في جميع الفروع",
    session_note="This is a non-commercial session.",
    hotline="نخدم الدعم الفني في كونكت يرجى الأتصال: 0233380091 - 01227420455",
    offers_line="لا توجد عروض جديدة للعميل",
)

#: The grey line above the grid: the pharmacy's own stock value.
STOCK_LINE = "رصيد الصيدلية = 25.00"


def screen_config() -> ScreenConfig:
    """Builds the static screen definition the page reads on open."""
    return ScreenConfig(
        title=SCREEN_TITLE,
        window_title=WINDOW_TITLE,
        modules=list(MODULES),
        toolbar=list(TOOLBAR),
        columns=list(COLUMNS),
        invoice_types=list(INVOICE_TYPES),
        warehouse="1",
        pharmacy="1",
        pharmacy_stock=25.00,
        customer_code="1",
        customer_name="د صبرى",
        customer_balance=0.0,
        delegate="د صبرى",
        price_list="أورام",
        price_lists=["أورام", "أسعار الجمهور", "أسعار الجملة", "أسعار الشركات"],
        addresses=list(ADDRESSES),
        ticker=list(TICKER),
        session=SESSION,
        stock_line=STOCK_LINE,
    )
