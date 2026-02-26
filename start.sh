#!/bin/bash
# ─────────────────────────────────────────────
#  SQL Space Odyssey — Start Script
# ─────────────────────────────────────────────

set -e

# Navigate to project directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo ""
echo "🚀  SQL Space Odyssey"
echo "───────────────────────────────────────"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "📦  Installing dependencies..."
  npm install
  echo ""
fi

echo "🌌  Starting development server..."
echo "───────────────────────────────────────"
echo ""

npm run dev
