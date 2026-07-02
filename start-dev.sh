#!/bin/bash
cd /home/z/my-project
export NODE_OPTIONS="--max-old-space-size=1536"
while true; do
  echo "[$(date)] Starting dev server..."
  bun run dev > dev.log 2>&1
  echo "[$(date)] Dev server exited (code $?), restarting in 3s..."
  sleep 3
done
