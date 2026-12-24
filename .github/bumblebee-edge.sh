#!/bin/bash
set -euo pipefail
d=/opt/caddy/conf.d
test ! -e "$d/screw-site.caddy"
test -f "$d/screw-origin.key"
cat >"$d/screw-origin.pem" <<'PEM'
-----BEGIN CERTIFICATE-----
MIID1zCCAr+gAwIBAgIUPQQjOVyR6gZ7QUOISYBjOB+/HoQwDQYJKoZIhvcNAQEL
BQAwgYsxCzAJBgNVBAYTAlVTMRkwFwYDVQQKExBDbG91ZEZsYXJlLCBJbmMuMTQw
MgYDVQQLEytDbG91ZEZsYXJlIE9yaWdpbiBTU0wgQ2VydGlmaWNhdGUgQXV0aG9y
aXR5MRYwFAYDVQQHEw1TYW4gRnJhbmNpc2NvMRMwEQYDVQQIEwpDYWxpZm9ybmlh
MB4XDTI2MTIyNDEzMTIwMFoXDTQxMTIyMDEzMTIwMFowYjEZMBcGA1UEChMQQ2xv
dWRGbGFyZSwgSW5jLjEdMBsGA1UECxMUQ2xvdWRGbGFyZSBPcmlnaW4gQ0ExJjAk
BgNVBAMTHUNsb3VkRmxhcmUgT3JpZ2luIENlcnRpZmljYXRlMFkwEwYHKoZIzj0C
AQYIKoZIzj0DAQcDQgAEdB780d+fLhUKdwWq5hcQlr5rlTqbPENWK0IOJThSOyx1
e5//HS0uYvyjwkuI0dlntYIOWqdrurjVkQj3u2Mf8qOCASQwggEgMA4GA1UdDwEB
/wQEAwIFoDAdBgNVHSUEFjAUBggrBgEFBQcDAgYIKwYBBQUHAwEwDAYDVR0TAQH/
BAIwADAdBgNVHQ4EFgQUQyxh9m1oMujoFReq5ekGc62wKMcwHwYDVR0jBBgwFoAU
JOhTV118NECHqeuU27rhFnj8KaQwQAYIKwYBBQUHAQEENDAyMDAGCCsGAQUFBzAB
hiRodHRwOi8vb2NzcC5jbG91ZGZsYXJlLmNvbS9vcmlnaW5fY2EwJQYDVR0RBB4w
HIIKc2NyZXcudGVhbYIOd3d3LnNjcmV3LnRlYW0wOAYDVR0fBDEwLzAtoCugKYYn
aHR0cDovL2NybC5jbG91ZGZsYXJlLmNvbS9vcmlnaW5fY2EuY3JsMA0GCSqGSIb3
DQEBCwUAA4IBAQCb6g2iF6Ce6mvRaZ33HLVAE3XhhjUpzaP9m0h6ih3TbKIUF6Tr
L34nM/xVXZPo4jOponKMSgsNdVr9OXfbN//oNLI/1bCy052m83ieNS9TtAiXpVQW
WDhZSEZVva97tb6ZhweIhPfJL9kT0XgyM3a87bXWdPCRjhTrI+RMHH2dIctwB3AS
y0xd3eBblD0+HuNqyTGvPEIR+GJSPVkyIieM//awq+sALhniF7tu1nQvQLH9SfpH
xz0yLgL8qka4QJc7sH9TyE1AFmKlCKODoj8E8yBMetojoIttQydm+f2/PPfUU5ni
qCcjJwWAvllyanliKzAqUPVZmTQGdHh8+Tmp
-----END CERTIFICATE-----
PEM
chmod 644 "$d/screw-origin.pem"
cmp <(openssl x509 -in "$d/screw-origin.pem" -pubkey -noout) <(openssl pkey -in "$d/screw-origin.key" -pubout)
openssl x509 -in "$d/screw-origin.pem" -checkhost screw.team -noout
openssl x509 -in "$d/screw-origin.pem" -checkhost www.screw.team -noout
curl -fsSL --proto '=https' -o /tmp/cloudflare-origin-rsa.pem https://developers.cloudflare.com/ssl/static/origin_ca_rsa_root.pem
openssl verify -CAfile /tmp/cloudflare-origin-rsa.pem "$d/screw-origin.pem"
cat >"$d/screw-site.caddy" <<'CADDY'
screw.team, www.screw.team {
  tls /etc/caddy/conf.d/screw-origin.pem /etc/caddy/conf.d/screw-origin.key
  reverse_proxy screw-site-static:8080
}
CADDY
if ! docker exec caddy-caddy-1 caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile || ! docker exec caddy-caddy-1 caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile; then
  mv "$d/screw-site.caddy" "$d/screw-site.caddy.disabled"
  exit 1
fi
for h in screw.team www.screw.team; do
  for p in /version.json / /adaptive-funnel /gamification /inbox-ads; do
    curl -fsS --cacert /tmp/cloudflare-origin-rsa.pem --resolve "$h:443:127.0.0.1" -o /dev/null -w "%{http_code} $h$p\n" "https://$h$p"
  done
done
curl -fsS --cacert /tmp/cloudflare-origin-rsa.pem --resolve screw.team:443:127.0.0.1 https://screw.team/version.json
