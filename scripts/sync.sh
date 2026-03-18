#!/bin/bash
# Mission Control Sync - Shell wrapper for Moltbot cron
# Run: ./scripts/sync.sh

cd "$(dirname "$0")/.." || exit 1

# Check if Convex is running
if ! curl -s http://127.0.0.1:3211/health > /dev/null 2>&1; then
  echo "⚠️ Convex backend not running. Start with: npm run dev"
  exit 1
fi

# Run the sync
npx tsx scripts/sync.ts

# Return status
exit $?
