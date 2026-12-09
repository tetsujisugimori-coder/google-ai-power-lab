"""Build the Windows review ZIP from recorded Git blobs."""
from hashlib import sha256
from pathlib import Path
from subprocess import check_output
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import argparse
import json


def git(*args):
    return check_output(["git", *args])


def written(zip_file, name, data):
    info = ZipInfo(name)
    info.create_system = 0
    info.compress_type = ZIP_DEFLATED
    zip_file.writestr(info, data)


def make_package(revision, destination, phase2=False):
    head = git("rev-parse", "--verify", revision + "^{commit}").decode().strip()
    tree = git("rev-parse", head + "^{tree}").decode().strip()
    selected = [
        "START.cmd", "portal", "research/device-trials.md",
        "benchmarks/fixtures", "benchmarks/protocol.md", "reports/phase1.md",
    ]
    if phase2:
        selected.extend([
            "research/phase2-device-trials.md", "research/remote-probe.ps1", "research/phase2-official.md",
            "research/workspace-trial.md", "evidence/phase1.md", "evidence/phase2.md", "reports/phase2.md",
            "handoffs/phase2.md", "benchmarks/phase2.md", "benchmarks/api", "benchmarks/fare.mjs", "docs/preservation.md", "docs/handoff.md",
        ])
    paths = git("ls-tree", "-rz", "--name-only", head, "--", *selected).decode().strip("\0").split("\0")
    manifest = {"head": head, "tree": tree, "files": []}
    with ZipFile(destination, "x") as package:
        for path in paths:
            content = git("show", f"{head}:{path}")
            if path == "START.cmd":
                content = content.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
            written(package, path, content)
            manifest["files"].append({"path": path, "bytes": len(content), "sha256": sha256(content).hexdigest()})
        written(package, "MANIFEST.json", (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode())
    with ZipFile(destination) as package:
        if package.testzip() is not None:
            raise ValueError("ZIP CRC verification failed")
        for entry in manifest["files"]:
            readback = package.read(entry["path"])
            if len(readback) != entry["bytes"] or sha256(readback).hexdigest() != entry["sha256"]:
                raise ValueError(f"Manifest verification failed for {entry['path']}")
    print(f"{destination.name} {destination.stat().st_size} bytes SHA-256 {sha256(destination.read_bytes()).hexdigest()}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("revision")
    parser.add_argument("destination", type=Path)
    parser.add_argument("--phase2", action="store_true", help="Include the second-phase guides and experiments")
    arguments = parser.parse_args()
    make_package(arguments.revision, arguments.destination, phase2=arguments.phase2)
