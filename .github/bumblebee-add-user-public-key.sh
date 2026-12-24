#!/bin/bash
set -euo pipefail
test "$#" -eq 1
[[ "$1" =~ ^[A-Za-z0-9+/=]+$ ]]
user=mirtestov
home=$(getent passwd "$user" | cut -d: -f6)
test "$home" = /home/mirtestov
key="ssh-ed25519 $1 maxim-bumblebee"
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
printf '%s\n' "$key" > "$tmp"
ssh-keygen -lf "$tmp"
install -d -m 700 -o "$user" -g "$user" "$home/.ssh"
f="$home/.ssh/authorized_keys"
if test -f "$f"; then
  cp -pn "$f" "$home/.ssh/authorized_keys.screw-backup" || true
else
  touch "$f"
fi
if ! grep -Fq "$1" "$f"; then
  printf '\n%s\n' "$key" >> "$f"
fi
chown "$user:$user" "$f"
chmod 600 "$f"
echo 'Verified public key installed; existing keys and sudo permissions retained.'
