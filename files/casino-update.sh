#!/bin/bash
# Puts the newest Big Blind and Player Tracker on this computer, sets the clock to internet time (Pacific), and gives the computer
# the extra address the seat sensors look for. Everything saved in both apps stays. Safe to run again any time.
[ "$(id -u)" = 0 ] || exec sudo bash "$0" "$@"
W=${SITE:-https://kheanandclean.com/inHouseEstimator/install}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; chmod 755 "$T"; OK=1
echo "1 of 3: getting the newest apps (about 100 MB)..."
if curl -fsSL "$W/files.json?$(date +%s)" -o "$T/files.json"; then
  for A in big-blind.deb player-tracker.deb; do
    python3 -I - "$T/files.json" "$A" > "$T/list" <<'P'
import json,sys,re
f=next(x for x in json.load(open(sys.argv[1]))["files"] if x["name"]==sys.argv[2])
print(f["sha256"])
for p in f["parts"]:
    assert re.fullmatch(r"[0-9a-f]+\.bin",p["f"]); print(p["f"])
P
    SUM=$(head -1 "$T/list"); : > "$T/$A"; G=1
    for P in $(tail -n +2 "$T/list"); do [ -s "$T/$P" ] || curl -fsSL --retry 4 "$W/$P" -o "$T/$P" || G=0; cat "$T/$P" >> "$T/$A" 2>/dev/null || G=0; done
    if [ "$G" = 1 ] && [ -n "$SUM" ] && echo "$SUM  $T/$A" | sha256sum -c --quiet >/dev/null 2>&1; then
      chmod 644 "$T/$A"; if apt-get install -y --allow-downgrades "$T/$A" >"$T/log" 2>&1; then echo "   ${A%.deb}: updated"; else echo "   ${A%.deb}: did NOT install"; tail -3 "$T/log"; OK=0; fi
    else echo "   ${A%.deb}: the download did not come through whole, nothing changed"; OK=0; fi
  done
else echo "   could not reach the website, nothing changed"; OK=0; fi
echo "2 of 3: the clock..."
timedatectl set-timezone America/Los_Angeles 2>/dev/null; timedatectl set-ntp true 2>/dev/null && echo "   internet time, Pacific: $(date '+%-I:%M %p')" || { echo "   could not turn on internet time"; OK=0; }
echo "3 of 3: the address for the seat sensors..."
S=192.168.2.200; D=$(ip -o -4 addr show | awk '$4 ~ /^192\.168\.2\./ {print $2; exit}')
if [ -z "$D" ]; then echo "   this computer isn't on the 192.168.2 network, skipped"
elif ip -o -4 addr show | grep -q " $S/"; then echo "   already there"
elif ping -c2 -W1 "$S" >/dev/null 2>&1; then echo "   something else is using $S, skipped"; OK=0
else C=$(nmcli -g GENERAL.CONNECTION device show "$D" 2>/dev/null)
  if [ -n "$C" ] && nmcli connection modify "$C" +ipv4.addresses "$S/24" && ip addr add "$S/24" dev "$D"; then echo "   added"; else echo "   could not add it"; OK=0; fi; fi
for i in $(seq 1 30); do curl -fs -m 2 http://127.0.0.1:8080/ >/dev/null && break; sleep 1; done
curl -fs -m 3 http://127.0.0.1:8080/ >/dev/null && echo "Big Blind is running." || { echo "Big Blind isn't answering yet."; OK=0; }
curl -fs -m 3 http://127.0.0.1:8070/ >/dev/null && echo "Player Tracker is running." || { echo "Player Tracker isn't answering yet."; OK=0; }
[ "$OK" = 1 ] && echo "ALL DONE." || echo "NOT ALL DONE. Send Claude a picture of this."
