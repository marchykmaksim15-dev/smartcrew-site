#!/usr/bin/env bash
# One-time bootstrap for the isolated SCREW static origin on Bumblebee.
# Does NOT edit the shared edge Caddy configuration or DNS.
set -euo pipefail
test "$(id -u)" = 0
docker network inspect edge >/dev/null
docker image inspect caddy:2-alpine >/dev/null
if docker container inspect screw-site-static >/dev/null 2>&1 || test -e /opt/screw-site || test -e /etc/screw-site; then
  echo 'SCREW already exists; refusing to overwrite.' >&2; exit 1
fi
command -v python3 >/dev/null
if ! id screwsite >/dev/null 2>&1; then
  useradd --system --home-dir /opt/screw-site --shell /usr/sbin/nologin screwsite
fi
install -d -m 755 /opt/screw-site /etc/screw-site /usr/local/libexec
install -d -o screwsite -g screwsite -m 755 /opt/screw-site/www /opt/screw-site/www/releases
cat >/usr/local/libexec/screw-site-update.py <<'PY'
#!/usr/bin/env python3
"""Pull and publish only static files. Never execute repository code."""
import os, re, stat, tempfile, shutil, json, zipfile, urllib.request
from pathlib import Path, PurePosixPath
BASE = Path("/opt/screw-site")
WEB = BASE / "www"
REPO = "https://github.com/marchykmaksim15-dev/smartcrew-site.git"
def request(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent":"SCREW-Bumblebee-deployer","Accept":"application/vnd.github+json"}), timeout=35)
with request("https://api.github.com/repos/marchykmaksim15-dev/smartcrew-site/commits/main") as r:
    sha = json.load(r)["sha"]
assert re.fullmatch(r"[a-f0-9]{40}", sha)
release = WEB / "releases" / sha
current = WEB / "current"
if current.is_symlink() and os.readlink(current) == f"releases/{sha}":
    print(f"Already deployed {sha}")
    raise SystemExit(0)
if not release.exists():
    tmp = Path(tempfile.mkdtemp(prefix=".incoming-", dir=WEB / "releases"))
    try:
        # Download an immutable ZIP archive by SHA; copy only allowed static entries.
        with tempfile.TemporaryFile() as f:
            with request("https://codeload.github.com/marchykmaksim15-dev/smartcrew-site/zip/"+sha) as r:
                shutil.copyfileobj(r, f)
            f.seek(0)
            with zipfile.ZipFile(f) as z:
                for m in z.infolist():
                    raw = PurePosixPath(m.filename)
                    if len(raw.parts) < 2:
                        continue
                    p = PurePosixPath(*raw.parts[1:])
                    if raw.is_absolute() or ".." in raw.parts:
                        raise ValueError(f"Invalid path: {m.filename}")
                    if not (p.parts[0] == "assets" or (len(p.parts) == 1 and re.fullmatch(r"[-a-zA-Z0-9_]+\.(html|css|js|xml|txt)", p.name))):
                        continue
                    mode = m.external_attr >> 16
                    if stat.S_ISLNK(mode):
                        raise ValueError(f"Refusing symlink: {m.filename}")
                    target = tmp.joinpath(*p.parts)
                    if m.is_dir():
                        target.mkdir(parents=True, exist_ok=True)
                    else:
                        target.parent.mkdir(parents=True, exist_ok=True)
                        with z.open(m) as src, target.open("wb") as dst:
                            shutil.copyfileobj(src, dst)
        for path in ["index.html", "adaptive-funnel.html", "af-dark.css", "af-landing.js", "404.html", "assets"]:
            if not (tmp / path).exists():
                raise RuntimeError(f"Missing required file {path}")
        (tmp / "version.json").write_text(json.dumps({"sha":sha})+"\n", encoding="utf-8")
        tmp.chmod(0o755)
        tmp.rename(release)
    except BaseException:
        shutil.rmtree(tmp, ignore_errors=True)
        raise
link = WEB / ".next"
if link.is_symlink():
    link.unlink()
link.symlink_to(f"releases/{sha}")
os.replace(link, current)
print(f"Published {sha}")
PY
chmod 755 /usr/local/libexec/screw-site-update.py
cat >/etc/screw-site/Caddyfile <<'CADDY'
{
  auto_https off
  admin off
}
:8080 {
  root * /site/current
  encode zstd gzip
  @legacy path /direct-reach /direct-reach.html
  redir @legacy /inbox-ads permanent
  header {
    Referrer-Policy strict-origin-when-cross-origin
    X-Content-Type-Options nosniff
    X-Frame-Options SAMEORIGIN
    Permissions-Policy "camera=(), microphone=(), geolocation=()"
    Cache-Control "public, max-age=0, must-revalidate"
  }
  @assets path /assets/*
  header @assets Cache-Control "public, max-age=86400, must-revalidate"
  try_files {path} {path}.html {path}/index.html =404
  file_server
  handle_errors {
    @404 expression {http.error.status_code} == 404
    rewrite @404 /404.html
    file_server
  }
}
CADDY
cat >/etc/systemd/system/screw-site-update.service <<'UNIT'
[Unit]
Description=Publish SCREW website from public GitHub main
After=network-online.target
Wants=network-online.target
[Service]
Type=oneshot
User=screwsite
Group=screwsite
Environment=HOME=/opt/screw-site
Environment=GIT_TERMINAL_PROMPT=0
ExecStart=/usr/bin/python3 /usr/local/libexec/screw-site-update.py
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/opt/screw-site/git /opt/screw-site/www
TimeoutStartSec=120
UNIT
cat >/etc/systemd/system/screw-site-update.timer <<'UNIT'
[Unit]
Description=Check SCREW main for new releases
[Timer]
OnBootSec=2min
OnUnitInactiveSec=3min
AccuracySec=15s
Unit=screw-site-update.service
[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl start screw-site-update.service
test -f /opt/screw-site/www/current/index.html
docker run --rm --network none --read-only --tmpfs /tmp --tmpfs /data --tmpfs /config \
  -v /etc/screw-site/Caddyfile:/etc/caddy/Caddyfile:ro caddy:2-alpine \
  caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
docker run -d --name screw-site-static --network edge --restart unless-stopped \
  --memory 256m --cpus 1 --pids-limit 96 --read-only --user 65534:65534 \
  --cap-drop ALL --security-opt no-new-privileges \
  --tmpfs /tmp:rw,nosuid,noexec,size=16m,mode=1777 \
  --tmpfs /data:rw,nosuid,noexec,size=16m,mode=1777 \
  --tmpfs /config:rw,nosuid,noexec,size=16m,mode=1777 \
  --mount type=bind,src=/opt/screw-site/www,dst=/site,readonly \
  --mount type=bind,src=/etc/screw-site/Caddyfile,dst=/etc/caddy/Caddyfile,readonly \
  caddy:2-alpine caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
systemctl enable --now screw-site-update.timer
echo "SCREW origin ready (only inside Docker edge network)."
cat /opt/screw-site/www/current/version.json
