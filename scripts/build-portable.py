import hashlib
import os
import struct
import subprocess
import sys
import time
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REL_DIR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "release")
UNPACKED = os.path.join(REL_DIR, "win-unpacked")
OUT_EXE = os.path.join(REL_DIR, "Ares Hero.exe")
STUB_EXE = os.path.join(REL_DIR, "launcher-stub.exe")
ZIP_PATH = os.path.join(REL_DIR, "payload.zip")
CS_PATH = os.path.join(ROOT, "electron", "launcher.cs")
ICON_PATH = os.path.join(ROOT, "electron", "icon.ico")
CSC = r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"

if not os.path.isdir(UNPACKED):
    sys.exit("Missing release/win-unpacked. Run electron-builder --win dir first.")

t0 = time.time()
print("1. Compiling native C# fast launcher stub...")
cmd = [
    CSC,
    "/nologo",
    "/optimize+",
    "/target:winexe",
    "/platform:x64",
    f"/win32icon:{ICON_PATH}",
    "/r:System.dll",
    "/r:System.Drawing.dll",
    "/r:System.Windows.Forms.dll",
    "/r:System.IO.Compression.dll",
    "/r:System.IO.Compression.FileSystem.dll",
    f"/out:{STUB_EXE}",
    CS_PATH,
]
res = subprocess.run(cmd, capture_output=True, text=True)
if res.returncode != 0:
    print(res.stdout)
    print(res.stderr)
    sys.exit(res.returncode)

print("2. Building fast-extract ZIP payload...")
# Already-compressed files (.asar holds ogg/jpg, plus .pak is small) - store .asar for blazing fast extract,
# deflate DLLs/EXEs at level 1 (fast compress + >400MB/s extract!)
hasher = hashlib.sha256()
count = 0
with zipfile.ZipFile(ZIP_PATH, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=1) as zf:
    for dirpath, _, filenames in os.walk(UNPACKED):
        for fn in sorted(filenames):
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, UNPACKED).replace("\\", "/")
            ext = os.path.splitext(fn)[1].lower()
            comp = zipfile.ZIP_STORED if ext in (".asar", ".ogg", ".jpg", ".png") else zipfile.ZIP_DEFLATED
            zf.write(full, rel, compress_type=comp)
            st = os.stat(full)
            hasher.update(f"{rel}:{st.st_size}:{int(st.st_mtime)}".encode())
            count += 1

build_hash = hasher.hexdigest()[:16].encode("ascii")
print(f"   Packed {count} files, hash={build_hash.decode()}, zip={os.path.getsize(ZIP_PATH)/1048576:.1f} MB")

print("3. Assembling portable Ares Hero.exe...")
with open(STUB_EXE, "rb") as f:
    stub_bytes = f.read()

zip_offset = len(stub_bytes)
footer = struct.pack("<Q", zip_offset) + build_hash + b"ARESZIP1"
assert len(footer) == 32

with open(OUT_EXE, "wb") as out:
    out.write(stub_bytes)
    with open(ZIP_PATH, "rb") as zf:
        while True:
            chunk = zf.read(4 * 1024 * 1024)
            if not chunk:
                break
            out.write(chunk)
    out.write(footer)

os.remove(STUB_EXE)
os.remove(ZIP_PATH)
print(f"Done in {time.time() - t0:.1f}s -> {OUT_EXE} ({os.path.getsize(OUT_EXE)/1048576:.2f} MB)")
