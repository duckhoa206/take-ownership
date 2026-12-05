import argparse
from collections.abc import Callable
import os
from pathlib import Path
import signal
import socket
import subprocess
import sys
import time
from urllib.error import URLError
from urllib.request import ProxyHandler, build_opener


ROOT = Path(__file__).resolve().parent.parent
BACKEND_ENV_FILE = ROOT / "backend" / ".env"
HOST = "127.0.0.1"


def wait_for_api(process: subprocess.Popen, url: str, stopping: Callable[[], bool]) -> bool:
    deadline = time.monotonic() + 20
    opener = build_opener(ProxyHandler({}))
    while not stopping() and time.monotonic() < deadline and process.poll() is None:
        try:
            with opener.open(f"{url}/api/products", timeout=0.25) as response:
                if response.status == 200:
                    return True
        except (URLError, TimeoutError):
            time.sleep(0.1)
    if stopping():
        return False
    raise RuntimeError("FastAPI did not start. Check the backend output above.")


def main() -> int:
    parser = argparse.ArgumentParser(description="Start Take Ownership locally.")
    parser.add_argument("--port", type=int, default=os.getenv("TAKE_OWNERSHIP_WEB_PORT", "5173"))
    parser.add_argument("--api-port", type=int, default=os.getenv("TAKE_OWNERSHIP_API_PORT", "8000"))
    args = parser.parse_args()
    if args.port == args.api_port or not all(1 <= port <= 65535 for port in (args.port, args.api_port)):
        parser.error("Frontend and API need two different ports in 1–65535.")
    api_url = f"http://{HOST}:{args.api_port}"
    frontend_env = dict(os.environ, TAKE_OWNERSHIP_API_URL=api_url)
    frontend_env.pop("GEMINI_API_KEY", None)
    frontend_env.pop("GEMINI_MODEL", None)

    stop_requested = False

    def request_stop(_signal: int, _frame: object) -> None:
        nonlocal stop_requested
        stop_requested = True

    signal.signal(signal.SIGINT, request_stop)
    signal.signal(signal.SIGTERM, request_stop)
    processes: list[subprocess.Popen] = []
    try:
        with socket.socket() as probe:
            if os.name == "nt":
                probe.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
            else:
                probe.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            probe.bind((HOST, args.api_port))
        api_command = [
            sys.executable, "-m", "uvicorn", "backend.app.main:app",
            "--host", HOST, "--port", str(args.api_port),
        ]
        if BACKEND_ENV_FILE.is_file():
            api_command.extend(["--env-file", str(BACKEND_ENV_FILE)])
        processes.append(subprocess.Popen(api_command, cwd=ROOT))
        if not wait_for_api(processes[0], api_url, lambda: stop_requested):
            return 0
        processes.append(subprocess.Popen([
            "node", str(ROOT / "node_modules" / "vite" / "bin" / "vite.js"),
            "--host", HOST, "--port", str(args.port), "--strictPort",
        ], cwd=ROOT / "frontend", env=frontend_env))

        while not stop_requested:
            for process in processes:
                status = process.poll()
                if status is not None:
                    return status
            time.sleep(0.1)
        return 0
    except (OSError, RuntimeError) as error:
        print(error, file=sys.stderr)
        return 1
    finally:
        for process in processes:
            if process.poll() is None:
                process.terminate()
        for process in processes:
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()


if __name__ == "__main__":
    raise SystemExit(main())
