#!/bin/bash
# Starts Player Tracker (Linux). The first time, it also puts a Player Tracker icon on the desktop.
cd "$(dirname "$(readlink -f "$0")")" || exit 1
NODE="./runtime/linux/node"; chmod +x "$NODE" 2>/dev/null
DESK="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"; ICON="$DESK/Player Tracker.desktop"
if [ -d "$DESK" ] && ! grep -qsF "Path=$PWD" "$ICON"; then
  printf '[Desktop Entry]\nType=Application\nName=Player Tracker\nPath=%s\nExec=bash "%s/start-linux.sh"\nIcon=%s/app/icon.svg\nTerminal=true\n' "$PWD" "$PWD" "$PWD" > "$ICON"
  chmod +x "$ICON"; gio set "$ICON" metadata::trusted true 2>/dev/null; gio set -t string "$ICON" metadata::xfce-exe-checksum "$(sha256sum "$ICON" | cut -d' ' -f1)" 2>/dev/null
fi
OPEN="--open"; DATA=(); [ -w . ] || DATA=(--data "$HOME/.local/share/$(basename "$PWD")")   # put there by the installer: this folder is locked, so the data goes in the person's own
while true; do
  "$NODE" --max-old-space-size=700 app/server.js $OPEN "${DATA[@]}"; code=$?
  [ $code -eq 0 ] && exit 0
  if [ $code -eq 2 ] || [ $code -eq 3 ] || [ $code -eq 126 ] || [ $code -eq 127 ]; then [ $code -eq 3 ] || read -rp "Player Tracker couldn't start. Press Enter to close."; exit $code; fi
  [ $code -ge 129 ] && [ $code -ne 134 ] && [ $code -ne 137 ] && [ $code -ne 139 ] && exit 0
  echo "Player Tracker stopped. Starting it again..."; OPEN=""; sleep 2
done
