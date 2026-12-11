# Auto mode analysis (2026-11-30)

Data: `/api/history?range=30d` from the Pi (to 2026-11-30 16:34), the three heating-curve changes in `src/experiments.json`.

## What the data shows

- **The flow temperature barely follows the weather.** Hourly flow vs outdoor over the 30 days: slope -0.29 K/K (flow ≈ 34.4 °C at 0 °C outdoor). Mean flow by outdoor band in the -4.0 phase:

  | Outdoor | Flow |
  |---|---|
  | below -1 °C | 34.0 °C |
  | -1 to 2 °C | 34.2 °C |
  | 2 to 5 °C | 33.4 °C |
  | 5 to 12 °C | 31.9 °C |

  So outdoor dropped about 10 K while flow rose about 2 K. Heating degree days rose from 12 to 20 per day in the same time.
- **The unit already runs at its minimum.** Compressor sits at 20-24 Hz almost all the time (20 Hz in 147 of about 330 samples, 22 Hz in 84). It cannot modulate lower, so when the load rises it just runs longer: 1 start/day and 24 h runtime on 11-26 and 11-30, against 17-27 starts/day at 3-5 °C outdoor. Cycling is no longer the problem at these temperatures; supply at the cold end is.
- **Rooms follow the outdoor temperature.** Living room daily mean: 21.7 °C at 3-4 °C outdoor, 21.0-21.1 at about -1 °C, 20.6 on 11-30. Bedroom 1 fell from 22.4 to 21.3, bedroom 2 from 21.3 to 19.3-19.8.
- **A step of 0.5 K is small compared with the effect.** The two latest steps (11-29 11:21 and 11-30 16:32) were each judged after about 1 day, in the middle of a cold snap (outdoor -2.7 and -0.6 °C daily mean). Flow after the steps is 33.3-34.5 °C, which is within the old range, so the effect cannot be separated from the weather yet. The last step has only 1 sample hour of data so far.
- **Phase table (full days only):** before any change 1.43 kWh per degree day and room mean 21.7 °C; with -4.0 it is 1.83 kWh per degree day and 21.61 °C. The -4.0 phase includes 11-19 (75.8 kWh, 43 short cycles, average 39 Hz), which is unexplained here and distorts the average. The phases for -3.5 and -3.0 have no full day yet.

## Reading

In `auto` the flow comes from the water-law curve only; there is no room feedback (see `docs/findings.md`). One offset value therefore fits one outdoor temperature. The offset was tuned during mild weather (3-5 °C), where -4.0 gave about 21.6-22 °C. At -1 °C the same curve is about 1 K short in the living room. The curve is flatter than needed: raising only the offset lifts the warm end as much as the cold end, where it is not wanted.

## Options (ranked)

1. **Steepen the curve instead of raising the offset.** Raise the flow at the cold end and leave the mild end. This needs the water-law FSVs (`2011` -12 and `2012` 20 outdoor end points; `2021`/`2022` 50/40 and `2031`/`2032` 47/28 flow pairs). Which pair is active is unverified (FSV 2041 is not delivered). Per `findings.md`: change the cold-end value (2021 or 2031) by about 2 K and keep 2022/2032 as is.
2. **Hold each step for at least 2-3 full days** and compare at similar outdoor temperature. Use the phase table; days containing a change are excluded, so a change every day leaves no data.
3. **Compare the flow at a given outdoor temperature** (table above) before and after each step, not the room mean. The room mean moves with the weather; the flow offset is what the step changed.
4. **Bedroom 2 is a separate problem** (18-20 °C, with dips to 17.3 °C): a curve change large enough to fix it would overheat the living room. Look at its radiator or valve instead.
5. **Alternative: leave `auto` for `heat` with a fixed flow setpoint** and adjust it by outdoor temperature by hand. This removes the curve but also the weather compensation; only worth it if steepening does not work.

## Not verified

- Which curve is active is only inferred (2031/2032 fits the measured flow, see the FSV section below), not confirmed; FSV 2041 is not delivered. What exactly the offset shifts is also unconfirmed.
- Whether the flat flow at the cold end is the curve or a limit of the unit (maximum flow at 20-24 Hz, defrost).
- What happened on 2026-11-19.

## FSV values read from the unit (2026-11-30)

Source: `/api/status` on the Pi, `samsungce.ehsFsvSettings`. The device timestamp of this block is 2026-10-08 03:06 UTC, so the values are at least that old; installer settings rarely change.

| FSV | Value | Range | Probable meaning (from memory of Samsung docs, unverified) |
|---|---|---|---|
| 2011 | -12 | -20..5 | outdoor temperature at the cold end of the water law |
| 2012 | 20 | 10..20 | outdoor temperature at the mild end |
| 2021 / 2022 | 50 / 40 | 17..70 | flow at cold end / mild end, curve 1 |
| 2031 / 2032 | 47 / 28 | 17..70 | flow at cold end / mild end, curve 2 |
| 2091 / 2092 / 2093 | 0 / 0 / 1 | 0..4 | unknown |
| 1031 / 1032 | 50 / 28 | 37..70 / 15..37 | hot-water related limits (unknown) |
| 1051 / 1052 | 60 / 40 | 50..70 / 30..40 | hot-water related limits (unknown) |
| 3011, 3071, 4011, 4012 (7 °C), 4021, 4042 (10 °C), 4061 | 1, 0, 0, 7, 0, 10, 1 | | unknown |

FSV 2041 (emitter type, selects the curve) is not delivered.

### Which curve is active

Predicted flow at 0 °C and 8 °C outdoor, linear between the end points, then the -4.0 offset applied as -4 K:

| Curve | At 0 °C | At 8 °C |
|---|---|---|
| 2021/2022 (50/40) | 46.3 - 4 = 42.3 | 43.8 - 4 = 39.8 |
| 2031/2032 (47/28) | 39.9 - 4 = 35.9 | 35.1 - 4 = 31.1 |
| Measured (phase -4.0) | 34.2 | 31.9 |

Curve 2 (**2031/2032**) fits; curve 1 is 6-8 K too high. The measured slope (about 0.3 K/K) is flatter than the curve's 0.59 K/K, and the cold end is about 1.7 K below prediction, so something else limits the flow at the cold end (not found yet) or the offset is not a plain 1:1 K shift.

### What to change

Raise **FSV 2031** (cold end, 47) and leave 2032 (28). Effect of 2031 = 49 on the predicted flow: +2.0 K at -12 °C, +1.3 K at -1 °C, +0.8 K at 8 °C, 0 at 20 °C. Per step, wait 2-3 full days. Take the offset back toward -4.0/-3.5 if the mild end overheats, since the offset moves the whole curve.

FSVs are not changed through the app or poller; they are set on the unit (service menu) or by the installer. Writing them via SmartThings was not tried.
