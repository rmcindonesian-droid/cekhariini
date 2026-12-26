#!/usr/bin/env python3
"""Ambil lowongan kerja dari rumah dari Jobicy public API (tanpa key).
Syarat Jobicy: kredit jelas + link ke sumber, tombol lamar ke URL jobicy.com.
Filter hanya geo yang bisa dilamar dari Indonesia: anywhere/worldwide/asia/apac/indonesia.
Jalan harian via GitHub Actions, hasil lowongan.json di root repo.
"""
import json, urllib.request, urllib.parse, datetime, pathlib, sys

API = "https://jobicy.com/api/jobs?count=100&geo=anywhere,apac"
OK = ("anywhere", "worldwide", "asia", "apac", "indonesia", "southeast asia")
OUT = pathlib.Path(__file__).resolve().parent.parent / "lowongan.json"

def ambil(url):
    req = urllib.request.Request(url, headers={"User-Agent": "CekHariIni/1.0 (+https://cekhariini.my.id/lowongan-kerja.html)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)

data = ambil(API)
semua = list(data.get("jobs", []))
cursor = data.get("nextCursor")
for _ in range(2):  # maks 3 halaman, cukup buat 30 lolos filter
    if not cursor or sum(1 for j in semua if any(k in (j.get("jobGeo") or "").lower() for k in OK)) >= 30:
        break
    d = ambil(API + "&cursor=" + urllib.parse.quote(cursor))
    semua += d.get("jobs", []); cursor = d.get("nextCursor")

jobs = []
for j in semua:
    geo = (j.get("jobGeo") or "").strip()
    if not any(k in geo.lower() for k in OK):
        continue
    if not (j.get("url") or "").startswith("https://jobicy.com/"):
        continue
    jobs.append({
        "judul": j.get("jobTitle", "").strip().replace("Remote", "Online").replace("remote", "online"),
        "perusahaan": j.get("companyName", "").strip(),
        "geo": geo,
        "tipe": ", ".join(j.get("jobType") or []),
        "level": j.get("jobLevel", ""),
        "industri": ", ".join(j.get("jobIndustry") or []),
        "tanggal": (j.get("pubDate") or "")[:10],
        "url": j["url"],
        "sumber": "Jobicy",
    })
    if len(jobs) >= 30:
        break

if not jobs:
    print("Tidak ada lowongan lolos filter; file lama dipertahankan."); sys.exit(0)

out = {
    "diperbarui": datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(timespec="seconds"),
    "sumber": "Jobicy",
    "sumber_url": "https://jobicy.com",
    "atribusi": data.get("friendlyNotice", ""),
    "jumlah": len(jobs),
    "lowongan": jobs,
}
OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"{len(jobs)} lowongan ditulis ke {OUT}")
