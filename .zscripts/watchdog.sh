#!/bin/bash
# Watchdog: keeps the Next.js dev server alive.
# If the server stops responding, kills it and restarts via dev.sh.
cd /home/z/my-project
LOG=/home/z/my-project/.zscripts/watchdog.log
HEALTH_URL="http://localhost:3000/"

while true; do
  # Check if server responds within 8 seconds
  CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 8 "$HEALTH_URL" 2>/dev/null)
  if [ "$CODE" != "200" ]; then
    echo "[$(date)] Server unhealthy (HTTP $CODE), restarting..." >> "$LOG"
    # Kill any stale processes
    pkill -9 -f "next-server" 2>/dev/null
    pkill -9 -f "next dev" 2>/dev/null
    pkill -9 -f "bun run dev" 2>/dev/null
    sleep 3
    # Clear cache if corrupted
    rm -rf .next
    # Restart via the proper sandbox script
    nohup bash .zscripts/dev.sh > .zscripts/dev-launch.log 2>&1 < /dev/null &
    disown
    echo "[$(date)] Restarted dev.sh, waiting 25s..." >> "$LOG"
    sleep 25
  else
    # Server healthy — short sleep before next check
    sleep 15
  fi
done
