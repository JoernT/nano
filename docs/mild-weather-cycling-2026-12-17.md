# Short cycling on mild days (2026-12-17)

Data: `/api/history?range=7d` from the Pi (2026-12-10 to 2026-12-17 11:04), no change made on the unit today.

## What the data shows

| Day | Outdoor mean | Starts | Short cycles (<10 min) | kWh | Living room |
|---|---|---|---|---|---|
| 12-11 | 2.5 °C | 5 | 0 | 28.0 | |
| 12-12 | 1.1 °C | 5 | 0 | 30.2 | |
| 12-14 | 0.3 °C | 1 | 0 | 30.9 | |
| 12-15 | 7.5 °C | 39 | 31 | 16.7 | |
| 12-16 | 8.5 °C | 53 | 26 | 11.6 | 21.8-22.2 °C |
| 12-17 (to 11:00) | 3.8 °C | 11 | 0 | | |

- **Same pattern as 12-09/10, after FSV 2032 28 → 26 on 12-11.** The change did not prevent it: 39 and 53 starts at 7.5-8.5 °C outdoor, against 5 at 1-2.5 °C.
- **Typical short run:** 5 min at 40 Hz (about 1.2-1.7 kW), then off for 15-20 min, repeating all night (12-15 21:00 to 12-16 06:00). In the afternoon of 12-16: 10 min runs at 22-32 Hz.
- **Flow is already low:** about 30 °C at 9 °C outdoor, rooms 21.8-22.2 °C, bedroom 1 at 22.8 °C. The house does not need heat; the unit's smallest run (start-up ramp to 25-40 Hz) already exceeds the demand.
- **It stops when it gets colder.** At 3.8 °C today the runs are 25-85 min with 0 short cycles.
- **Energy is not the issue.** kWh per degree day on the mild days is lower (12-16: 1.0) than on the cold days (about 1.6). The cost is wear on the compressor and noise, not consumption. The 50-57 Hz runs around 10:00-11:30 on 12-16 are hot water, not heating.

## Reading

Lowering the curve further will not help. A lower flow target is reached sooner after each start, so it gives shorter runs, not fewer. Raising the target would lengthen the runs, but it overheats rooms that are already at 22 °C or more. What reduces starts is anything that gives the heat somewhere to go or widens the on/off band.

## Options (ranked)

1. **Ask the installer for the compressor's minimum off time and the heating hysteresis.** A wider band is the direct fix. I do not know which FSV that is on this unit; it is not in the list the API delivers. Do not guess numbers.
2. **Open the radiator valves in the rooms that overheat** (bedroom 1 at 22.8 °C is a candidate). More open radiator surface and more water volume take up the start-up burst, so runs get longer. Test on one mild evening and compare starts.
3. **Leave FSV 2032 at 26** and do not lower the offset further for this problem. The cold end is correct now.
4. **Accept it above about 7 °C outdoor.** The energy figures say it costs nothing in kWh; it is a wear and noise question. The unit's floor is 14 Hz, which is its smallest step.

## Check after a change

- Starts and short cycles per day on days with outdoor mean above 6 °C (report, 7 days). Today's reference: 39 and 53 starts.

## Manual pages (FSV 20**, 30**, 40**, scans of 2026-12-17)

Model code on the pages: AE200(260)RNW***. Installer is gone, so the manual is the only source.

- **No heating hysteresis and no compressor minimum off time in any of the three tables.** 3024-3026 (min/max run time, interval) are for the hot water tank only. The unit decides the heating on/off band internally; there is no user or installer setting for it. Option 1 (installer) is closed.
- **4013 Heating Off Temp** (outdoor temperature above which space heating stops): range 14 to 35/45 °C. Cannot be set low enough for 7-9 °C days, so it does not help. Not delivered by the API.
- **Our values vs default** (from `/api/status`): 2011/2012 -12/20 (default -10/15); 2021/2022 50/40 (40/25); 2031/2032 47 -> 49 / 26 (50/35); 2093 = 1 (default 4, range 1-4; meaning not on these pages); 4012 = 7 (0), only used with heating priority 4011 = 1, ours is 0 (DHW priority); 4042 = 10 (default); 4061 = 1 (zone control on, default 0).
- **2041 (WL1/WL2 selection, default WL1) is still not delivered.** The flow fit says WL2.
- **4051-4053 inverter pump** (application, target delta T 5 K, range 2-8): affects pump speed, so flow and return spread. Not delivered; effect on cycling unknown, do not touch without being able to read the value first.

## Quiet mode (Leisemodus)

- Set on the remote controller, on/off only, no levels. Schedule so far: on 22:00-08:00. It is not in the SmartThings status, so the poller can neither read nor set it.
- The cycling nights of 12-15/16 fell inside the quiet window, with 5 min starts at 40 Hz every 20 min. Starts ramp to exactly 40 Hz by day and by night, so the cap, if any, is at 40 Hz or higher and does not touch the 25-40 Hz start-up that causes the cycling. Not a lever.

## Cooling rate with the compressor off (estimate, 30 days of history)

Method: room temperature change per hour over gaps of at least 45 min between compressor runs (first 10 min skipped), and over tank-charging windows (diverter valve on tank).

- Only 5 off gaps of 45 min or more in 30 days; two of about 2 h at 7.3-7.5 °C outdoor (12-10 night): living room -0.15 and -0.10 K/h, bedroom 2 -0.09 and +0.11 K/h. At 1.2 °C outdoor (12-12, 2 h): living room -0.37 K/h. Bedroom 1 has outliers (-1.31 K/h on 12-10 at 02:00, not credible, probably a window).
- Tank windows (41-82 min, about 40 of them): no usable signal, room changes are within the 0.1 K sensor step and the radiators keep giving heat. Weighted mean: living room 0.0, bedroom 2 0.0, bedroom 1 -0.2 K/h.
- Reading: about -0.1 to -0.15 K/h at 7-8 °C outdoor, perhaps -0.3 K/h at 1 °C. A 3 h pause at 7-8 °C costs about 0.3-0.5 K. Rooms sit at 22.0-22.5 °C, so they would land at about 21.6-22.0 °C.
- Weak base: 2-3 usable gaps, one sensor resolution of 0.1 K. Treat as order of magnitude.

## Switch test (2026-12-17, outdoor 8.9 °C)

- **API `switch.off` on `INDOOR2` alone (14:46-14:49) did nothing to the unit.** The cloud attribute flipped, the SmartThings app still showed zone 2 on, the compressor kept its normal rhythm (run 14:43, next starts 15:08 and 15:33).
- **The app's power button on the zone 2 card (15:59:16) sets `switch` and `samsungce.toggleSwitch` to off at the same time.** After it, the expected start at about 16:18 did not happen: flow fell without a break from 31.3 °C (16:00) to 29.1 °C (16:25) instead of the usual rise at each start, 31 min of no run. The unit obeys this switch.
- **API `samsungce.toggleSwitch` `on` at 16:30:12 set both attributes back to on** (same as the app), the user confirmed zone 2 on in the app, flow rose from 29.1 to 29.9 °C at 16:35. `samsungce.toggleSwitch` has the commands `on`, `off`, `toggle`.
- So heating blocks via the API are feasible with `samsungce.toggleSwitch` on `INDOOR2`. Not checked yet: the compressor Hz after the restart (the Hz series arrives about 10-25 min late), whether the restart again ramps to 40 Hz, and whether the tank cycle stays untouched while zone 2 is off (a hot water run while zone 2 is off was not tested).
