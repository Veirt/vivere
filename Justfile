default: dev

# Dev via portless named URLs (https://vivere.localhost) when installed;
# falls back to plain ports (3000 / 8080) otherwise.
dev:
    #!/usr/bin/env bash
    set -euo pipefail
    if command -v portless >/dev/null 2>&1; then
        exec just portless
    fi
    exec just dev-plain

dev-plain:
    #!/usr/bin/env bash
    set -euo pipefail
    trap 'kill 0' EXIT INT TERM
    just frontend &
    just backend &
    wait

frontend:
    bun run --cwd web dev

backend:
    wgo -file '\.go$' go run ./cmd/vivere-api

# Named URLs via Vercel Labs portless (npm i -g portless):
#   https://vivere.localhost        web dev server
#   https://api.vivere.localhost    Go API
# In a linked git worktree, portless prefixes the branch label
# (e.g. https://fix-ui.vivere.localhost), and the recipe derives
# hostnames from `portless get` so CORS and VITE_API_ORIGIN match.
portless:
    #!/usr/bin/env bash
    set -euo pipefail
    trap 'kill 0' EXIT INT TERM
    web_host=$(portless get vivere --json | jq -r .hostname)
    api_host=$(portless get api.vivere --json | jq -r .hostname)
    VITE_API_ORIGIN="https://$api_host" \
        portless run --force --prefix '' --name "$web_host" -- \
        bun run --cwd web dev --port {PORT} &
    portless run --force --prefix '' --name "$api_host" -- \
        wgo -file '\.go$' go run ./cmd/vivere-api -cors-origin "https://$web_host" &
    wait

check:
    test -z "$(gofmt -l cmd internal)"
    go vet ./...
    go test -race -count=1 ./...
    bun run --cwd web check

test:
    go test -race -count=1 ./...
    bun run --cwd web test

lint:
    go vet ./...
    bun run --cwd web lint

fmt:
    gofmt -w cmd internal
    bun run --cwd web fmt

build:
    go build ./...
    bun run --cwd web build
