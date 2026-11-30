#!/usr/bin/env node
// Warm water boost: switch the tank to "force", wait until it is warm, then restore the previous mode.
//   node --env-file=.env src/boost.mjs [targetC=45] [mode=force]
// Runs in the foreground (use nohup on the Pi). Gives up after MAX_H hours (1.5) and restores the mode anyway.
// "power" only drives the electric heater (fuses off here), "force" forces a tank cycle; see docs/warmwater-stall.md.
import {writeFileSync, renameSync} from 'node:fs';
import {notify} from './tankwatch.js';
const env = process.env;
const target = Number(process.argv[2] || 45);
const boostMode = process.argv[3] || 'force';
const MAX_H = 1.5, EVERY_MS = 60_000;
const token = /^bearer /i.test(env.SMARTTHINGS_TOKEN || '') ? env.SMARTTHINGS_TOKEN : `Bearer ${env.SMARTTHINGS_TOKEN}`;
const base = `https://api.smartthings.com/v1/devices/${env.SMARTTHINGS_DEVICE}`;
// state for the page (served in /status.json by the poller): running while boosting, done with the result afterwards
const STATE = new URL('../boost.json', import.meta.url);
const save = (o) => { writeFileSync(new URL('../boost.json.tmp', import.meta.url), JSON.stringify(o)); renameSync(new URL('../boost.json.tmp', import.meta.url), STATE); };
const log = (...a) => console.log(new Date().toISOString(), ...a);

const api = async (path, body) => {
    const r = await fetch(base + path, {method: body ? 'POST' : 'GET', headers: {Authorization: token, 'Content-Type': 'application/json'}, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15_000)});
    if (!r.ok) throw new Error(`${path} HTTP ${r.status}`);
    return r.json();
};
const tank = async () => {
    const c = await api('/components/main/status');
    const m = c.airConditionerMode?.airConditionerMode, t = c.temperatureMeasurement?.temperature;
    return {mode: m?.value, temp: t?.value, at: t?.timestamp};
};
const setMode = (mode) => api('/commands', {commands: [{component: 'main', capability: 'airConditionerMode', command: 'setAirConditionerMode', arguments: [mode]}]});

const start = await tank();
const restore = start.mode === boostMode ? 'eco' : start.mode;
log(`tank ${start.temp} °C, mode ${start.mode}; boosting with "${boostMode}" until ${target} °C, then back to "${restore}"`);
if (start.temp >= target) { log('already warm, nothing to do'); process.exit(0); }
await setMode(boostMode);
const since = new Date().toISOString();
const state = {status: 'running', since, from: start.temp, target, boostMode, restore};
save(state);
const until = Date.now() + MAX_H * 3600_000;
let reason = 'timeout', lastTemp = start.temp, hot = 0;
while (Date.now() <= until) {
    await new Promise((r) => setTimeout(r, EVERY_MS));
    try {
        await api('/commands', {commands: [{component: 'main', capability: 'refresh', command: 'refresh'}]});
        const s = await tank();
        log(`tank ${s.temp} °C (reported ${s.at}), mode ${s.mode}`);
        // a reading right after a unit restart can be bogus (45 °C for a moment while the tank was 36 °C): ignore jumps of more than 5 K
        // and only accept the target after two checks in a row
        if (typeof s.temp !== 'number' || Math.abs(s.temp - lastTemp) > 5) { log(`ignoring implausible reading ${s.temp} °C`); hot = 0; continue; }
        lastTemp = s.temp;
        hot = s.temp >= target ? hot + 1 : 0;
        if (hot >= 2) { reason = `reached ${s.temp} °C`; break; }
    } catch (e) { log('check failed:', e.message); }
}
for (let i = 0; i < 5; i++) {
    try {
        await setMode(restore); log(`${reason}: mode back to "${restore}"`);
        save({...state, status: 'done', until: new Date().toISOString(), to: lastTemp, reason, restore});
        await notify('Warmwasser-Boost beendet', `Boost ${start.temp} → ${lastTemp} °C (${reason}), Modus wieder ${restore}.`).catch((e) => log('push failed:', e.message));
        process.exit(0);
    } catch (e) { log('restore failed:', e.message); await new Promise((r) => setTimeout(r, 15_000)); }
}
save({...state, status: 'failed', until: new Date().toISOString(), to: lastTemp, reason, restore});
log('COULD NOT RESTORE THE MODE: set it to', restore, 'manually');
process.exit(1);
