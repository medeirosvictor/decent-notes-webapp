# Decent Notes Webapp

Serves the React web UI. Requires an external server to connect to.

## Build

```bash
docker build -t decent-notes-webapp .
```

## Run

```bash
docker run -d -p 5173:80 --env DN_SERVER=http://server:5050 decent-notes-webapp
```

Or use the included docker-compose:

```bash
# Edit .env first to set DN_SERVER
docker compose up -d
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DN_SERVER` | `http://localhost:5050` | Server API URL |

## Ports

- `80` - Web UI (mapped to host port 5173 by default)
