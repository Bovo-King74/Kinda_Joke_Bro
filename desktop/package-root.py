"""Create the offline macOS launcher in the private checkout from the signed Electron build."""
import ctypes
import hashlib
import os
from pathlib import Path
import plistlib
import shutil
import subprocess
import sys
import tempfile

source = Path(sys.argv[1]).resolve()
root = Path(__file__).resolve().parents[1]
destination = root / source.name
with tempfile.TemporaryDirectory(dir=root / "build") as temp:
    stage = Path(temp)
    bundle = stage / source.name
    contents = bundle / "Contents"
    resources = contents / "Resources"
    binaries = contents / "MacOS"
    resources.mkdir(parents=True)
    binaries.mkdir()
    with (source / "Contents/Info.plist").open("rb") as file:
        original = plistlib.load(file)
    name = original["CFBundleExecutable"]
    info = {key: original[key] for key in ("CFBundleName", "CFBundleExecutable", "CFBundleVersion",
            "CFBundleShortVersionString", "CFBundlePackageType", "LSMinimumSystemVersion")}
    info.update(CFBundleIdentifier="it.kjb.oikia.launcher", CFBundleIconFile="Oikia.icns")
    (contents / "Info.plist").write_bytes(plistlib.dumps(info))
    shutil.copyfile(root / "desktop/Oikia.icns", resources / "Oikia.icns")
    shutil.copyfile(root / "desktop/repo-launcher.sh", resources / "launch.sh")
    subprocess.run(["clang", "-arch", "arm64", "-Os", str(root / "desktop/repo-launcher.c"),
                    "-o", str(binaries / name)], check=True)
    archive = stage / "game.zip"
    subprocess.run(["ditto", "-c", "-k", "--keepParent", str(source), str(archive)], check=True)
    digest = hashlib.sha256()
    with archive.open("rb") as file:
        for index, chunk in enumerate(iter(lambda: file.read(48 * 1024 * 1024), b"")):
            digest.update(chunk)
            (resources / f"game.part-{index:03d}").write_bytes(chunk)
    (resources / "game.sha256").write_text(digest.hexdigest() + "\n")
    subprocess.run(["codesign", "--force", "--sign", "-", str(bundle)], check=True)
    subprocess.run(["codesign", "--verify", "--deep", "--strict", str(bundle)], check=True)
    if destination.exists():
        libc = ctypes.CDLL(None, use_errno=True)
        if libc.renamex_np(os.fsencode(bundle), os.fsencode(destination), 2):
            raise OSError(ctypes.get_errno(), "Scambio del bundle fallito")
    else:
        bundle.rename(destination)
print(destination)
