"""Launch both FastAPI backend (port 8000) and Vite React frontend (port 5173) together."""

from __future__ import annotations

import shutil
import signal
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    npm_bin = shutil.which("npm.cmd") or shutil.which("npm")
    if not npm_bin:
        print("Error: npm executable not found on PATH.", file=sys.stderr)
        return 1

    print("\nStarting SoundPulse Full-Stack Dev Server...")
    print("  -> Frontend (React + Vite):  http://localhost:5173")
    print("  -> Backend  (FastAPI):       http://127.0.0.1:8000\n")

    backend_proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "backend.main:app", "--reload", "--host", "127.0.0.1", "--port", "8000"],
        cwd=str(ROOT),
    )
    frontend_proc = subprocess.Popen(
        [npm_bin, "--prefix", "frontend", "run", "dev"],
        cwd=str(ROOT),
    )

    def shutdown(*_: object) -> None:
        for proc in (frontend_proc, backend_proc):
            if proc.poll() is None:
                proc.terminate()

    signal.signal(signal.SIGINT, shutdown)
    signal.signal(signal.SIGTERM, shutdown)

    try:
        while True:
            b_code = backend_proc.poll()
            f_code = frontend_proc.poll()
            if b_code is not None or f_code is not None:
                shutdown()
                return b_code if b_code is not None else (f_code or 0)
            time.sleep(0.4)
    except KeyboardInterrupt:
        shutdown()
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
