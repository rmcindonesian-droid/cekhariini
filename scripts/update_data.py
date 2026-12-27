#!/usr/bin/env python3
"""Perbarui data.json CekHariIni dari sumber resmi.

Sumber:
- Kurs JISDOR: Bank Indonesia (bi.go.id), halaman JISDOR + web service kurs BI.
- Harga emas: Logam Mulia PT Aneka Tambang (logammulia.com).

Prinsip aman: angka hanya diganti bila berhasil diambil DAN masuk akal
(kurs 10.000-30.000, emas 500 ribu-5 juta per gram). Bila sumber gagal
diakses atau format berubah, data lama dipertahankan beserta tanggalnya,
skrip tetap keluar 0 supaya jadwal harian tidak merah sia-sia.
"""
import json
import re
import sys
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
DATA = AKAR / "data.json"
WIB = timezone(timedelta(hours=7))
UA = {"User-Agent": "CekHariIni/1.0 (+https://cekhariini.my.id/tentang.html)"}


def ambil(url: str) -> str:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def angka_id(teks: str) -> float:
    """'18.442,00' -> 18442.0 ; '2.440.000' -> 2440000.0"""
    teks = teks.strip().replace(".", "").replace(",", ".")
    return float(teks)


def kurs_jisdor() -> tuple[float, str] | None:
    """Coba web service resmi BI dulu, lalu halaman JISDOR."""
    hari_ini = date.today()
    mulai = (hari_ini - timedelta(days=10)).isoformat()
    akhir = hari_ini.isoformat()
    url_ws = (
        "https://www.bi.go.id/biwebservice/wskursbi.asmx/getSubKursLokal3"
        f"?mts=USD&startdate={mulai}&enddate={akhir}"
    )
    try:
        xml = ambil(url_ws)
        # <Table><mts_subkurslokal>USD</...><beli_subkurslokal>..</...>
        # <jual_subkurslokal>..</...><tgl_subkurslokal>2026-12-23T..</...>
        beli = re.findall(r"<beli_subkurslokal>([\d.,]+)</beli_subkurslokal>", xml)
        jual = re.findall(r"<jual_subkurslokal>([\d.,]+)</jual_subkurslokal>", xml)
        tgl = re.findall(r"<tgl_subkurslokal>([\d-]+)", xml)
        if beli and jual and tgl:
            tengah = (angka_id(beli[-1]) + angka_id(jual[-1])) / 2
            if 10_000 <= tengah <= 30_000:
                return round(tengah), tgl[-1]
    except Exception as e:  # noqa: BLE001 - fail-safe disengaja
        print(f"web service BI gagal: {e}", file=sys.stderr)
    try:
        html = ambil("https://www.bi.go.id/id/statistik/informasi-kurs/jisdor/Default.aspx")
        m = re.search(r"JISDOR[^0-9]{0,200}?([\d]{2}\.[\d]{3}(?:,\d+)?)", html, re.S)
        if m:
            nilai = angka_id(m.group(1))
            if 10_000 <= nilai <= 30_000:
                return nilai, hari_ini.isoformat()
    except Exception as e:  # noqa: BLE001
        print(f"halaman JISDOR gagal: {e}", file=sys.stderr)
    return None


def harga_emas() -> tuple[float, float | None] | None:
    """Harga 1 gram + buyback dari halaman resmi Logam Mulia."""
    try:
        html = ambil("https://www.logammulia.com/id/harga-emas-hari-ini")
    except Exception as e:  # noqa: BLE001
        print(f"Logam Mulia gagal: {e}", file=sys.stderr)
        return None
    bersih = re.sub(r"<[^>]+>", " ", html)
    bersih = re.sub(r"\s+", " ", bersih)
    per_gram = None
    m = re.search(r"1\s*gr(?:am)?\b[^0-9]{0,60}?Rp?\s*([\d]{1,3}(?:\.[\d]{3})+)", bersih, re.I)
    if m:
        nilai = angka_id(m.group(1))
        if 500_000 <= nilai <= 5_000_000:
            per_gram = nilai
    buyback = None
    m = re.search(r"[Bb]uyback[^0-9]{0,80}?Rp?\s*([\d]{1,3}(?:\.[\d]{3})+)", bersih)
    if m:
        nilai = angka_id(m.group(1))
        if 500_000 <= nilai <= 5_000_000:
            buyback = nilai
    if per_gram is None:
        print("harga emas 1 gram tidak ketemu di halaman Logam Mulia", file=sys.stderr)
        return None
    return per_gram, buyback


def main() -> int:
    data = json.loads(DATA.read_text())
    berubah = False
    hari_ini = datetime.now(WIB).date().isoformat()

    hasil_kurs = kurs_jisdor()
    if hasil_kurs:
        nilai, tanggal = hasil_kurs
        if nilai != data["kurs"]["usd_idr"] or tanggal != data["kurs"]["tanggal"]:
            data["kurs"]["sebelumnya"] = data["kurs"]["usd_idr"]
            data["kurs"]["usd_idr"] = int(nilai)
            data["kurs"]["tanggal"] = tanggal
            berubah = True
            print(f"kurs diperbarui: {nilai} ({tanggal})")
    else:
        print("kurs: sumber resmi tidak terambil, data lama dipertahankan")

    hasil_emas = harga_emas()
    if hasil_emas:
        per_gram, buyback = hasil_emas
        if int(per_gram) != data["emas"]["per_gram"]:
            data["emas"]["sebelumnya_per_gram"] = data["emas"]["per_gram"]
            data["emas"]["per_gram"] = int(per_gram)
            data["emas"]["tanggal"] = hari_ini
            berubah = True
            print(f"emas diperbarui: {per_gram} ({hari_ini})")
        if buyback and int(buyback) != data["emas"]["buyback_per_gram"]:
            data["emas"]["buyback_per_gram"] = int(buyback)
            berubah = True
        if data["emas"]["tanggal"] != hari_ini:
            data["emas"]["tanggal"] = hari_ini
            berubah = True
    else:
        print("emas: sumber resmi tidak terambil, data lama dipertahankan")

    if berubah:
        data["diperbarui"] = datetime.now(WIB).isoformat(timespec="seconds")
        riwayat = [r for r in data.get("riwayat", []) if r["tanggal"] != hari_ini]
        riwayat.append({
            "tanggal": hari_ini,
            "usd_idr": data["kurs"]["usd_idr"],
            "emas_per_gram": data["emas"]["per_gram"],
        })
        data["riwayat"] = riwayat[-60:]
        DATA.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
        print("data.json ditulis ulang")
    else:
        print("tidak ada perubahan, data.json tidak disentuh")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
