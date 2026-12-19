"""Takes the entries of the Chuon Nath dictionary out of the Buddhist Institute's "Khmer Dictionary v2.0" (2009), where
they are plain text among the program's resources: one entry a line, its ten fields separated by ",,,". Writes them as
tab-separated lines: id, sense id, headword, part of speech, origin, pronunciation, definition, and three more.

python -I chuon-nath-v20.py <KhmerDictionary2.exe, as unpacked from the installer> <chuon-nath-v20.tsv>"""
import struct, sys, re

def number(b, p):
    v = s = 0
    while True:
        c = b[p]; p += 1; v |= (c & 0x7F) << s; s += 7
        if c < 0x80: return v, p

def strings(d):
    """name -> text, for every string of every set of resources in the program."""
    out, start = {}, 0
    while (i := d.find(b"\xce\xca\xef\xbe", start)) >= 0:
        start = i + 4
        try:
            b = d[i:i + struct.unpack_from("<I", d, i - 4)[0]]
            p = 12 + struct.unpack_from("<i", b, 8)[0]
            _, n, kinds = struct.unpack_from("<iii", b, p); p += 12
            for _ in range(kinds): k, p = number(b, p); p += k
            p += -p % 8 + 8 * n
            data = struct.unpack_from("<i", b, p)[0]; p += 4
            for _ in range(n):
                k, p = number(b, p); name = b[p:p + k].decode("utf-16le"); p += k
                q = data + struct.unpack_from("<i", b, p)[0]; p += 4
                kind, q = number(b, q)
                if kind == 1: k, q = number(b, q); out[name] = b[q:q + k].decode("utf8")
        except (struct.error, IndexError, UnicodeDecodeError): pass
    return out

res = strings(open(sys.argv[1], "rb").read())
parts = sorted((int(m[1]), t) for name, t in res.items() if (m := re.fullmatch(r"kd(\d+)", name)))
rows = [line.replace("\t", " ").split(",,,") for _, t in parts for line in t.splitlines() if line.count(",,,") >= 6]
with open(sys.argv[2], "w", encoding="utf8", newline="\n") as f:
    for r in rows: f.write("\t".join(x.strip("\r") for x in r) + "\n")
print(len(rows), "entries from", len(parts), "parts")
