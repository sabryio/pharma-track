import { InvoiceService } from "./application/InvoiceService";
import type { AppEvents } from "./application/types";
import { APP_CONFIG } from "./config/app.config";
import { InMemoryProductRepository } from "./infrastructure/InMemoryProductRepository";
import { INVOICE_SEED, PRODUCTS } from "./infrastructure/seed";
import { SystemClock } from "./infrastructure/SystemClock";
import { EventBus } from "./shared/EventBus";
import { h } from "./shared/dom";
import { AddressesView } from "./ui/views/AddressesView";
import { FooterBandView, MarqueeView, StatusBarView, UserLineView } from "./ui/views/FooterViews";
import { InvoiceHeaderView } from "./ui/views/InvoiceHeaderView";
import { LinesGridView } from "./ui/views/LinesGridView";
import { MenuBarView } from "./ui/views/MenuBarView";
import { TitleBarView } from "./ui/views/TitleBarView";
import { ToastView } from "./ui/views/ToastView";
import { ToolbarView } from "./ui/views/ToolbarView";
import { TotalsView } from "./ui/views/TotalsView";

/** Composition root: the only file that knows which concrete classes are used. */
function bootstrap(): void {
  const appRoot = document.getElementById("app");
  const toastEl = document.getElementById("toast");
  if (!appRoot || !toastEl) throw new Error("index.html is missing #app or #toast");

  // Inside a real window (pywebview) the OS draws the title bar, so the page
  // does not draw a second one: the measured bands start at the menu bar.
  if ("pywebview" in window) appRoot.classList.add("in-window");

  const bus = new EventBus<AppEvents>();
  const invoice = new InvoiceService(new InMemoryProductRepository(PRODUCTS), bus, INVOICE_SEED);

  const header = new InvoiceHeaderView(APP_CONFIG, invoice);
  const addresses = new AddressesView();
  const totals = new TotalsView();
  const grid = new LinesGridView(invoice, APP_CONFIG.store.name);
  const reactive = [header, addresses, totals, grid];

  new TitleBarView(APP_CONFIG).mount(appRoot);
  new MenuBarView(APP_CONFIG.menu).mount(appRoot);

  // The screen title is a band across the whole window: the toolbar column
  // starts below it, not beside it.
  appRoot.append(h("div", { class: "page-title", text: APP_CONFIG.pageTitle }));

  const main = h("div", { class: "main" });
  const content = h("div", { class: "content" });
  const top = h("div", { class: "top-area" });
  appRoot.append(main);
  main.append(content);

  header.mount(top);
  totals.mount(top);
  addresses.mount(top);
  content.append(top);
  grid.mount(content);
  new ToolbarView(invoice, () => grid.focusDraft()).mount(main);

  new UserLineView(APP_CONFIG).mount(appRoot);
  new MarqueeView(APP_CONFIG).mount(appRoot);
  new StatusBarView(APP_CONFIG, new SystemClock()).mount(appRoot);
  new FooterBandView(APP_CONFIG).mount(appRoot);

  const toast = new ToastView(toastEl);
  bus.on("notice", (notice) => toast.show(notice));
  bus.on("invoice:changed", (snapshot) => reactive.forEach((view) => view.update(snapshot)));
  reactive.forEach((view) => view.update(invoice.snapshot()));

  // The screen opens on a sale in progress: the opening lines are the seed's.
  void invoice.openFromSeed();
}

bootstrap();
