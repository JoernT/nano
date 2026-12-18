# Heating stopped overnight, zone 1 on (2026-12-17 / 12-18)

Sources: Influx `state` points, `/api/history?range=24h`, `/api/status`.

## Timeline (local time)

| Time | Event |
|---|---|
| 12-17 15:59 | User switched zone 2 off in the app (`switch` and `samsungce.toggleSwitch` both off) |
| 12-17 16:30 | Zone 2 switched on again by us via `samsungce.toggleSwitch` `on` (both attributes on) |
| 12-17 17:32:41 | **Zone 1 (`indoor1`) switched on, `main` toggle on at the same moment, tank cycle started.** Source unknown; not one of our commands. |
| 12-17 18:05-20:05 | Heating ran normally (14-25 Hz) |
| from 20:05 | **No space heating.** Compressor only for tank cycles (23:51-00:50, 04:55-06:00, flow above 40 °C). Flow fell from 34 to 25 °C, living room from 21.8 to 20.2 °C. |
| 12-18 08:48 | User switched zone 1 off; mode shown as heat, back to auto at 09:13 |
| 09:10 | Compressor still 0 Hz, 26 W, zone 2 on, 26 min after zone 1 was off |
| ~09:28 | User cut the unit's power and restarted it |
| 09:31 | Diverter valve to tank, tank 45.7 -> 49.5 °C, flow 43.7 -> 32.3 °C. Zone 2 on, zone 1 off, mode auto. Space heating not yet confirmed. |

## Not known

- What switched zone 1 on at 17:32:41 (schedule on the remote controller, the unit itself, or a side effect of the 16:30 toggle test, which cannot be ruled out).
- Why the unit stopped heating at 20:05 although zone 2 was on, and why it did not start after zone 1 went off.
- `ehsCycleData` (Hz) arrives 10-25 min late and was stale after the restart.

## Check

- After the tank cycle ends: compressor Hz in heating, flow near the curve (about 33-35 °C at 4-5 °C outdoor), living room rising from 20.1 °C.
- Do not use `samsungce.toggleSwitch` on `INDOOR2` for blocks until the cause is clear.

## Outcome (12-18)

- 09:28 power cycle; 09:31-09:58 tank charge; heating did not call until 10:46 (flow 34.8 °C, then compressor 30 Hz).
- ~10:45 mode `heat` at 34.5 °C, later 36.5 and 38 °C (setpoint is exposed as `thermostatCoolingSetpoint` on `INDOOR2`, range 28-50). Compressor ran 25-33 Hz without a pause from 10:56, then 20-22 Hz; flow never above 35.1 °C; living room 20.1 -> 20.2 °C in 2 h.
- 12:44 back to `auto`. Compressor stopped at 12:46 with flow 33.6 °C (curve target about 34 °C at 4.7 °C outdoor); user reports the unit normal again afterwards.
- Cause not found. Suspect: the switch tests of 12-17 (API `switch` off/on 14:46-14:49, app power button 15:59, API `samsungce.toggleSwitch` on 16:30) left the unit or its cloud state inconsistent; zone 1 came on by itself at 17:32:41. Not proven.
- Decision: leave it running as is, no further switch commands to the unit, for a while. The block test and the poller block logic are on hold.
- Open idea: a watchdog in the poller (ntfy when zone 1 is on, or no heating for over 1 h with living room below 21 °C and outdoor below 8 °C).
