#!/bin/bash
set -e
cd "$(dirname "$0")"

PORT=8766

if command -v python3 >/dev/null 2>&1; then
  # If port 8766 is already serving, open it; otherwise start a fresh local server
  if ! lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
    echo "Starting Brain Racers Plus local server on http://127.0.0.1:$PORT ..."
    python3 serve.py $PORT >/dev/null 2>&1 &
    SERVER_PID=$!
    sleep 1
    trap "kill $SERVER_PID 2>/dev/null || true" EXIT
    open "http://127.0.0.1:$PORT"
    echo "Game opened in your browser! Keep this window open while playing (press Ctrl+C or close to stop)."
    wait $SERVER_PID
  else
    open "http://127.0.0.1:$PORT"
  fi
else
  open "index.html"
fi
