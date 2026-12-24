#!/bin/bash
set -euo pipefail
f=/opt/caddy/conf.d/screw-site.caddy
test -f "$f"
grep -q 'screw-origin.pem' "$f"
cp -n "$f" /opt/caddy/conf.d/screw-site.origin-backup
cat > "$f" <<'CADDY'
screw.team, www.screw.team {
  tls /etc/caddy/conf.d/screw-origin.pem /etc/caddy/conf.d/screw-origin.key {
    force_automate
    issuer acme {
      dir https://acme-v02.api.letsencrypt.org/directory
      disable_tlsalpn_challenge
    }
  }
  reverse_proxy screw-site-static:8080
}
CADDY
if ! docker exec caddy-caddy-1 caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile || ! docker exec caddy-caddy-1 caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile; then
  cp /opt/caddy/conf.d/screw-site.origin-backup "$f"
  exit 1
fi
echo 'Certificate automation enabled for SCREW only. Cloudflare certificate remains loaded.'
