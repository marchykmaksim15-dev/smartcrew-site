#!/bin/bash
set -euo pipefail
docker container inspect screw-site-static >/dev/null
docker stop screw-site-static
docker rename screw-site-static screw-site-static-disabled
docker run -d --name screw-site-static --network edge --restart unless-stopped \
  --memory 256m --cpus 1 --pids-limit 96 --read-only --user 65534:65534 \
  --cap-drop ALL --cap-add NET_BIND_SERVICE --security-opt no-new-privileges \
  --tmpfs /tmp:rw,nosuid,noexec,size=16m,mode=1777 \
  --tmpfs /data:rw,nosuid,noexec,size=16m,mode=1777 \
  --tmpfs /config:rw,nosuid,noexec,size=16m,mode=1777 \
  --mount type=bind,src=/opt/screw-site/www,dst=/site,readonly \
  --mount type=bind,src=/etc/screw-site/Caddyfile,dst=/etc/caddy/Caddyfile,readonly \
  caddy:2-alpine caddy run --config /etc/caddy/Caddyfile --adapter caddyfile

sleep 2
docker logs --tail 8 screw-site-static
docker exec caddy-caddy-1 wget -qO- http://screw-site-static:8080/version.json
