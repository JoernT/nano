#!/bin/bash
# Escalating recovery when the Pi loses the network (brcmfmac Wi-Fi hang, 10 Dec 2026).
# Run every minute by nano-net-watchdog.timer. Counts consecutive failed pings of the default gateway.
#   5 fails  -> restart Wi-Fi via NetworkManager
#  10 fails  -> reload the brcmfmac driver
#  20 fails  -> reboot (only if up for more than 30 min, so a dead router cannot cause a reboot loop)
STATE=/run/nano-net-watchdog.count
GW=$(ip route show default | awk '/default/ {print $3; exit}')
GW=${GW:-192.168.178.1}
if ping -c 2 -W 3 "$GW" >/dev/null 2>&1; then
  [ -f "$STATE" ] && logger -t nano-net-watchdog "network is back after $(cat "$STATE") failed checks"
  rm -f "$STATE"; exit 0
fi
n=$(( $(cat "$STATE" 2>/dev/null || echo 0) + 1 )); echo "$n" > "$STATE"
logger -t nano-net-watchdog "gateway $GW unreachable ($n)"
case $n in
  5)  logger -t nano-net-watchdog "restarting Wi-Fi"; nmcli radio wifi off; sleep 3; nmcli radio wifi on ;;
  10) logger -t nano-net-watchdog "reloading brcmfmac"; nmcli radio wifi off; modprobe -r brcmfmac_wcc brcmfmac 2>/dev/null; sleep 3; modprobe brcmfmac; sleep 3; nmcli radio wifi on ;;
  20) up=$(cut -d. -f1 /proc/uptime)
      if [ "$up" -gt 1800 ]; then logger -t nano-net-watchdog "rebooting"; systemctl reboot; fi ;;
esac
