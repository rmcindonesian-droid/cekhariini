#!/bin/bash
# Ambil kurs JISDOR resmi dari Linux rumah: IP datacenter runner GitHub
# kena blokir WAF Bank Indonesia, IP rumah tidak. Idempoten: tidak ada
# perubahan = tidak ada commit. Log di ~/cekhariini-kurs.log.
cd "$HOME/cekhariini" || exit 1
{
  echo "== $(date \"+%F %T %Z\") jalan_linux"
  git pull -q --ff-only || echo "git pull gagal, lanjut data lokal"
  CEKHARIINI_COMMIT=1 python3 scripts/update_data.py
  echo "keluar: $?"
} >> "$HOME/cekhariini-kurs.log" 2>&1
