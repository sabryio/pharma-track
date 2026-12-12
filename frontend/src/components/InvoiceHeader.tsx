/** Invoice header: warehouse/customer/type fields, the item search box and the
 * address book, laid out where the reference puts them. */

import type { RefObject } from "react";

import type { InvoiceTypeValue, SaleState, ScreenConfig } from "../rpc/contract";
import { TotalsStrip } from "./TotalsStrip";

interface InvoiceHeaderProps {
  config: ScreenConfig;
  sale: SaleState;
  query: string;
  searchRef: RefObject<HTMLInputElement | null>;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  onInvoiceType: (value: InvoiceTypeValue) => void;
}

export function InvoiceHeader({
  config,
  sale,
  query,
  searchRef,
  onQueryChange,
  onSearch,
  onInvoiceType,
}: InvoiceHeaderProps) {
  return (
    <div className="top-area">
      <div className="ih-label">بيانات الفاتورة</div>

      <div className="ih-fields">
        <span className="field-label">المخزن</span>
        <input className="field-input field-input--w30" value={config.warehouse} readOnly tabIndex={-1} />
        <span className="field-label">الصيدلية</span>
        <input className="field-input field-input--w26" value={config.pharmacy} readOnly tabIndex={-1} />
        <span className="field-label">العميل</span>
        <input className="field-input field-input--w26" value={sale.customer_code} readOnly tabIndex={-1} />
        <div className="field-combo" style={{ width: 70 }}>
          <span>{sale.customer_name}</span>
          <span className="field-combo__arrow">▼</span>
        </div>
        <span className="field-label">الرصيد الحالي للعميل</span>
        <input
          className="field-input field-input--w92"
          value={sale.customer_balance.toFixed(2)}
          readOnly
          tabIndex={-1}
        />
        <button type="button" className="field-button" tabIndex={-1} title="عناوين العميل">
          ...
        </button>
      </div>

      <div className="ih-types">
        <span className="ih-types__label">نوع الفاتورة</span>
        {config.invoice_types.map((option) => (
          <button
            key={option.value}
            type="button"
            tabIndex={-1}
            className={`radio${sale.invoice_type === option.value ? " radio--on" : ""}`}
            onClick={() => onInvoiceType(option.value)}
          >
            <span className="radio__dot" />
            <span className="radio__text">{option.label}</span>
          </button>
        ))}
      </div>

      <div className="search-row">
        <input
          ref={searchRef}
          className="search-input"
          value={query}
          spellCheck={false}
          autoComplete="off"
          aria-label="بحث عن صنف بالاسم أو الباركود"
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onSearch();
            }
          }}
        />
        <button type="button" className="search-button" tabIndex={-1} onClick={onSearch} title="بحث">
          ...
        </button>
        <select className="search-select" defaultValue={config.price_list} tabIndex={-1} aria-label="قائمة الأسعار">
          {config.price_lists.map((list) => (
            <option key={list} value={list}>
              {list}
            </option>
          ))}
        </select>
      </div>

      <div className="addresses">
        <div className="addresses__caption">العناوين</div>
        <table className="addr-table">
          <thead>
            <tr>
              <th>العناوين</th>
              <th>المستلم</th>
              <th>التليفون</th>
            </tr>
          </thead>
          <tbody>
            {config.addresses.map((address, index) => (
              <tr key={`${address.address}-${index}`} className={index === 0 ? "is-selected" : ""}>
                <td>{address.address}</td>
                <td>{address.receiver}</td>
                <td>{address.phone}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="addr-scroll">
          <div className="addr-scroll__thumb" />
        </div>
      </div>

      <TotalsStrip sale={sale} />
    </div>
  );
}
