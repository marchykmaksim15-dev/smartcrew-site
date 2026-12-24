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
command -v git >/dev/null
command -v python3 >/dev/null
if ! id screwsite >/dev/null 2>&1; then
  useradd --system --home-dir /opt/screw-site --shell /usr/sbin/nologin screwsite
fi
install -d -m 755 /opt/screw-site /etc/screw-site /usr/local/libexec
install -d -o screwsite -g screwsite -m 755 /opt/screw-site/www /opt/screw-site/www/releases /opt/screw-site/git
cat >/usr/local/libexec/screw-site-update.py <<'PY'
#!/usr/bin/env python3
"""Pull and publish only static files. Never execute repository code."""
import os, re, subprocess, tarfile, tempfile, shutil, json
from pathlib import Path, PurePosixPath
BASE = Path("/opt/screw-site")
WEB = BASE / "www"
GIT = BASE / "git"
REPO = "https://github.com/marchykmaksim15-dev/smartcrew-site.git"
def git(*args):
    return subprocess.check_output(["git", "--git-dir", str(GIT), *args], text=True).strip()
if not (GIT / "HEAD").exists():
    subprocess.run(["git", "init", "--bare", str(GIT)], check=True)
git("-c", "credential.helper=", "fetch", "--depth=1", "--no-tags", REPO, "refs/heads/main")
sha = git("rev-parse", "FETCH_HEAD")
assert re.fullmatch(r"[a-f0-9]{40}", sha)
release = WEB / "releases" / sha
current = WEB / "current"
if current.is_symlink() and os.readlink(current) == f"releases/{sha}":
    print(f"Already deployed {sha}")
    raise SystemExit(0)
if not release.exists():
    tmp = Path(tempfile.mkdtemp(prefix=".incoming-", dir=WEB / "releases"))
    try:
        # Archive to an on-disk temp file; never expose raw repo or .git.
        with tempfile.TemporaryFile() as f:
            subprocess.run(["git", "--git-dir", str(GIT), "archive", sha], stdout=f, check=True)
            f.seek(0)
            with tarfile.open(fileobj=f, mode="r:") as t:
                selected = []
                for m in t:
                    p = PurePosixPath(m.name)
                    if not p.parts or p.is_absolute() or ".." in p.parts:
                        raise ValueError(f"Invalid path: {m.name}")
                    if p.parts[0] == "assets" or (len(p.parts) == 1 and re.fullmatch(r"[-a-zA-Z0-9_]+\.(html|css|js|xml|txt)", p.name)):
                        if not (m.isfile() or m.isdir()):
                            raise ValueError(f"Refusing non-static entry: {m.name}")
                        selected.append(m)
                t.extractall(tmp, members=selected, filter="data")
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
OnUnitInactiveSec=1min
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
