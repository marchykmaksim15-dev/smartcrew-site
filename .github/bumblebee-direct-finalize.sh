#!/bin/bash
set -euo pipefail
c=caddy-caddy-1
f=/opt/caddy/conf.d/screw-site.caddy
b=/opt/caddy/conf.d/screw-site.origin-backup
store=/data/caddy/certificates/acme-v02.api.letsencrypt.org-directory
for d in screw.team www.screw.team; do
  docker exec "$c" test -s "$store/$d/$d.crt"
  docker exec "$c" cat "$store/$d/$d.crt" | openssl x509 -noout -issuer -dates
done
test -f "$b"
grep -q 'screw-origin.pem' "$b"
rollback() {
  cp "$b" "$f"
  docker exec "$c" caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
}
trap rollback ERR
cat > "$f" <<'CADDY'
screw.team {
  tls {
    issuer acme {
      dir https://acme-v02.api.letsencrypt.org/directory
    }
  }
  reverse_proxy screw-site-static:8080
}
www.screw.team {
  tls {
    issuer acme {
      dir https://acme-v02.api.letsencrypt.org/directory
    }
  }
  redir https://screw.team{uri} permanent
}
CADDY
docker exec "$c" caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
docker exec "$c" caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
for d in screw.team www.screw.team; do
  curl --noproxy '*' --resolve screw.team:443:135.106.172.10 --resolve www.screw.team:443:135.106.172.10 -fsSL --max-time 15 "https://$d/version.json"
  echo
done
trap - ERR
echo 'Both domains passed direct HTTPS verification.'
