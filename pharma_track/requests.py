"""Validated inputs of the screen's procedures.

Each procedure takes one payload dict; these models are the shape it must
have. Validation errors surface in the page as a rejected promise, which is
what the link turns into a typed error.
"""

from __future__ import annotations

from typing import TypeVar

from pydantic import BaseModel, Field

from .models import InvoiceType


class SearchItemsRequest(BaseModel):
    """Product search by name, item code or barcode."""

    query: str = Field(default="", max_length=80)


class AddItemRequest(BaseModel):
    """Add one line, by item code or barcode."""

    code: str = Field(min_length=1, max_length=40)
    quantity: float = Field(default=1.0, gt=0)


class RemoveLineRequest(BaseModel):
    """Remove the line with this number."""

    line_no: int = Field(ge=1)


class SetLineRequest(BaseModel):
    """Set one editable cell of one line."""

    line_no: int = Field(ge=1)
    field: str = Field(min_length=1, max_length=32)
    value: str = Field(max_length=200)


class SetInvoiceTypeRequest(BaseModel):
    """Switch the invoice's payment kind."""

    invoice_type: InvoiceType


class SetNotesRequest(BaseModel):
    """Set the invoice note."""

    notes: str = Field(max_length=400)


class InvokeActionRequest(BaseModel):
    """Fire a toolbar action by id."""

    action_id: str = Field(min_length=1, max_length=40)


class EmptyRequest(BaseModel):
    """A procedure that takes no input still validates an empty payload."""


M = TypeVar("M", bound=BaseModel)


def validate(model: type[M], payload: dict[str, object] | None) -> M:
    """Validates a procedure payload against its request model."""
    return model.model_validate(payload or {})
