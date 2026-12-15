#!/usr/bin/env python3
"""Local server for Brain Racers Plus.

`python3 -m http.server` only queues 5 connections. The browser loads almost 30 files at once,
so it sometimes drops a script and the game breaks. This server queues 128.
usage: python3 serve.py [port]
"""
import functools
import http.server
import os
import sys


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8766
    root = os.path.dirname(os.path.abspath(__file__))
    handler = functools.partial(QuietHandler, directory=root)
    with Server(("127.0.0.1", port), handler) as httpd:
        print(f"Brain Racers Plus running at http://127.0.0.1:{port}  (Ctrl+C to stop)")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
