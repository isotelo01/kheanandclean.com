#!/bin/bash
# Big Blind on the server PC: keeps kheanandclean.com's Big Blind page open in its own browser window, so the test casinos never stop.
# Starts when the computer is signed in to. If the browser crashes it comes back; if you close the window it stays closed until you open it again.
URL="${BB_URL:-https://kheanandclean.com/inHouseEstimator/big-blind.html?server=1}"; HOST="$(printf %s "$URL" | cut -d/ -f3 | cut -d: -f1)"
HOME_="${XDG_DATA_HOME:-$HOME/.local/share}/big-blind"; mkdir -p "$HOME_/firefox" "$HOME_/chrome"
exec 9>"$HOME_/running"; flock -n 9 || { command -v wmctrl >/dev/null && wmctrl -a "Big Blind" || notify-send "Big Blind is already running" 2>/dev/null; exit 0; }
until getent hosts "$HOST" >/dev/null; do sleep 5; done   # the computer just turned on: wait for the internet
cat > "$HOME_/firefox/user.js" <<'P'
user_pref("browser.shell.checkDefaultBrowser", false);
user_pref("browser.aboutwelcome.enabled", false);
user_pref("datareporting.policy.dataSubmissionEnabled", false);
user_pref("browser.sessionstore.resume_from_crash", false);
user_pref("dom.timeout.enable_budget_timer_throttling", false);
user_pref("dom.min_background_timeout_value_without_budget_throttling", 1000);
user_pref("widget.windows.window_occlusion_tracking.enabled", false);
P
while true; do
  if B="$(command -v firefox)"; then "$B" --no-remote --profile "$HOME_/firefox" "$URL" 9>&-; code=$?
  elif B="$(command -v google-chrome || command -v chromium || command -v chromium-browser || command -v brave-browser)"; then
    "$B" --user-data-dir="$HOME_/chrome" --no-first-run --no-default-browser-check --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows $BB_FLAGS --app="$URL" 9>&-; code=$?
  else notify-send "Big Blind needs Firefox or Chrome" 2>/dev/null; exit 1; fi
  [ $code -eq 0 ] && exit 0
  sleep 10
done
