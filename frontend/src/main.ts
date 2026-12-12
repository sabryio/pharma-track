import { InvoiceService } from "./application/InvoiceService";
import type { AppEvents } from "./application/types";
import { APP_CONFIG } from "./config/app.config";
import { InMemoryProductRepository } from "./infrastructure/InMemoryProductRepository";
import { INVOICE_SEED, PRODUCTS } from "./infrastructure/seed";
import { SystemClock } from "./infrastructure/SystemClock";
import { EventBus } from "./shared/EventBus";
import { h } from "./shared/dom";
import { AddressesView } from "./ui/views/AddressesView";
import { MarqueeView, StatusBarView, UserLineView } from "./ui/views/FooterViews";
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

  const bus = new EventBus<AppEvents>();
  const invoice = new InvoiceService(new InMemoryProductRepository(PRODUCTS), bus, INVOICE_SEED);

  const header = new InvoiceHeaderView(APP_CONFIG, invoice);
  const addresses = new AddressesView();
  const totals = new TotalsView();
  const grid = new LinesGridView(invoice, APP_CONFIG.store.name);
  const reactive = [header, addresses, totals, grid];

  new TitleBarView(APP_CONFIG).mount(appRoot);
  new MenuBarView(APP_CONFIG.menu).mount(appRoot);

  const main = h("div", { class: "main" });
  const content = h("div", { class: "content" }, h("div", { class: "page-title", text: APP_CONFIG.pageTitle }));
  const band = h("div", { class: "band" });
  appRoot.append(main);
  main.append(content);

  header.mount(content);
  content.append(band);
  totals.mount(band);
  addresses.mount(band);
  grid.mount(content);
  new ToolbarView(invoice, () => grid.focusDraft()).mount(main);

  new UserLineView(APP_CONFIG).mount(appRoot);
  new MarqueeView(APP_CONFIG).mount(appRoot);
  new StatusBarView(APP_CONFIG, new SystemClock()).mount(appRoot);

  const toast = new ToastView(toastEl);
  bus.on("notice", (notice) => toast.show(notice));
  bus.on("invoice:changed", (snapshot) => reactive.forEach((view) => view.update(snapshot)));
  reactive.forEach((view) => view.update(invoice.snapshot()));

  // Opening state matches the reference screen: one line already on the invoice.
  void invoice.addByCode("63987");
}

bootstrap();
