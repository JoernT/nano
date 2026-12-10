# Wi-Fi outage of 10 Dec 2026 (nano unreachable)

## Symptom
`nano.local` resolved (stale mDNS) to 192.168.178.100 but ping, SSH and the status page on :8787 did not answer.

## Findings (from the persistent journal, `journalctl -b -1`)
- The Pi did **not** crash or lose power (`get_throttled=0x0`). It ran from 4 Dec 12:24 until the power-cycle on 10 Dec 05:56.
- 02:03:44 the Pi roamed between the router's 2.4 GHz BSSID (`dc:15:c8:b1:47:44`) and 5 GHz BSSID (`...47:45`).
  The trigger is NetworkManager's default `bgscan simple:30:-65:300`.
- 02:03:57 the roam failed. From then on every attempt ended in
  `Association request to the driver failed` (brcmfmac / BCM43455 firmware stuck). NetworkManager kept retrying until morning.
- The same roam had worked on 7 Dec and 8 Dec; this time the chip did not recover.
- While offline, `nano-poller` logged `getaddrinfo EAI_AGAIN api.smartthings.com` / `solar failed: fetch failed`.
  `nano-sensors` kept writing room readings to the local Influx, so those are probably complete.
- **Data gap** for cloud sources (SmartThings, Growatt): about 02:04-05:56.

## Fixes applied (10 Dec 2026)
1. **Wi-Fi pinned to 2.4 GHz, power-save off** (`band: 2.4GHz`, `wifi.powersave: 2` in
   `/etc/netplan/90-NM-2e6b1567-....yaml`, persistent). There is only one 2.4 GHz BSSID, so the band-hopping roam can no longer happen.
   Backup of the old file: `/root/90-NM-2e6b1567-....yaml.bak` on the Pi (taken after NM had already rewritten it; the original had no `band`/`powersave`).
2. **Network watchdog** (`deploy/nano-net-watchdog.{sh,service,timer}`, installed to `/usr/local/bin` and `/etc/systemd/system`).
   Pings the default gateway once a minute; on consecutive failures: 5 -> `nmcli radio wifi off/on`,
   10 -> reload `brcmfmac`, 20 -> reboot (only if up > 30 min). Log: `journalctl -t nano-net-watchdog`.
   Worst case the Pi is back after about 20 minutes without anybody touching it.

## If it happens again
`ssh jwt@nano 'journalctl -t nano-net-watchdog --since yesterday'` shows what the watchdog did.
`journalctl -b -1 -e` (previous boot) shows the failure itself. Open idea if it persists: Ethernet instead of Wi-Fi.
