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
