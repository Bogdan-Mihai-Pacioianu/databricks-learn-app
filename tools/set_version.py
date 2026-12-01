# Schimbă versiunea în manifestul binar (AXML) și în android/gradle.properties (2.10.0):
#   python3 tools/set_version.py app/AndroidManifest.xml 2.10.0 12063
# versionName e un șir în pool-ul de șiruri (UTF-16 sau UTF-8); dacă noua valoare are altă lungime, pool-ul
# se reconstruiește: offseturile șirurilor de după ea se mută, pool-ul se aliniază la 4 octeți, iar mărimea
# pool-ului și a fișierului se actualizează. versionCode e un întreg în atributul elementului <manifest>.
# Elementele XML referă șirurile prin index, nu prin offset, deci restul fișierului rămâne valid.
# La final, rezultatul e recitit cu tools/apk_version.py.
import os, re, struct, subprocess, sys

path, name, code = sys.argv[1], sys.argv[2], int(sys.argv[3])
if not re.fullmatch(r"\d+\.\d+\.\d+", name):
    sys.exit("versiunea trebuie să fie de forma X.Y.Z")
d = bytearray(open(path, "rb").read())
if struct.unpack("<HHI", d[:8])[0] != 3:
    sys.exit("nu e un fișier AXML")
POOL = 8
typ, hsz, size, count, styles, flags, start, sstart = struct.unpack("<HHIIIIII", d[POOL:POOL + 28])
if typ != 1 or styles:
    sys.exit("pool de șiruri neașteptat (tip %d, %d stiluri)" % (typ, styles))
utf8 = bool(flags & 0x100)
offs = list(struct.unpack("<%dI" % count, d[POOL + hsz:POOL + hsz + 4 * count]))


def read(i):
    p = POOL + start + offs[i]
    if utf8:
        p += 1 if d[p] < 0x80 else 2  # lungimea în caractere
        n = d[p] if d[p] < 0x80 else ((d[p] & 0x7F) << 8 | d[p + 1])
        p += 1 if d[p] < 0x80 else 2
        return d[p:p + n].decode("utf-8"), p + n + 1
    n = struct.unpack("<H", d[p:p + 2])[0]
    return d[p + 2:p + 2 + 2 * n].decode("utf-16-le"), p + 2 + 2 * n + 2


def encode(s):
    if utf8:
        b = s.encode("utf-8")
        if len(s) >= 0x80 or len(b) >= 0x80:
            sys.exit("șir prea lung pentru acest editor")
        return bytes([len(s), len(b)]) + b + b"\x00"
    return struct.pack("<H", len(s)) + s.encode("utf-16-le") + b"\x00\x00"


strings = [read(i)[0] for i in range(count)]
# atributul versionName al elementului <manifest> dă indexul șirului de înlocuit; versionCode, întregul
want = {strings.index(n): n for n in ("versionName", "versionCode")}
found, p = {}, POOL + size
while p < len(d):
    ctype, _, csize = struct.unpack("<HHI", d[p:p + 8])
    if ctype == 0x0102:
        for a in range(struct.unpack("<H", d[p + 28:p + 30])[0]):
            q = p + 36 + 20 * a
            attr = struct.unpack("<I", d[q + 4:q + 8])[0]
            if attr in want:
                found[want[attr]] = q
    p += csize
if set(found) != {"versionName", "versionCode"}:
    sys.exit("nu găsesc versionName și versionCode")
q = found["versionCode"]
if d[q + 15] != 0x10:
    sys.exit("versionCode nu e un întreg")
d[q + 16:q + 20] = struct.pack("<I", code)
idx = struct.unpack("<I", d[found["versionName"] + 8:found["versionName"] + 12])[0]
if sum(1 for o in offs if o == offs[idx]) != 1:
    sys.exit("șirul versiunii e folosit și de alte intrări")
old, old_end = read(idx)
a, b = POOL + start + offs[idx], old_end
new = encode(name)
delta = len(new) - (b - a)
d[a:b] = new
# offseturile șirurilor de după cel modificat
for i in range(count):
    if offs[i] > offs[idx]:
        offs[i] += delta
d[POOL + hsz:POOL + hsz + 4 * count] = struct.pack("<%dI" % count, *offs)
# alinierea pool-ului la 4 octeți: se scoate umplutura veche și se pune cea nouă la capătul pool-ului
pool_end = POOL + size + delta
content_end = max(read(i)[1] for i in range(count))
pad = (-(content_end - POOL)) % 4
d[content_end:pool_end] = b"\x00" * pad
size = content_end - POOL + pad
d[POOL + 4:POOL + 8] = struct.pack("<I", size)
d[4:8] = struct.pack("<I", len(d))
open(path, "wb").write(d)

tool = os.path.join(os.path.dirname(os.path.abspath(__file__)), "apk_version.py")
got = subprocess.run([sys.executable, tool, path], capture_output=True, text=True).stdout.strip()
got_code = subprocess.run([sys.executable, tool, path, "code"], capture_output=True, text=True).stdout.strip()
if got != name or got_code != str(code):
    sys.exit("verificarea a eșuat: %s / %s" % (got, got_code))
gp = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "android", "gradle.properties")
t = open(gp, encoding="utf-8").read()
t = re.sub(r"(?m)^appVersionName=.*$", "appVersionName=" + name, t)
t = re.sub(r"(?m)^appVersionCode=.*$", "appVersionCode=%d" % code, t)
open(gp, "w", encoding="utf-8").write(t)
print("%s: %s → %s (versionCode %d); android/gradle.properties actualizat" % (path, old, name, code))
