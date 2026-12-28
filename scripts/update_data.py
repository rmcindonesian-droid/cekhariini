#!/usr/bin/env python3
"""Perbarui data.json CekHariIni.

Akar basi 2026-12-28 (terbukti): skrip lama selalu gagal diam-diam lalu
keluar 0, workflow hijau tapi data tidak berubah.
1. Web service BI mengembalikan angka desimal titik ("18355.76") dan baris
   terbaru di AWAL; parser lama membuang titik (jadi 1.835.576, di luar
   rentang wajar) dan mengambil baris TERAKHIR (paling lama).
2. Regex halaman JISDOR lama berhenti di digit tanggal tabel, tidak pernah
   sampai ke nilai kurs.
3. logammulia.com menjawab 403 untuk IP datacenter (runner GitHub termasuk).

Perbaikan:
- Kurs: parse tabel JISDOR resmi BI (tanggal + Rp nilai, baris pertama =
  terbaru). Web service hanya cadangan dengan parse desimal yang benar dan
  baris bertanggal paling baru; tengah beli/jual = JISDOR hari kerja
  sebelumnya, jadi tanggalnya digeser mundur 1 hari kerja tidak dilakukan —
  cadangan ini hanya dipakai bila tabel gagal dan nilainya beda dari data.
- Emas: coba logammulia.com dulu; bila 403/gagal, cadangan API publik
  gratis logam-mulia-api (sumber hargaemas-com, harga Antam butik) dengan
  recordedDate hari ini. Angka hanya diterima bila masuk akal dan tanggal
  rekam tidak lebih lama dari data yang ada.
- Tanggal emas ikut hari ambil walau harga sama.
- Bila dua-duanya gagal DAN data sudah basi (kurs >4 hari / emas >1 hari),
  keluar 1 supaya workflow merah terlihat, bukan hijau palsu.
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
BULAN = {n: i + 1 for i, n in enumerate(
    ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli",
     "Agustus", "September", "Oktober", "November", "Desember"])}


def ambil(url: str) -> str:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def angka_id(teks: str) -> float:
    """'18.458,00' -> 18458.0 ; '2.442.000' -> 2442000.0"""
    return float(teks.strip().replace(".", "").replace(",", "."))


def kurs_jisdor() -> tuple[float, str] | None:
    try:
        html = ambil("https://www.bi.go.id/id/statistik/informasi-kurs/jisdor/Default.aspx")
        m = re.search(
            r"(\d{1,2})\s+(" + "|".join(BULAN) + r")\s+(\d{4})\s*</td>\s*"
            r"<td[^>]*>\s*Rp\s*([\d.]+,\d+)", html)
        if m:
            tgl = date(int(m.group(3)), BULAN[m.group(2)], int(m.group(1)))
            nilai = angka_id(m.group(4))
            if 10_000 <= nilai <= 30_000:
                return nilai, tgl.isoformat()
        print("tabel JISDOR tidak ke-parse", file=sys.stderr)
    except Exception as e:  # noqa: BLE001
        print(f"halaman JISDOR gagal: {e}", file=sys.stderr)
    # Cadangan web service BI: angka desimal titik, ambil tanggal paling baru.
    try:
        hari_ini = datetime.now(WIB).date()
        mulai = (hari_ini - timedelta(days=10)).isoformat()
        xml = ambil(
            "https://www.bi.go.id/biwebservice/wskursbi.asmx/getSubKursLokal3"
            f"?mts=USD&startdate={mulai}&enddate={hari_ini.isoformat()}")
        baris = re.findall(
            r"<beli_subkurslokal>([\d.]+)</beli_subkurslokal>\s*"
            r"<jual_subkurslokal>([\d.]+)</jual_subkurslokal>\s*"
            r"<tgl_subkurslokal>([\d-]+)", xml)
        if baris:
            beli, jual, tgl = max(baris, key=lambda b: b[2])
            tengah = (float(beli) + float(jual)) / 2
            if 10_000 <= tengah <= 30_000:
                return round(tengah), tgl
    except Exception as e:  # noqa: BLE001
        print(f"web service BI gagal: {e}", file=sys.stderr)
    return None


def parse_emas(html: str):
    bersih = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))
    per_gram = buyback = None
    m = re.search(r"1\s*gr(?:am)?\b[^0-9]{0,60}?Rp?\s*([\d]{1,3}(?:\.[\d]{3})+)", bersih, re.I)
    if m and 500_000 <= angka_id(m.group(1)) <= 5_000_000:
        per_gram = angka_id(m.group(1))
    m = re.search(r"[Bb]uyback[^0-9]{0,80}?Rp?\s*([\d]{1,3}(?:\.[\d]{3})+)", bersih)
    if m and 500_000 <= angka_id(m.group(1)) <= 5_000_000:
        buyback = angka_id(m.group(1))
    if per_gram is None:
        return None
    pecahan = []
    for gram in (0.5, 1, 2, 3, 5, 10, 25, 50, 100, 500, 1000):
        label = str(gram).replace(".", ",").removesuffix(",0")
        m = re.search(rf"(?<![\d.,]){re.escape(label)}\s*gr(?:am)?\b[^0-9]{{0,60}}?Rp?\s*([\d]{{1,3}}(?:\.[\d]{{3}})+)", bersih, re.I)
        if m:
            harga = angka_id(m.group(1))
            if 0.7 * per_gram <= harga / gram <= 1.5 * per_gram:
                pecahan.append({"gram": gram, "harga": int(harga)})
    satu = [x for x in pecahan if x["gram"] == 1]
    if len(pecahan) < 4 or not satu or abs(satu[0]["harga"] - per_gram) > 0.02 * per_gram:
        pecahan = []
    return per_gram, buyback, pecahan, datetime.now(WIB).date().isoformat()


def emas_cadangan_api():
    """API publik gratis; harga Antam butik dari hargaemas-com."""
    try:
        d = json.loads(ambil(
            "https://logam-mulia-api.iamutaki.workers.dev/api/prices/hargaemas-com"))
        rows = [x for x in d.get("data", []) if x.get("success", True)]
        utama = [x for x in rows if x.get("materialType") == "Emas Antam"
                 and x.get("weight") == 1 and x.get("buybackPrice")]
        if not utama:
            return None
        u = utama[0]
        per_gram, buyback = float(u["sellPrice"]), float(u["buybackPrice"])
        if not (500_000 <= per_gram <= 5_000_000 and 500_000 <= buyback <= 5_000_000):
            return None
        pecahan = [{"gram": x["weight"], "harga": int(x["sellPrice"])}
                   for x in rows if x.get("materialType") == "Antam"
                   and x.get("sellPrice") and x.get("weight") in
                   (0.5, 1, 2, 3, 5, 10, 25, 50, 100, 500, 1000)]
        pecahan.sort(key=lambda x: x["gram"])
        satu = [x for x in pecahan if x["gram"] == 1]
        if len(pecahan) < 4 or not satu or satu[0]["harga"] != int(per_gram):
            pecahan = []
        return per_gram, buyback, pecahan, u.get("recordedDate") or \
            datetime.now(WIB).date().isoformat()
    except Exception as e:  # noqa: BLE001
        print(f"API cadangan emas gagal: {e}", file=sys.stderr)
        return None


def harga_emas():
    try:
        hasil = parse_emas(ambil("https://www.logammulia.com/id/harga-emas-hari-ini"))
        if hasil:
            return hasil
        print("Logam Mulia tidak ke-parse, coba cadangan", file=sys.stderr)
    except Exception as e:  # noqa: BLE001
        print(f"Logam Mulia gagal: {e}, coba cadangan", file=sys.stderr)
    return emas_cadangan_api()


def main() -> int:
    data = json.loads(DATA.read_text())
    berubah = False
    hari_ini = datetime.now(WIB).date()

    hasil_kurs = kurs_jisdor()
    if hasil_kurs:
        nilai, tanggal = hasil_kurs
        if tanggal >= data["kurs"]["tanggal"] and (
                int(nilai) != data["kurs"]["usd_idr"] or tanggal != data["kurs"]["tanggal"]):
            if int(nilai) != data["kurs"]["usd_idr"]:
                data["kurs"]["sebelumnya"] = data["kurs"]["usd_idr"]
            data["kurs"]["usd_idr"] = int(nilai)
            data["kurs"]["tanggal"] = tanggal
            berubah = True
            print(f"kurs diperbarui: {int(nilai)} ({tanggal})")
        else:
            print(f"kurs sudah terbaru: {int(nilai)} ({tanggal})")
    else:
        print("::warning::kurs: sumber resmi tidak terambil, data lama dipertahankan")

    hasil_emas = harga_emas()
    if hasil_emas:
        per_gram, buyback, pecahan, tanggal = hasil_emas
        if tanggal >= data["emas"]["tanggal"]:
            if int(per_gram) != data["emas"]["per_gram"]:
                data["emas"]["sebelumnya_per_gram"] = data["emas"]["per_gram"]
                data["emas"]["per_gram"] = int(per_gram)
                berubah = True
            if buyback and int(buyback) != data["emas"]["buyback_per_gram"]:
                data["emas"]["buyback_per_gram"] = int(buyback)
                berubah = True
            if pecahan and pecahan != data["emas"].get("pecahan"):
                # Pecahan lama tidak dipertahankan: harga basi bertanggal
                # baru lebih menyesatkan daripada pecahan yang hilang.
                data["emas"]["pecahan"] = pecahan
                berubah = True
            if tanggal != data["emas"]["tanggal"]:
                data["emas"]["tanggal"] = tanggal
                berubah = True
            print(f"emas: {int(per_gram)} buyback {int(buyback) if buyback else '-'} ({tanggal})")
    else:
        print("::warning::emas: sumber tidak terambil, data lama dipertahankan")

    if berubah:
        data["diperbarui"] = datetime.now(WIB).isoformat(timespec="seconds")
        riwayat = [r for r in data.get("riwayat", []) if r["tanggal"] != hari_ini.isoformat()]
        riwayat.append({"tanggal": hari_ini.isoformat(),
                        "usd_idr": data["kurs"]["usd_idr"],
                        "emas_per_gram": data["emas"]["per_gram"]})
        data["riwayat"] = riwayat[-60:]
        DATA.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
        print("data.json ditulis ulang")
    else:
        print("tidak ada perubahan, data.json tidak disentuh")

    basi = []
    if (hari_ini - date.fromisoformat(data["kurs"]["tanggal"])).days > 4:
        basi.append(f"kurs {data['kurs']['tanggal']}")
    if (hari_ini - date.fromisoformat(data["emas"]["tanggal"])).days > 1:
        basi.append(f"emas {data['emas']['tanggal']}")
    if basi:
        print(f"::error::data basi: {', '.join(basi)}")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
