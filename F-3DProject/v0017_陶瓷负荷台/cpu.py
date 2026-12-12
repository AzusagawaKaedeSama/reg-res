"""Keep production renders at low priority and respect the shared resource guard."""
import os
import re
from pathlib import Path


def isolate():
    import studio

    if hasattr(os, "sched_setaffinity"):
        cores = sorted(os.sched_getaffinity(0))
        os.sched_setaffinity(0, cores[:8])
    if hasattr(os, "nice"):
        os.nice(6)
    if Path("/proc/meminfo").exists():
        normal = studio.state

        def available():
            value = re.search(r"MemAvailable:\s*(\d+)", Path("/proc/meminfo").read_text())
            return value is not None and int(value[1]) > 7 * 1024**2 and normal()

        studio.state = available
    studio.free()
