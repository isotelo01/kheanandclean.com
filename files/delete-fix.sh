#!/bin/bash
# Sotelo Plus says "That drive won't let Sotelo Plus delete": finds out why, and fixes it when that's safe. Deletes nothing. Changes only who may
# change the movie and music folders that were added to Sotelo Plus. Safe to run again.
[ "$(id -u)" = 0 ] || exec sudo bash "$0" "$@"
U=${SUDO_USER:-$(id -nu 1000)}; [ "$U" = root ] && U=$(id -nu 1000); H=$(getent passwd "$U" | cut -d: -f6); C=${CONF:-$(ls "$H"/.local/share/sotelo-plus/config.json "$H"/.sotelo-plus/config.json 2>/dev/null | head -1)}
[ -f "$C" ] || C=$(find "$H" -maxdepth 5 -name config.json -path '*otelo*' 2>/dev/null | head -1)
[ -f "$C" ] || { echo "Couldn't find Sotelo Plus's settings. Send Claude a picture of this."; exit 1; }
OK=1; N=0
while IFS= read -r -d '' F; do
  case "$F" in "$H"/*) continue;; /media/?*/?*|/mnt/?*|/run/media/?*/?*) ;; *) [ -n "$TEST" ] || continue;; esac
  N=$((N+1)); echo "Folder: $F"
  [ -d "$F" ] || { echo "   not there. Is the drive on?"; OK=0; continue; }
  read -r DEV TYPE OPT < <(findmnt -n -o SOURCE,FSTYPE,OPTIONS -T "$F"); echo "   drive $DEV, $TYPE"
  case ",$OPT," in *,ro,*)
    echo "   the drive is locked (look only)"
    if dmesg 2>/dev/null | grep -iE "I/O error|EXT4-fs error|critical medium" | grep -q "$(basename "$DEV")"; then echo "   the drive has been giving ERRORS, so I left it alone. Copy off what matters first."; OK=0; continue; fi
    mount -o remount,rw "$DEV" 2>/dev/null; case ",$(findmnt -n -o OPTIONS -T "$F")," in *,ro,*) echo "   could not unlock it"; OK=0; continue;; *) echo "   unlocked";; esac;; esac
  if runuser -u "$U" -- find "$F" -type d ! -writable -print -quit 2>/dev/null | grep -q . || ! runuser -u "$U" -- find "$F" -type d >/dev/null 2>&1; then
    echo "   the folders belong to: $(stat -c %U "$F"), and $U can't change all of them"
    case "$TYPE" in ext2|ext3|ext4|xfs|btrfs|overlay|f2fs) chown -R -h "$U": "$F" && runuser -u "$U" -- chmod -R u+rwX "$F" 2>/dev/null; echo "   now they belong to $U";; *) echo "   this kind of drive can't be changed this way"; OK=0; continue;; esac; fi
  # The same thing Sotelo Plus does, with a made-up file: in a song's folder, then over to the trash folder.
  S=$(find "$F" -type f -iname '*.mp3' -not -path '*/.sotelo-trash/*' -print -quit); D=$(dirname "${S:-$F/x}")
  if runuser -u "$U" -- sh -c 'mkdir -p "$2/.sotelo-trash" && : > "$1/.sp-test" && mv "$1/.sp-test" "$2/.sotelo-trash/.sp-test" && rm "$2/.sotelo-trash/.sp-test"' x "$D" "$F"; then echo "   deleting works now"; else echo "   still can't delete"; OK=0; fi
done < <(python3 -I -c 'import json,sys
for f in json.load(open(sys.argv[1])).get("folders") or []: sys.stdout.write(f+"\0")' "$C")
[ "$N" = 0 ] && { echo "No folders on another drive."; OK=0; }
[ "$OK" = 1 ] && echo "DELETING IS FIXED." || echo "NOT FIXED. Send Claude a picture of this."
