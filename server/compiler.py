"""One request per disposable Vercel Sandbox. Expected answers stay on the API."""
import json
import os
import resource
import signal
import subprocess
import sys
import tempfile
from pathlib import Path

TOOLS = {
    "python": ("main.py", None, ["/vercel/runtimes/python/bin/python3", "-I", "main.py"]),
    "c": ("main.c", ["gcc", "-std=gnu17", "-O2", "main.c", "-lm", "-o", "main"], ["./main"]),
    "cpp": ("main.cpp", ["g++", "-std=gnu++17", "-O2", "main.cpp", "-o", "main"], ["./main"]),
    "java": ("Main.java", ["javac", "-J-Xmx384m", "-proc:none", "Main.java"],
             ["java", "-Xmx256m", "-XX:ActiveProcessorCount=2", "-cp", ".", "Main"]),
}


def restrict(build):
    def limit(kind, size):
        resource.setrlimit(kind, (size, size))
    limit(resource.RLIMIT_CPU, 15 if build else 3)
    limit(resource.RLIMIT_FSIZE, 16 * 1024 * 1024 if build else 128 * 1024)
    limit(resource.RLIMIT_CORE, 0)
    limit(resource.RLIMIT_NOFILE, 128)
    limit(resource.RLIMIT_NPROC, 80)
    os.setgroups([])
    os.setgid(65534)
    os.setuid(65534)


def execute(args, directory, text="", build=False):
    with tempfile.TemporaryFile() as out, tempfile.TemporaryFile() as err:
        cmd = subprocess.Popen(args, cwd=directory, start_new_session=True,
                               stdin=subprocess.PIPE, stdout=out, stderr=err,
                               env={"PATH": "/usr/bin:/bin", "HOME": directory,
                                    "LANG": "C.UTF-8", "TMPDIR": directory},
                               preexec_fn=lambda: restrict(build))
        timeout = False
        try:
            cmd.communicate(text.encode(), timeout=17 if build else 3)
        except subprocess.TimeoutExpired:
            timeout = True
        finally:
            try:
                os.killpg(cmd.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            cmd.wait()
        out.seek(0)
        err.seek(0)
        data = out.read(100001)
        message = err.read(8192).decode(errors="replace")
        overflow = len(data) > 100000
        return dict(stdout=data[:100000].decode(errors="replace"),
                    stderr="Output limit exceeded" if overflow else message,
                    code=1 if overflow else cmd.returncode,
                    timedOut=timeout or cmd.returncode == -signal.SIGXCPU)


def judge(request):
    filename, compile_args, run_args = TOOLS[request["language"]]
    work = tempfile.mkdtemp(dir="/tmp")
    os.chown(work, 65534, 65534)
    Path(work, filename).write_text(request["code"], encoding="utf8")
    os.chmod(Path(work, filename), 0o644)
    if compile_args:
        result = execute(compile_args, work, build=True)
        if result["timedOut"]:
            return {"error": "Compilation timed out"}
        if result["code"]:
            return {"error": "Compile error:\n" + (result["stderr"] or result["stdout"])[:5000]}
    results = []
    for text in request["inputs"]:
        result = execute(run_args, work, text)
        results.append(result)
        if result["timedOut"]:
            results.extend(dict(stdout="", stderr="Skipped after timeout", code=1, timedOut=False)
                           for _ in request["inputs"][len(results):])
            break
    return {"results": results}


print(json.dumps(judge(json.load(sys.stdin))))
