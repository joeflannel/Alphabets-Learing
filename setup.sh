#!/usr/bin/env bash
set -euo pipefail

# Bash setup script for Alphabet Mind
# - Installs Node.js (prefers Homebrew on macOS, otherwise uses nvm LTS)
# - Installs dependencies
# - Builds the app
# - Serves the production build

cd "$(dirname "$0")"

need_node=1
if command -v node >/dev/null 2>&1; then
  ver=$(node -v | sed 's/^v//')
  major=${ver%%.*}
  if [ "${major}" -ge 18 ]; then
    need_node=0
  fi
fi

if [ "$need_node" -eq 1 ]; then
  printf '\nNode.js 18+ not found. Attempting automatic installation...\n'
  if [ "$(uname -s)" = "Darwin" ] && command -v brew >/dev/null 2>&1; then
    echo "Installing Node.js via Homebrew..."
    brew install node || brew install node@20 || true
  else
    echo "Installing Node.js LTS via nvm (no sudo required)..."
    export NVM_DIR="$HOME/.nvm"
    if [ ! -d "$NVM_DIR" ]; then
      curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
    fi
    # shellcheck disable=SC1090
    . "$NVM_DIR/nvm.sh"
    nvm install --lts
    nvm use --lts
  fi
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is still not available. Please install Node.js LTS from https://nodejs.org and re-run this script." >&2
  exit 1
fi

echo "Installing dependencies..."
npm install --no-fund --no-audit

echo "Building production bundle..."
npm run build --silent

echo "Starting local server (http://localhost:4173)..."
npm run serve:dist


