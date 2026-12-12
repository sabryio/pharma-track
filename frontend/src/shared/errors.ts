export type DomainErrorCode = "BAD_QTY" | "NOT_FOUND" | "EMPTY_INVOICE" | "NO_SELECTION";

/** A rule of the business was broken. The UI turns these into user messages. */
export class DomainError extends Error {
  readonly code: DomainErrorCode;

  constructor(message: string, code: DomainErrorCode) {
    super(message);
    this.name = "DomainError";
    this.code = code;
  }
}
