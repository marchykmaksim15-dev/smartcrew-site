#!/bin/bash
set -euo pipefail
c=caddy-caddy-1
f=/opt/caddy/conf.d/screw-site.caddy
test -f "$f"
grep -q 'screw-origin.pem' "$f"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
docker exec "$c" caddy adapt --config /etc/caddy/Caddyfile --adapter caddyfile > "$tmp/original.json"
python3 - "$tmp/original.json" "$tmp/prepare.json" <<'PY'
import json, sys
d=json.load(open(sys.argv[1]))
tls=d.setdefault('apps',{}).setdefault('tls',{})
names=['screw.team','www.screw.team']
certs=tls.setdefault('certificates',{})
certs['automate']=list(dict.fromkeys(certs.get('automate',[])+names))
policies=tls.setdefault('automation',{}).setdefault('policies',[])
policies.insert(0,{'subjects':names,'issuers':[{'module':'acme','ca':'https://acme-v02.api.letsencrypt.org/directory','challenges':{'tls-alpn':{'disabled':True}}}]})
json.dump(d,open(sys.argv[2],'w'))
PY
docker cp "$tmp/prepare.json" "$c:/tmp/screw-direct.json"
docker exec "$c" caddy validate --config /tmp/screw-direct.json
docker exec "$c" caddy reload --config /tmp/screw-direct.json
echo 'SCREW public certificate requested; on-disk configuration unchanged.'
