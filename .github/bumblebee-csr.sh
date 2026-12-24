#!/bin/bash
set -euo pipefail
umask 077
d=/opt/caddy/conf.d
test ! -e "$d/screw-origin.key"
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -subj /CN=screw.team -keyout "$d/screw-origin.key" -out /tmp/screw-origin.csr
cat /tmp/screw-origin.csr
