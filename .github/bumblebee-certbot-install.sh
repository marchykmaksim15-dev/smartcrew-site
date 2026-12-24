#!/bin/bash
set -euo pipefail
c=caddy-caddy-1
dir=/opt/caddy/conf.d
f=$dir/screw-site.caddy
lineage=/etc/letsencrypt/live/screw.team
test -s "$lineage/fullchain.pem"
test -s "$lineage/privkey.pem"
openssl x509 -in "$lineage/fullchain.pem" -noout -issuer -dates -ext subjectAltName
openssl x509 -in "$lineage/fullchain.pem" -noout -checkhost screw.team
openssl x509 -in "$lineage/fullchain.pem" -noout -checkhost www.screw.team
grep -q 'screw-origin.pem' "$f"
cp -a "$f" "$dir/screw-site.pre-certbot-backup"
rollback() {
  cp -a "$dir/screw-site.pre-certbot-backup" "$f"
  docker exec "$c" caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
}
trap rollback ERR
install -m 644 "$lineage/fullchain.pem" "$dir/screw-public.pem"
install -m 600 "$lineage/privkey.pem" "$dir/screw-public.key"
cat > "$f" <<'CADDY'
screw.team {
  tls /etc/caddy/conf.d/screw-public.pem /etc/caddy/conf.d/screw-public.key
  reverse_proxy screw-site-static:8080
}
www.screw.team {
  tls /etc/caddy/conf.d/screw-public.pem /etc/caddy/conf.d/screw-public.key
  redir https://screw.team{uri} permanent
}
CADDY
docker exec "$c" caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
docker exec "$c" caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
for d in screw.team www.screw.team; do
  curl --noproxy '*' --resolve screw.team:443:135.106.172.10 --resolve www.screw.team:443:135.106.172.10 -fsSL --max-time 15 "https://$d/version.json"
  echo
done
mkdir -p /etc/letsencrypt/renewal-hooks/deploy
cat > /etc/letsencrypt/renewal-hooks/deploy/35-screw-caddy <<'HOOK'
#!/bin/bash
set -euo pipefail
[[ "${RENEWED_LINEAGE:-}" == /etc/letsencrypt/live/screw.team ]] || exit 0
dir=/opt/caddy/conf.d
install -m 644 "$RENEWED_LINEAGE/fullchain.pem" "$dir/screw-public.pem.next"
install -m 600 "$RENEWED_LINEAGE/privkey.pem" "$dir/screw-public.key.next"
mv -f "$dir/screw-public.pem.next" "$dir/screw-public.pem"
mv -f "$dir/screw-public.key.next" "$dir/screw-public.key"
docker exec caddy-caddy-1 caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
docker exec caddy-caddy-1 caddy reload --force --config /etc/caddy/Caddyfile --adapter caddyfile
HOOK
chmod 700 /etc/letsencrypt/renewal-hooks/deploy/35-screw-caddy
systemctl enable --now certbot.timer
trap - ERR
echo 'Direct HTTPS verified; Certbot deploy hook and renewal timer installed.'
