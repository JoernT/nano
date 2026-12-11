# Short cycling in the evening (2026-12-11)

Data: `/api/history?range=7d` from the Pi (2026-12-04 to 2026-12-11 17:25), 5-minute compressor Hz, hourly outdoor temperature (open-meteo).

## What happens

| Window | Outdoor | Starts | Run length | Living room |
|---|---|---|---|---|
| 12-08 05:00-14:35, for comparison | about 4 °C | 9 | 35-77 min, 10-15 min off | 21.3 °C mean |
| 12-09 19:40 to 12-10 02:00 | 6.8 → 7.6 °C | 16 | 10-15 min, 10-20 min off | flat at 22.5 °C from 19:30 to 01:15 |
| 12-10 21:55-23:10 | 9.3 → 8.8 °C | 4 | 15, 5, 5, 5 min | flat at 22.4 °C |

- **Both evenings it got warmer outside.** 12-09: 3.6 °C at 15:30, 7.6 °C at 21:15. 12-10: 7.3 °C in the afternoon, 9.3 °C at 21:15. Cycling ends when it gets colder again (12-11 00:15: 4.1 °C, followed by one long run).
- **The compressor is already at its floor.** On 12-10 it ran 10 hours at 14 Hz (about 750 W), lower than the 20 Hz seen before. When even that is more than the house takes, the flow reaches its target and the unit stops.
- **Every start ramps up to 30-40 Hz** for the first 5 minutes, so the flow overshoots fast and the run ends after 5-15 min.
- **The flow target fits the curve.** Measured flow 33.0-33.8 °C at 7.6 °C outdoor; curve 2031/2032 = 49/28 with offset -3.0 gives 33.1 °C.
- **The rooms are warm and flat.** The living room sits at exactly 22.5 °C (12-09) and 22.4 °C (12-10) for hours while the unit keeps cycling. A flat line at the top looks like the radiator thermostats (TRVs) closing, not like the room being limited by the flow temperature. Not verified: the TRV settings are not recorded.

## Reading

The unit has a fixed minimum output. Above about 6-7 °C outdoor, the house needs less than that minimum, so the unit can only run in on/off cycles. Two things make it worse in the evening:

1. **The curve is set for cold weather now.** Since 2026-11-30 the offset is -3.0 (was -4.0) and FSV 2031 is 49 (was 47). Together that is about +1.75 K at 8 °C outdoor compared with early November, when -4.0 gave 21.6-22 °C at 3-5 °C outdoor. The rooms overshoot as soon as it gets mild.
2. **TRVs close when rooms reach their setting** (probably about 22.5 °C in the living room). Less radiator surface takes heat, the water comes back warmer, and the flow target is reached within minutes.

## Options (ranked)

1. **Lower the mild end of the curve: FSV 2032 28 → 26**, leave 2031 = 49 and offset -3.0. Effect on the flow target: -1.25 K at 8 °C, -0.75 K at 0 °C, 0 at -12 °C. The cold end, which is just right now (12-11 at about 2 °C: one long run, rooms 21.9 °C), stays as it is. Hold for 2-3 full days with mild weather before judging.
   - Simpler alternative without the service menu: offset -3.0 → -3.5. It moves the cold end too.
2. **Open the TRVs further in the rooms that overheat** (living room first), so the curve controls the temperature and not the valves. Only together with option 1, otherwise the rooms get warmer. Test: one mild evening with the living room TRV fully open, compare the number of starts.
3. **Ask the installer about the heating hysteresis and the minimum off time** of the compressor. A wider band gives fewer, longer runs. Which FSV this is on this unit is not known here (not in the FSV list the API delivers); do not guess numbers.
4. **Accept some cycling above about 8 °C.** At 14 Hz there is no lower step left. The goal is fewer starts (from 16 in 6 h to a handful), not zero.

## Check after a change

- Log the change in `src/experiments.json`.
- In the report (7 days): starts and short cycles per day on days with an outdoor mean above 6 °C, and the living room temperature. Fewer starts at the same outdoor temperature and a living room below 22.3 °C means it works.

## Change made

- 2026-12-11 17:32: **FSV 2032 28 → 26** (option 1). 2031 = 49 and offset -3.0 unchanged. Logged in `src/experiments.json` and copied to the Pi.
- Expected flow target: 31.9 °C instead of 33.1 °C at 7.6 °C outdoor; 0.75 K lower at 0 °C.
