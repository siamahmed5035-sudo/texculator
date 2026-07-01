#!/bin/bash
cd /home/z/my-project
while true; do
  CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 8 http://localhost:3000/ 2>/dev/null)
  if [ "$CODE" != "200" ]; then
    pkill -9 -f "next-server" 2>/dev/null
    pkill -9 -f "next dev" 2>/dev/null
    sleep 3
    nohup bun run dev > dev.log 2>&1 &
    sleep 15
  fi
  if [ -n "$(git status --short 2>/dev/null)" ]; then
    git add -A 2>/dev/null
    git commit -m "auto-save: $(date '+%Y-%m-%d %H:%M:%S')" --no-verify 2>/dev/null
  fi
  sleep 30
done
