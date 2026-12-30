#!/bin/bash
# Starts Player Tracker (Linux). The first time, it also puts a Player Tracker icon on the desktop.
# Put there by the installer, it already runs in the background (a service): then this only opens it.
cd "$(dirname "$(readlink -f "$0")")" || exit 1
NODE="./runtime/linux/node"; chmod +x "$NODE" 2>/dev/null
DESK="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"; NAME="Player Tracker"; grep -qs '"demo":true' app/version.json && NAME="Big Blind"; PORT=8070; [ "$NAME" = "Big Blind" ] && PORT=8080; ICON="$DESK/$NAME.desktop"
SVC="$(basename "$PWD")"; TERM_=true; [ -f "/etc/systemd/system/$SVC.service" ] && TERM_=false
if [ -d "$DESK" ] && { ! grep -qsF "Path=$PWD" "$ICON" || ! grep -qsF "Terminal=$TERM_" "$ICON"; }; then
  printf '[Desktop Entry]\nType=Application\nName=%s\nPath=%s\nExec=bash "%s/start-linux.sh"\nIcon=%s/app/icon.svg\nTerminal=%s\n' "$NAME" "$PWD" "$PWD" "$PWD" "$TERM_" > "$ICON"
  [ "$NAME" = "Big Blind" ] && grep -qsF "Path=$PWD" "$DESK/Player Tracker.desktop" && rm -f "$DESK/Player Tracker.desktop"   # what it used to be called
  chmod +x "$ICON"; gio set "$ICON" metadata::trusted true 2>/dev/null; gio set -t string "$ICON" metadata::xfce-exe-checksum "$(sha256sum "$ICON" | cut -d' ' -f1)" 2>/dev/null
fi
if [ "$TERM_" = false ]; then
  systemctl is-active --quiet "$SVC" || pkexec systemctl restart "$SVC"
  for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do (exec 3<>/dev/tcp/127.0.0.1/$PORT) 2>/dev/null && break; sleep 1; done
  exec xdg-open http://localhost:$PORT/
fi
OPEN="--open"; DATA=(); [ -w . ] || DATA=(--data "$HOME/.local/share/$(basename "$PWD")")   # put there by the installer: this folder is locked, so the data goes in the person's own
while true; do
  "$NODE" --max-old-space-size=700 app/launch.mjs $OPEN "${DATA[@]}"; code=$?
  [ $code -eq 0 ] && exit 0
  if [ $code -eq 2 ] || [ $code -eq 3 ] || [ $code -eq 126 ] || [ $code -eq 127 ]; then [ $code -eq 3 ] || read -rp "$NAME couldn't start. Press Enter to close."; exit $code; fi
  [ $code -ge 129 ] && [ $code -ne 134 ] && [ $code -ne 137 ] && [ $code -ne 139 ] && exit 0
  echo "$NAME stopped. Starting it again..."; OPEN=""; sleep 2
done
