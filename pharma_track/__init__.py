"""pharma-track — pharmacy sales screens on pywebview and the oRPC bridge.

The screen set is built one screen per pass; this package holds the backend of
the sales-invoice screen: the catalogue, the open invoice, the procedures the
page calls, and the events it listens to.
"""

from .api import PharmacyApi
from .catalog import Catalog
from .sale import SaleSession
from .screen import screen_config

__all__ = ["Catalog", "PharmacyApi", "SaleSession", "screen_config"]
