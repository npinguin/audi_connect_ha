"""Workbench contract through the native HA dispatcher, not source text."""

import json
from types import SimpleNamespace as NS
from unittest.mock import AsyncMock, Mock

from homeassistant.auth.models import User
from homeassistant.auth.permissions import PermissionLookup
from homeassistant.components.websocket_api.connection import ActiveConnection
from homeassistant.config_entries import ConfigEntries, ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er

from custom_components.audiconnect.v3 import dashboard
from test_v3_clean_runtime import VIN, engine_for, status


async def test_read_mapping_lifecycle_and_permissions(tmp_path, monkeypatch):
    """Discover, save, test, activate and disable through the public API."""
    engine, transport, _ = engine_for(status(), status(value="heating"))
    await engine.poll()
    hass = HomeAssistant(str(tmp_path))
    hass.config_entries = ConfigEntries(hass, {})
    await hass.config_entries.async_initialize()
    dr.async_setup(hass)
    await dr.async_load(hass, load_empty=True)
    await er.async_load(hass, load_empty=True)
    entry = NS(
        domain="audiconnect",
        options={"runtime_version": "v3_climate", "v3_development_workbench": True},
        state=ConfigEntryState.LOADED,
        runtime_data=NS(v3=engine),
    )
    hass.config_entries = NS(
        async_get_entry=lambda ident: entry if ident == "account" else None
    )
    hass.http = NS(async_register_static_paths=AsyncMock())
    monkeypatch.setattr(dashboard.panel_custom, "async_register_panel", AsyncMock())
    lookup = PermissionLookup(
        entity_registry=er.async_get(hass), device_registry=dr.async_get(hass)
    )
    resident = User(name="Resident", perm_lookup=lookup, is_active=True)
    owner = User(name="Owner", perm_lookup=lookup, is_active=True, is_owner=True)
    await dashboard.async_setup_vehicle_dashboard(hass)
    messages = []
    connection = ActiveConnection(Mock(), hass, messages.append, resident, None, None)
    attribute = "climatisationState"
    operation = "user.read.climate"
    definition = {
        "id": operation,
        "attribute": attribute,
        "family": "cariad",
        "method": "GET",
        "path": "/vehicle/v1/vehicles/{VIN}/selectivestatus?jobs=climatisation",
        "response_path": "climatisation.climatisationStatus.value.climatisationState",
    }
    request_id = 0

    async def request(command, **fields):
        nonlocal request_id
        request_id += 1
        connection.async_handle(
            {
                "id": request_id,
                "type": "audiconnect/v3/" + command,
                "entry_id": "account",
                "vin": VIN,
                **fields,
            }
        )
        await hass.async_block_till_done(wait_background_tasks=True)
        result = messages.pop(0)
        return json.loads(result) if isinstance(result, (str, bytes)) else result

    async def read_routes():
        response = await request("attribute_routes", attribute=attribute)
        assert response["success"]
        return response["result"]

    async def change(action, **fields):
        return await request(action, attribute=attribute, **fields)

    try:
        before = len(transport.calls)
        denied_requests = (
            ("attribute_routes", {"attribute": attribute}),
            ("attribute_add", {"definition": definition}),
            *(
                (action, {"attribute": attribute, "operation": operation})
                for action in ("attribute_test", "attribute_save", "attribute_activate")
            ),
            ("attribute_disable", {"attribute": attribute}),
            ("control_routes", {"capability": "climate", "action": "start"}),
            (
                "control_test",
                {
                    "capability": "climate",
                    "action": "start",
                    "operation": "cariad.climate.start.stored",
                    "approval": "non_spin",
                },
            ),
            ("control_disable", {"capability": "climate", "action": "start"}),
        )
        for action, fields in denied_requests:
            denied = await request(action, **fields)
            assert not denied["success"] and denied["error"]["code"] == "unauthorized"
        assert len(transport.calls) == before

        connection.user = owner
        initial = await read_routes()
        control = {"capability": "climate", "action": "start"}
        assert (await request("control_routes", **control))["success"]
        for approval, expected_error in (
            ({}, "invalid_format"),
            ({"approval": "spin"}, "v3_control_test_failed"),
        ):
            denied = await request(
                "control_test",
                **control,
                operation="cariad.climate.start.stored",
                **approval,
            )
            assert not denied["success"] and denied["error"]["code"] == expected_error
        obsolete = await request(
            "test", **control, operation="cariad.climate.start.stored"
        )
        assert (
            not obsolete["success"] and obsolete["error"]["code"] == "unknown_command"
        )
        assert len(transport.calls) == before
        disabled = await request("control_disable", **control)
        assert disabled["success"] and disabled["result"]["disabled"]
        enabled = await request("control_disable", **control, disabled=False)
        assert enabled["success"] and not enabled["result"]["disabled"]
        for state, enabled, runtime in (
            (ConfigEntryState.NOT_LOADED, True, "v3_climate"),
            (ConfigEntryState.LOADED, False, "v3_climate"),
            (ConfigEntryState.LOADED, True, "v2"),
        ):
            entry.state = state
            entry.options.update(
                runtime_version=runtime, v3_development_workbench=enabled
            )
            denied = await change("attribute_routes")
            assert not denied["success"]
        entry.state = ConfigEntryState.LOADED
        entry.options.update(
            runtime_version="v3_climate", v3_development_workbench=True
        )
        unsafe = await request(
            "attribute_add", definition={**definition, "method": "POST"}
        )
        assert not unsafe["success"]
        added = await request("attribute_add", definition=definition)
        assert added["success"] and added["result"]["activated"] is False
        saved = await change("attribute_save", operation=operation)
        assert saved["success"] and saved["result"]["activated"] is False
        routes = await read_routes()
        assert routes["draft"] == operation and routes["active"] == initial["active"]
        assert not next(r for r in routes["routes"] if r["id"] == operation)[
            "activation_allowed"
        ]
        denied = await change("attribute_activate", operation=operation)
        assert not denied["success"]
        assert len(transport.calls) == before

        tested = await change("attribute_test", operation=operation)
        assert tested["success"] and tested["result"]["result"] == "verified"
        assert tested["result"]["value"] == "heating"
        assert engine.require_vehicle(VIN).climate_state == "off"
        routes = await read_routes()
        assert routes["active"] == initial["active"]
        assert next(r for r in routes["routes"] if r["id"] == operation)[
            "activation_allowed"
        ]
        assert transport.calls[-1][1] == "GET"
        assert len(transport.calls) == before + 1

        activated = await change("attribute_activate", operation=operation)
        assert activated["success"]
        assert (await read_routes())["active"] == operation
        disabled = await change("attribute_disable")
        assert disabled["success"] and (await read_routes())["disabled"]
        enabled = await change("attribute_disable", disabled=False)
        assert enabled["success"] and not (await read_routes())["disabled"]
        assert len(transport.calls) == before + 1
    finally:
        connection.async_handle_close()
        await hass.async_block_till_done(wait_background_tasks=True)
        hass.import_executor.shutdown(wait=True)
