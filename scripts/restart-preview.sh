#!/usr/bin/env bash
# Local helper for checking the site during development (Git Bash):
# stops any server on port 3100, rebuilds, and starts the built site there.
cd "$(dirname "$0")/.."
pid=$(netstat -ano | grep ':3100 .*LISTENING' | awk '{print $5}' | head -1)
[ -n "$pid" ] && taskkill //PID "$pid" //F > /dev/null 2>&1
npm run build > /tmp/next-build.log 2>&1 || { tail -40 /tmp/next-build.log; exit 1; }
nohup npx next start -p 3100 > /tmp/next-start.log 2>&1 &
for i in $(seq 1 40); do curl -s -o /dev/null http://localhost:3100/ && exit 0; sleep 1; done
echo "server did not start"; exit 1
