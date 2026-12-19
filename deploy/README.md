# Deploy

repolis.dev runs on one machine with Docker, published through a Cloudflare
Tunnel (`repolis-arx`, ingress `repolis.dev` -> `http://frontend:80`).

After every push to main that passes CI, the `publish` job in
`.github/workflows/ci.yml` pushes `ghcr.io/repolis/repolis-backend:main` and
`ghcr.io/repolis/repolis-web:main`. The host pulls them itself; nothing
connects to it.

```
/srv/repolis/
  compose.yml   this directory's compose.yml
  update.sh     this directory's update.sh, run by cron every 5 minutes
  update.log    one line per update
  .env          from .env.example; TUNNEL_TOKEN from the tunnel
```

Cron: `*/5 * * * * /srv/repolis/update.sh >> /srv/repolis/update.log 2>&1`

Remove: drop the cron line, `docker compose down -v --rmi all`, then
`rm -rf /srv/repolis`.
