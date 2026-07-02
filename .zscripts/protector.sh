#!/bin/bash
# ============================================================================
#  TEXULATOR — Guardian / Auto-save / Crash-recovery
# ============================================================================
#  Runs forever in the background. Every 30 seconds it:
#    1. Checks the dev server on :3000 — restarts it if down.
#    2. Auto-commits any uncommitted changes to git (so work is never lost).
#
#  Started by:  nohup .zscripts/protector.sh > .zscripts/protector.log 2>&1 &
#  Stop:        pkill -f protector.sh
# ============================================================================
cd /home/z/my-project

PROTECT_LOG=".zscripts/protector.log"
GUARD_PID=".zscripts/protector.pid"

# Write our own PID so we can detect if another instance is already running
if [ -f "$GUARD_PID" ]; then
  EXISTING=$(cat "$GUARD_PID" 2>/dev/null)
  if [ -n "$EXISTING" ] && kill -0 "$EXISTING" 2>/dev/null; then
    echo "$(date '+%F %T') [guard] another protector is already running (pid $EXISTING), exiting." >> "$PROTECT_LOG"
    exit 0
  fi
fi
echo $$ > "$GUARD_PID"

echo "$(date '+%F %T') [guard] TEXULATOR protector started (pid $$)" >> "$PROTECT_LOG"

while true; do
  # ---- 1. Dev server health check ----
  CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 8 http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" != "200" ]; then
    echo "$(date '+%F %T') [guard] dev server down (http=$CODE) — restarting..." >> "$PROTECT_LOG"
    pkill -9 -f "next-server" 2>/dev/null
    pkill -9 -f "next dev" 2>/dev/null
    pkill -9 -f "bun run dev" 2>/dev/null
    sleep 3
    nohup bun run dev > dev.log 2>&1 &
    echo "$(date '+%F %T') [guard] dev server restart issued (pid $!)" >> "$PROTECT_LOG"
    sleep 20
  fi

  # ---- 2. Auto-commit uncommitted work ----
  if [ -n "$(git status --short 2>/dev/null)" ]; then
    git add -A 2>/dev/null
    git commit -m "auto-save: $(date '+%Y-%m-%d %H:%M:%S')" --no-verify 2>/dev/null
    echo "$(date '+%F %T') [guard] auto-commit done" >> "$PROTECT_LOG"
  fi

  sleep 30
done
