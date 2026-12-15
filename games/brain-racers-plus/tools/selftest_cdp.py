"""Minimal Chrome DevTools client (Python stdlib only).

Connects to an already-running headless Chrome on port 9333, opens the game with
?selftest=<scenario>, prints every "[selftest] ..." console line and page exception,
then saves a screenshot. Normally run through tools/selftest.sh, which starts Chrome.

usage: python3 selftest_cdp.py <scenario> <out.png> [timeout_s] [extra_query] [game_port]
"""
import base64, json, os, socket, struct, sys, time, urllib.request

scenario, shot = sys.argv[1], sys.argv[2]
limit = float(sys.argv[3]) if len(sys.argv) > 3 else 30
extra = sys.argv[4] if len(sys.argv) > 4 else ""
game_port = sys.argv[5] if len(sys.argv) > 5 else "8766"
port = 9333
last_err = None
try:
    for _ in range(100):
        try:
            tabs = json.load(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(f"http://127.0.0.1:{port}/json", timeout=3))
            page = [t for t in tabs if t["type"] == "page"][0]
            break
        except Exception as e:
            last_err = e
            time.sleep(0.2)
    else:
        print("could not reach Chrome DevTools on port 9333:", repr(last_err)); sys.exit(1)
    url = page["webSocketDebuggerUrl"]
    host_port, path = url[len("ws://"):].split("/", 1)
    h, p = host_port.split(":")
    s = socket.create_connection((h, int(p)))
    key = base64.b64encode(os.urandom(16)).decode()
    s.send(f"GET /{path} HTTP/1.1\r\nHost: {host_port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n".encode())
    buf = b""
    while b"\r\n\r\n" not in buf:
        buf += s.recv(4096)
    rest = buf.split(b"\r\n\r\n", 1)[1]

    def send(obj):
        data = json.dumps(obj).encode()
        hdr = bytearray([0x81])
        n = len(data)
        if n < 126: hdr.append(0x80 | n)
        elif n < 65536: hdr += bytes([0x80 | 126]) + struct.pack(">H", n)
        else: hdr += bytes([0x80 | 127]) + struct.pack(">Q", n)
        mask = os.urandom(4)
        s.send(bytes(hdr) + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

    def recv_exact(n):
        nonlocal_buf = recv_exact.buf
        while len(nonlocal_buf) < n:
            chunk = s.recv(65536)
            if not chunk: raise EOFError
            nonlocal_buf += chunk
        out, recv_exact.buf = nonlocal_buf[:n], nonlocal_buf[n:]
        return out
    recv_exact.buf = rest

    def recv():
        msg = b""
        while True:
            b1, b2 = recv_exact(2)
            n = b2 & 0x7F
            if n == 126: n = struct.unpack(">H", recv_exact(2))[0]
            elif n == 127: n = struct.unpack(">Q", recv_exact(8))[0]
            msg += recv_exact(n)
            if b1 & 0x80: return json.loads(msg)

    mid = [0]
    def call(method, params=None):
        mid[0] += 1
        send({"id": mid[0], "method": method, "params": params or {}})
        return mid[0]

    call("Runtime.enable"); call("Page.enable")
    # Chrome windows cannot be narrower than ~500px, so emulate the exact viewport instead
    if os.environ.get("W") and os.environ.get("H"):
        width, height = int(os.environ["W"]), int(os.environ["H"])
        call("Emulation.setDeviceMetricsOverride", {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": width < 600})
    call("Page.navigate", {"url": f"http://127.0.0.1:{game_port}/index.html?selftest={scenario}{extra}"})
    s.settimeout(1.0)
    start = time.time(); done = False
    while time.time() - start < limit and not done:
        try:
            m = recv()
        except socket.timeout:
            continue
        if m.get("method") == "Runtime.consoleAPICalled":
            text = " ".join(str(a.get("value", a.get("description", ""))) for a in m["params"]["args"])
            if "AudioContext" not in text: print(text)
            if "[selftest] DONE" in text: done = True
        elif m.get("method") == "Runtime.exceptionThrown":
            d = m["params"]["exceptionDetails"]
            print("EXCEPTION:", d.get("exception", {}).get("description", d.get("text")))
    s.settimeout(10)
    cid = call("Page.captureScreenshot", {"format": "png"})
    while True:
        m = recv()
        if m.get("id") == cid:
            open(shot, "wb").write(base64.b64decode(m["result"]["data"]))
            break
    if not done:
        print("TIMEOUT waiting for DONE")
        sys.exit(2)
except (OSError, EOFError) as err:
    print("DevTools connection error:", err)
    sys.exit(1)
