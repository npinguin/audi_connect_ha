"""Synthetic negative checks for the optional website source."""

from unittest.mock import AsyncMock

import pytest

from custom_components.audiconnect.v3.myaudi import (
    MyAudiPortal,
    MyAudiUnavailable,
    inventory_rows,
    login_destination,
)

VIN = "WAUZZZ4M0MD123456"
OTHER = "WAUZZZ4M0MD654321"


def row(vin=VIN, nested=VIN):
    return {"vin": vin, "vehicle": {"core": {"vin": nested, "modelYear": 2025}}}


def test_login_host_allowlist():
    assert login_destination("https://www.audi.be/userinfo-emea/v2/login").hostname == "www.audi.be"
    for url in ("http://www.audi.be/userinfo-emea/v2/login",
                "https://evil.example/userinfo-emea/v2/login",
                "https://www.audi.be/other",
                "https://www.audi.de/userinfo-emea/v2/login"):
        with pytest.raises(MyAudiUnavailable):
            login_destination(url)


def test_inventory_requires_matching_core_vin():
    assert set(inventory_rows({"data": {"userVehicles": [row(), row(OTHER)]}})) == {VIN}
    with pytest.raises(MyAudiUnavailable):
        inventory_rows({"data": {"userVehicles": [row(), row()]}})


@pytest.mark.asyncio
async def test_selected_read_cannot_use_another_account():
    portal = MyAudiPortal(None, "test@example.invalid", "synthetic")
    portal._ensure_session = AsyncMock()
    portal._inventory = AsyncMock(return_value={OTHER: row(OTHER, OTHER)})
    portal._read = AsyncMock()
    with pytest.raises(MyAudiUnavailable):
        await portal.connect([VIN])
    with pytest.raises(MyAudiUnavailable):
        await portal.dossier(VIN)
    portal._read.assert_not_awaited()


def test_dossier_normalization_distinguishes_empty_unavailable_and_vin_conflict():
    from custom_components.audiconnect.v3.vehicle import normalize_myaudi_dossier

    selected = row()
    selected["vehicle"]["media"] = {"longName": "Audi Q8"}
    payload = {
        "identity": selected,
        "service": [],
        "oil": {"vin": OTHER, "unit": "L", "oilNorms": []},
    }
    result = normalize_myaudi_dossier(payload, VIN, "DE", "2026-11-28T00:00:00+00:00")
    assert result["identity"]["model"] == "Audi Q8"
    assert result["service"] == []
    assert result["warranty"] is None and result["oil"] is None
    assert VIN not in str(result)
    with pytest.raises(ValueError):
        normalize_myaudi_dossier({"identity": row(OTHER, OTHER)}, VIN, "DE", "")


@pytest.mark.asyncio
async def test_dossier_uses_only_observed_selected_vin_routes():
    portal = MyAudiPortal(None, "test@example.invalid", "synthetic")
    portal._ensure_session = AsyncMock()
    portal._inventory = AsyncMock(return_value={VIN: row()})
    portal._read = AsyncMock(side_effect=[[], {}, {"vin": VIN}, {"data": []}])
    portal.connected = True
    result = await portal.dossier(VIN)
    assert result["service"] == [] and result["identity"]["vin"] == VIN
    assert portal._read.await_count == 4
    for call in portal._read.await_args_list:
        assert VIN in call.args[0]
        assert call.args[1] in ("fa-service-record-api", "retailservices", "cwat-oil-norm", "cwat-vcf")
