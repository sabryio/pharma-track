"""The procedures the page calls over the bridge."""

from __future__ import annotations

import pytest

from pharma_track.api import PharmacyApi


@pytest.fixture
def api() -> PharmacyApi:
    return PharmacyApi()


def test_screen_config_carries_the_whole_form(api: PharmacyApi) -> None:
    config = api.screen_config()

    assert [module["label"] for module in config["modules"]][0] == "بيانات عامة"
    assert len(config["modules"]) == 10
    assert len(config["toolbar"]) == 14
    assert len(config["columns"]) == 22
    assert config["columns"][0]["label"] == "م.الصنف"
    assert config["columns"][-1]["label"] == "ملاحظات"
    assert [option["label"] for option in config["invoice_types"]] == [
        "كاش",
        "آجل",
        "فيزا",
        "توصيل منزلى",
    ]


def test_every_toolbar_action_has_a_unique_shortcut(api: PharmacyApi) -> None:
    shortcuts = [action["shortcut"] for action in api.screen_config()["toolbar"]]
    assert len(shortcuts) == len(set(shortcuts))


def test_search_finds_an_item_by_barcode_code_and_name(api: PharmacyApi) -> None:
    by_barcode = api.search_items({"query": "6221047001234"})
    assert by_barcode["matched_on"] == "barcode"
    assert by_barcode["items"][0]["code"] == "63987"

    by_code = api.search_items({"query": "63987"})
    assert by_code["matched_on"] == "code"

    by_name = api.search_items({"query": "panadol"})
    assert by_name["matched_on"] == "name"
    assert by_name["items"][0]["name"].startswith("PANADOL")


def test_add_item_returns_the_invoice_with_the_new_line(api: PharmacyApi) -> None:
    result = api.add_item({"code": "63987", "quantity": 1})

    assert result["sale"]["totals"]["count"] == 1
    assert result["sale"]["lines"][0]["name"] == "ASPIRIN PROTECT 100 MG 30 T"
    assert "تم إضافة" in result["message"]


def test_set_line_and_remove_line_round_trip(api: PharmacyApi) -> None:
    api.add_item({"code": "63987", "quantity": 1})
    updated = api.set_line({"line_no": 1, "field": "quantity", "value": "4"})
    assert updated["lines"][0]["quantity"] == pytest.approx(4)

    emptied = api.remove_line({"line_no": 1})
    assert emptied["lines"] == []
    assert emptied["totals"]["count"] == 0


def test_payloads_are_validated(api: PharmacyApi) -> None:
    with pytest.raises(ValueError):
        api.add_item({"code": "", "quantity": 1})
    with pytest.raises(ValueError):
        api.remove_line({"line_no": 0})


def test_unimplemented_action_says_so(api: PharmacyApi) -> None:
    result = api.invoke_action({"action_id": "print_invoice"})
    assert result["implemented"] is False
    assert "لم يتم تنفيذها" in result["message"]


def test_watch_sale_opens_a_subscription(api: PharmacyApi) -> None:
    descriptor = api.watch_sale()
    assert descriptor["$orpc"] == "subscription"
    assert descriptor["id"]
