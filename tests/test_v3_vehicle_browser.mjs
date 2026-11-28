import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";

const panelScript = pathToFileURL(
  path.resolve("custom_components/audiconnect/v3/frontend/vehicle.js"),
).href;

const browserScript = "\nconst panel = document.querySelector(\"audiconnect-vehicle-panel\");\nconst calls = [];\nconst assert = (value, msg) => { if (!value) throw new Error(msg); };\nconst tick = async () => { await Promise.resolve(); await Promise.resolve(); };\nconst read = (state, attributes = {}) => ({state, attributes});\nconst rows = [\n  [\"sensor.model\",\"sensor.model\",\"Model\"],\n  [\"sensor.state_of_charge\",\"sensor.battery\",\"Battery\"],\n  [\"sensor.tank_level\",\"sensor.fuel\",\"Fuel\"],\n  [\"sensor.charging_state\",\"sensor.charge_state\",\"Charging state\"],\n  [\"number.target_state_of_charge\",\"number.target\",\"Charge limit\",true],\n  [\"climate.climatisation\",\"climate.cabin\",\"Cabin\",true],\n  [\"lock.lock\",\"lock.car\",\"Lock\",true],\n  [\"sensor.service_overview\",\"sensor.service\",\"Service\"],\n  [\"sensor.local_dealer\",\"sensor.dealer\",\"Dealer\"],\n  [\"sensor.vehicle_data_freshness\",\"sensor.freshness\",\"Freshness\"]\n].map(([key,entity_id,name,control=false])=>({key,entity_id,name,control}));\nconst fixture = {device_id:\"test-car\",name:\"Audi test vehicle\",configuration_entry:\"test-account\",entities:rows};\nconst hass = {\n  language:\"en\", user:{is_admin:true},\n  states:{\n    \"sensor.model\":read(\"Q8 test model\",{model_year:2025,vehicle_type:\"phev\"}),\n    \"sensor.battery\":read(\"78\",{unit_of_measurement:\"%\",vehicle_freshness:\"fresh\"}),\n    \"sensor.fuel\":read(\"64\",{unit_of_measurement:\"%\",vehicle_freshness:\"fresh\"}),\n    \"sensor.charge_state\":read(\"ready\",{vehicle_freshness:\"fresh\"}),\n    \"number.target\":read(\"80\",{min:50,max:100,step:5,unit_of_measurement:\"%\"}),\n    \"climate.cabin\":read(\"off\",{supported_features:1,start_enabled:true,stop_enabled:true,temperature:21,min_temp:15,max_temp:30}),\n    \"lock.car\":read(\"locked\",{lock_enabled:false,unlock_enabled:true,state_source:\"last_known_vehicle\"}),\n    \"sensor.service\":read(\"scheduled\"),\n    \"sensor.dealer\":read(\"Not configured\"),\n    \"sensor.freshness\":read(\"fresh\")\n  },\n  callWS:async(msg)=>{\n    calls.push(msg);\n    if(msg.type===\"audiconnect/vehicle/list\")return {vehicles:[fixture]};\n    if(msg.type===\"audiconnect/vehicle/service_details\")return {settings:msg.updates||{dealer_name:\"Audi\"}};\n    throw new Error(\"Unexpected websocket\");\n  },\n  callService:async(domain,service,data)=>{calls.push({domain,service,data});}\n};\nwindow.confirm=()=>true;\nasync function verify(){\n  panel.hass=hass;\n  await tick();\n  const root=panel.shadowRoot;\n  assert(root.querySelector(\".hero\"),\"Vehicle hero\");\n  assert(root.querySelectorAll(\".energy-grid .energy\").length===2,\"Battery and fuel\");\n  assert(root.querySelector(\".shortcuts\"),\"Quick actions\");\n  assert(root.querySelector(\"button[data-tab='Settings']\"),\"Settings gear\");\n  assert(root.querySelector(\"main\").scrollWidth<=root.querySelector(\"main\").clientWidth+1,\"Overview overflow\");\n  assert(!root.querySelector(\".shortcuts button[data-service='unlock']\"),\"Stale lock must not choose direct unlock\");\n  const start=calls.length;\n  root.querySelector(\"nav button[data-tab='Charging']\").click();\n  assert(root.querySelector(\".charge-panel\"),\"Specialized charging\");\n  assert(calls.length===start,\"Navigation must not dispatch\");\n  const input=root.querySelector(\"input[data-edit-entity='number.target']\");\n  assert(input,\"Charge limit editor\");\n  input.value=\"90\";\n  input.dispatchEvent(new Event(\"input\",{bubbles:true}));\n  root.querySelector(\"button[data-entity='number.target'][data-save]\").click();\n  await tick();\n  assert(calls.length===start+1&&calls.at(-1).service===\"set_value\"&&calls.at(-1).data.value===90,\"Native configuration dispatch\");\n  assert(hass.states[\"number.target\"].state===\"80\",\"No fabricated readback\");\n  root.querySelector(\"nav button[data-tab='Climate']\").click();\n  assert(root.querySelector(\".climate-panel svg\"),\"Climate gauge\");\n  root.querySelector(\".climate-panel button[data-service='turn_on']\").click();\n  await tick();\n  assert(calls.at(-1).service===\"turn_on\"&&calls.at(-1).data.entity_id===\"climate.cabin\",\"Native climate action\");\n  root.querySelector(\"nav button[data-tab='Service & Health']\").click();\n  root.querySelector(\"button[data-service-edit]\").click();\n  await tick();\n  const dealer=root.querySelector(\"input[data-service-field='dealer_name']\");\n  assert(dealer&&dealer.value===\"Audi\",\"Service editor loaded\");\n  dealer.value=\"New dealer\";\n  dealer.dispatchEvent(new Event(\"input\",{bubbles:true}));\n  root.querySelector(\"button[data-service-save]\").click();\n  await tick();\n  assert(calls.at(-1).updates.dealer_name===\"New dealer\",\"Scoped service save\");\n  root.querySelector(\"button[data-tab='Settings']\").click();\n  assert(root.querySelector(\"a[href$='#config_entry=test-account']\"),\"Correct account settings\");\n  root.querySelector(\"nav button[data-tab='Overview']\").click();\n  assert(root.querySelector(\"main\").scrollWidth<=root.querySelector(\"main\").clientWidth+1,\"Overview overflow after actions\");\n  document.body.dataset.result=\"PASS\";\n}\nverify().catch((err)=>{\n  document.body.dataset.result=\"FAIL\";\n  const out=document.createElement(\"pre\");\n  out.textContent=err.stack;\n  document.body.append(out);\n});\n";

function fixture(width) {
  return '<!doctype html><html><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<style>html,body{margin:0;font:16px sans-serif}body{width:' + width +
    'px;max-width:100vw;--primary-text-color:#f4f4f4;--secondary-text-color:#b9c2cc;' +
    '--primary-background-color:#13171b;--secondary-background-color:#20262c;' +
    '--card-background-color:#20262c;--divider-color:#3d4650;--primary-color:#729fcf;' +
    '--text-primary-color:#10161c;background:#13171b}</style></head>' +
    '<body data-result="PENDING"><audiconnect-vehicle-panel></audiconnect-vehicle-panel>' +
    '<script src="' + panelScript + '"></script><script>' +
    browserScript + '</script></body></html>';
}

for (const width of [390, 768, 1280]) {
  test("consumer panel in Chromium at " + width + "px", () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), "audi-browser-"));
    try {
      const file = path.join(directory, "fixture.html");
      fs.writeFileSync(file, fixture(width));
      const result = spawnSync(
        process.env.AUDICONNECT_BROWSER || "google-chrome",
        [
          "--headless",
          "--no-sandbox",
          "--disable-dev-shm-usage",
          "--disable-background-networking",
          "--no-first-run",
          "--window-size=" + width + ",900",
          "--virtual-time-budget=3000",
          "--dump-dom",
          pathToFileURL(file).href,
        ],
        { encoding: "utf8", timeout: 30000 },
      );
      assert.ifError(result.error);
      assert.equal(result.status, 0, result.stderr);
      const body = result.stdout.match(/<body[^>]*data-result="([^"]+)"/);
      assert.equal(body?.[1], "PASS", result.stdout.match(/<pre>[\s\S]*?<\/pre>/)?.[0] || "Browser result unavailable");
    } finally {
      fs.rmSync(directory, {recursive:true,force:true});
    }
  });
}
