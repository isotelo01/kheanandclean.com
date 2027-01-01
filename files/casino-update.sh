#!/bin/bash
# Puts the newest Big Blind, Player Tracker and Sotelo Plus on this computer, and has it look for new ones by itself every night at 5.
# Also sets the clock to internet time (Pacific) and gives the computer the extra address the seat sensors look for.
# Everything saved in the apps stays. Safe to run again any time.   Turn the nightly check off: sudo systemctl disable --now casino-update.timer
[ "$(id -u)" = 0 ] || exec sudo bash "$0" "$@"
SITE=${SITE:-https://kheanandclean.com}; AUTO=; [ "$1" = --auto ] && AUTO=1; KEEP=${KEEP:-/var/lib/casino-update}; mkdir -p "$KEEP"; chmod 755 "$KEEP"
exec 9>"$KEEP/lock"; flock -n 9 || { echo "An update is already running."; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; chmod 755 "$T"; OK=1
export DEBIAN_FRONTEND=noninteractive
up() { local i; for i in $(seq 1 "${WAIT:-60}"); do curl -s -o /dev/null -m 3 "http://127.0.0.1:$1/" && return 0; sleep 1; done; return 1; }
put() { chmod 644 "$1"; apt-get install -y --allow-downgrades "$1" >"$T/log" 2>&1; }
# app <name> <package> <port> <version> <sha256> <web addresses of the pieces...>
app() { local N=$1 K=$2 PORT=$3 V=$4 SUM=$5 HAVE U G=1 F; shift 5; F="$T/$K.deb"; HAVE=$(dpkg-query -W -f='${Version}' "$K" 2>/dev/null)
  if [ -z "$V" ] || [ -z "$SUM" ]; then echo "   $N: could not read what's new, nothing changed"; OK=0; return; fi
  if [ -n "$HAVE" ] && ! dpkg --compare-versions "$V" gt "$HAVE" && { [ -n "$AUTO" ] || [ -f "$KEEP/$K.deb" ]; }; then echo "   $N: already the newest"; return; fi
  [ -z "$HAVE" ] && [ -n "$AUTO" ] && return   # taken off this computer on purpose: the nightly check leaves it off
  : > "$F"; for U in "$@"; do curl -fsSL --retry 4 "$U" >> "$F" || { G=0; break; }; done
  if [ "$G" != 1 ] || ! echo "$SUM  $F" | sha256sum -c --quiet >/dev/null 2>&1; then echo "   $N: the download did not come through whole, nothing changed"; OK=0; return; fi
  if [ -n "$HAVE" ] && ! dpkg --compare-versions "$V" gt "$HAVE"; then cp "$F" "$KEEP/$K.deb"; echo "   $N: already the newest"; return; fi
  if put "$F" && up "$PORT"; then cp "$F" "$KEEP/$K.deb"; echo "   $N: updated to $V"; return; fi
  OK=0; tail -3 "$T/log"; if [ -f "$KEEP/$K.deb" ] && put "$KEEP/$K.deb" && up "$PORT"; then echo "   $N: the new one didn't start, so the old one is back"; else echo "   $N: did NOT update right"; fi; }
[ -n "$AUTO" ] && echo "== $(date '+%b %-d %Y %-I:%M %p')"
echo "1 of 4: the newest apps (this can take a few minutes)..."
cat > "$T/read.py" <<'P'
import json,sys,re
d=json.load(open(sys.argv[1]));site=sys.argv[3]
if sys.argv[2]=="plus": v,s,u=d["version"],d["sha256"],[site+"/files/sotelo-plus.deb?"+d["version"]]
else:
    f=next(x for x in d["files"] if x["name"]==sys.argv[2]);v,s,u=d["version"],f["sha256"],[]
    for p in f["parts"]:
        assert re.fullmatch(r"[0-9a-f]+\.bin",p["f"]); u.append(site+"/inHouseEstimator/install/"+p["f"])
assert re.fullmatch(r"[0-9.]+",v) and re.fullmatch(r"[0-9a-f]{64}",s)
print(v,s,*u)
P
S=$(date +%s); curl -fsSL "$SITE/inHouseEstimator/install/files.json?$S" -o "$T/files.json" && curl -fsSL "$SITE/files/sotelo-plus.json?$S" -o "$T/plus.json" || { echo "   could not reach the website, nothing changed"; [ -n "$AUTO" ] && exit 0; OK=0; }
if [ -s "$T/files.json" ] && [ -s "$T/plus.json" ]; then
  app "Big Blind" player-tracker-demo 8080 $(python3 -I "$T/read.py" "$T/files.json" big-blind.deb "$SITE")
  app "Player Tracker" player-tracker 8070 $(python3 -I "$T/read.py" "$T/files.json" player-tracker.deb "$SITE")
  app "Sotelo Plus" sotelo-plus 8090 $(python3 -I "$T/read.py" "$T/plus.json" plus "$SITE")
fi
[ -n "$AUTO" ] && exit $((1 - OK))
echo "2 of 4: updates by themselves, every night at 5..."
install -m 755 "$0" /usr/local/sbin/casino-update
WHO=${SUDO_USER:-$(id -nu 1000 2>/dev/null)}
cat > /etc/systemd/system/casino-update.service <<END
[Unit]
Description=Newest Big Blind, Player Tracker and Sotelo Plus
After=network-online.target
[Service]
Type=oneshot
Environment=SUDO_USER=$WHO
ExecStart=/usr/local/sbin/casino-update --auto
StandardOutput=append:/var/log/casino-update.log
StandardError=append:/var/log/casino-update.log
END
cat > /etc/systemd/system/casino-update.timer <<END
[Unit]
Description=Look for new apps every night
[Timer]
OnCalendar=*-*-* 05:00:00
RandomizedDelaySec=300
[Install]
WantedBy=timers.target
END
systemctl daemon-reload && systemctl enable --now casino-update.timer >/dev/null 2>&1 && echo "   on" || { echo "   could not turn it on"; OK=0; }
echo "3 of 4: the clock..."
timedatectl set-timezone America/Los_Angeles 2>/dev/null; timedatectl set-ntp true 2>/dev/null && echo "   internet time, Pacific: $(date '+%-I:%M %p')" || { echo "   could not turn on internet time"; OK=0; }
echo "4 of 4: the address for the seat sensors..."
S=192.168.2.200; D=$(ip -o -4 addr show | awk '$4 ~ /^192\.168\.2\./ {print $2; exit}')
if [ -z "$D" ]; then echo "   this computer isn't on the 192.168.2 network, skipped"
elif ip -o -4 addr show | grep -q " $S/"; then echo "   already there"
elif ping -c2 -W1 "$S" >/dev/null 2>&1; then echo "   something else is using $S, skipped"; OK=0
else C=$(nmcli -g GENERAL.CONNECTION device show "$D" 2>/dev/null)
  if [ -n "$C" ] && nmcli connection modify "$C" +ipv4.addresses "$S/24" && ip addr add "$S/24" dev "$D"; then echo "   added"; else echo "   could not add it"; OK=0; fi; fi
up 8080 && echo "Big Blind is running." || { echo "Big Blind isn't answering."; OK=0; }
up 8070 && echo "Player Tracker is running." || { echo "Player Tracker isn't answering."; OK=0; }
[ "$OK" = 1 ] && echo "ALL DONE." || echo "NOT ALL DONE. Send Claude a picture of this."
