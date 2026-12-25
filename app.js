"use strict";
const rp = n => "Rp" + Math.round(n).toLocaleString("id-ID");
const BULAN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const tglID = iso => { const [y,m,d] = iso.split("-").map(Number); return d + " " + BULAN[m-1] + " " + y; };
let DATA = null;

async function muatData(){
  try{
    const r = await fetch("data.json", {cache:"no-cache"});
    if(!r.ok) return;
    DATA = await r.json();
    document.querySelectorAll("[data-kurs]").forEach(e=>e.textContent = rp(DATA.kurs.usd_idr));
    document.querySelectorAll("[data-kurs-tanggal]").forEach(e=>e.textContent = tglID(DATA.kurs.tanggal));
    document.querySelectorAll("[data-emas]").forEach(e=>e.textContent = rp(DATA.emas.per_gram));
    document.querySelectorAll("[data-buyback]").forEach(e=>e.textContent = rp(DATA.emas.buyback_per_gram));
    document.querySelectorAll("[data-emas-tanggal]").forEach(e=>e.textContent = tglID(DATA.emas.tanggal));
    const selisih = DATA.emas.per_gram - DATA.emas.buyback_per_gram;
    document.querySelectorAll("[data-spread]").forEach(e=>e.textContent = rp(selisih));
    document.querySelectorAll("tbody[data-pecahan]").forEach(tb=>{
      const kolom = Number(tb.dataset.pecahan)||2;
      if(!Array.isArray(DATA.emas.pecahan)||!DATA.emas.pecahan.length) return;
      tb.innerHTML = DATA.emas.pecahan.map(p=>{
        const gram = String(p.gram).replace(".",",");
        let sel = "<td>"+gram+" gram</td><td class='kanan'>"+rp(p.harga)+"</td>";
        if(kolom>=4) sel += "<td class='kanan'>"+rp(p.harga/p.gram)+"</td><td class='kanan'>"+rp(DATA.emas.buyback_per_gram*p.gram)+"</td>";
        return "<tr>"+sel+"</tr>";
      }).join("");
    });
    hitungKurs(); hitungEmas();
  }catch(e){/* angka statis di HTML tetap tampil */}
}
function angkaInput(id){ const e=document.getElementById(id); if(!e) return 0; return parseFloat(String(e.value).replace(/\./g,"").replace(",","."))||0; }
function hitungKurs(){
  const out=document.getElementById("hasil-kurs"); if(!out||!DATA) return;
  const arah=document.getElementById("arah-kurs").value, jml=angkaInput("jumlah-kurs");
  out.textContent = arah==="usd-idr" ? rp(jml*DATA.kurs.usd_idr)
    : "US$" + (jml/DATA.kurs.usd_idr).toLocaleString("en-US",{maximumFractionDigits:2});
}
function hitungEmas(){
  const out=document.getElementById("hasil-emas"); if(!out||!DATA) return;
  const gram=angkaInput("gram-emas");
  out.innerHTML = "Nilai jual acuan: <strong>"+rp(gram*DATA.emas.per_gram)+"</strong><br>"+
    "Nilai buyback acuan: <strong>"+rp(gram*DATA.emas.buyback_per_gram)+"</strong>"+
    "<br><span class='kecil'>Belum termasuk pajak dan biaya gerai.</span>";
}
function hitungThr(){
  const out=document.getElementById("hasil-thr"); if(!out) return;
  const upah=angkaInput("upah-thr"), bulan=Math.min(12,Math.max(0,angkaInput("bulan-thr")));
  const thr = bulan>=12 ? upah : upah*bulan/12;
  out.innerHTML = "<span class='angka'>"+rp(thr)+"</span><br><span class='kecil'>"+
    (bulan>=12 ? "Masa kerja 12 bulan atau lebih: THR sebesar 1 bulan upah."
               : "Masa kerja "+bulan+" bulan: dihitung proporsional "+bulan+"/12 × upah sebulan.")+
    " Estimasi sesuai Permenaker No. 6 Tahun 2016; upah sebulan = gaji pokok + tunjangan tetap.</span>";
}
function hitungGaji(){
  const out=document.getElementById("hasil-gaji"); if(!out) return;
  const pokok=angkaInput("gaji-pokok"), tetap=angkaInput("tunj-tetap"), tidakTetap=angkaInput("tunj-tidak"), pph=angkaInput("pph21");
  const dasarBpjs = pokok+tetap;
  const kes = Math.min(dasarBpjs,12000000)*0.01;
  const jht = dasarBpjs*0.02;
  const jp  = Math.min(dasarBpjs,10547400)*0.01;
  const bruto = pokok+tetap+tidakTetap;
  const bersih = bruto-kes-jht-jp-pph;
  out.innerHTML = "<span class='angka'>"+rp(bersih)+"</span>"+
    "<br><span class='kecil'>Bruto "+rp(bruto)+" − BPJS Kesehatan pekerja 1% "+rp(kes)+
    " − JHT 2% "+rp(jht)+" − Jaminan Pensiun 1% "+rp(jp)+" − PPh 21 "+rp(pph)+
    ". Estimasi; batas atas upah iuran dan aturan perusahaan dapat berbeda.</span>";
}
function saringUmp(){
  const q=(document.getElementById("cari-ump")||{}).value||"";
  document.querySelectorAll("#tabel-ump tbody tr").forEach(tr=>{
    tr.style.display = tr.textContent.toLowerCase().includes(q.toLowerCase()) ? "" : "none";
  });
}
function hitungMundurLibur(){
  const el=document.getElementById("libur-berikutnya"); if(!el) return;
  const daftar=[["2027-01-01","Tahun Baru 2027"],["2027-01-05","Isra Mikraj"],["2027-02-05","Cuti bersama Imlek"],["2027-02-06","Tahun Baru Imlek"],["2027-03-08","Hari Suci Nyepi"],["2027-03-10","Idulfitri 1448 H"],["2027-03-26","Wafat Yesus Kristus"],["2027-03-28","Paskah"],["2027-05-01","Hari Buruh"],["2027-05-06","Kenaikan Yesus Kristus"],["2027-05-17","Iduladha 1448 H"],["2027-05-20","Waisak"],["2027-06-01","Hari Lahir Pancasila"],["2027-06-06","Tahun Baru Islam"],["2027-08-15","Maulid Nabi Muhammad SAW"],["2027-08-17","Hari Kemerdekaan RI"],["2027-12-24","Cuti bersama Natal"],["2027-12-25","Natal"],["2027-12-26","Isra Mikraj 1449 H"]];
  const kini=new Date(); kini.setHours(0,0,0,0);
  for(const [iso,nama] of daftar){
    const [y,m,d]=iso.split("-").map(Number);
    const t=new Date(y,m-1,d);
    if(t>=kini){
      const hari=Math.round((t-kini)/86400000);
      el.innerHTML="<strong>"+nama+"</strong> — "+tglID(iso)+
        (hari===0?" (hari ini)":hari===1?" (besok)":" ("+hari+" hari lagi)");
      return;
    }
  }
  el.textContent="Daftar libur tahun berikutnya belum terbit.";
}
document.addEventListener("DOMContentLoaded",()=>{
  muatData(); hitungMundurLibur();
  [["jumlah-kurs","input",hitungKurs],["arah-kurs","change",hitungKurs],
   ["gram-emas","input",hitungEmas],["upah-thr","input",hitungThr],["bulan-thr","input",hitungThr],
   ["gaji-pokok","input",hitungGaji],["tunj-tetap","input",hitungGaji],
   ["tunj-tidak","input",hitungGaji],["pph21","input",hitungGaji],
   ["cari-ump","input",saringUmp]].forEach(([id,ev,fn])=>{
     const e=document.getElementById(id); if(e) e.addEventListener(ev,fn);
   });
  hitungThr(); hitungGaji();
});

/* ---------- iklan Adcash In-Page Push (zone 12596158) ----------
   Lapisan melayang ditunda 8 detik supaya tidak menutupi angka/tombol
   saat halaman baru dibuka. Banner Adcash (zone 12596150) terpasang
   langsung di slot Sponsor tiap halaman isi. Tanpa popunder/autotag. */
function muatAdcashInPagePush(){
  const jalan = () => {
    if(window.aclib) aclib.runInPagePush({zoneId: '12596158', refreshRate: 30, maxAds: 2});
  };
  if(window.aclib){ jalan(); return; }
  const s = document.createElement('script');
  s.src = 'https://acscdn.com/script/aclib.js'; s.async = true;
  s.onload = jalan;
  document.head.appendChild(s);
}
document.addEventListener("DOMContentLoaded",()=>{
  setTimeout(muatAdcashInPagePush, 8000);
});

/* ---------- iklan Adsterra (banner/native bersih, src bauval.org) ----------
   Atas: 728x90 desktop / 320x50 HP. Native + 300x250 di bawah isi.
   Tiap unit di iframe srcdoc sendiri supaya atOptions tidak bentrok antar
   banner dan tidak menutupi angka/tombol. Label Sponsor tertulis di HTML.
   Tanpa popunder/direct link. Adcash banner + in-page push tetap jalan. */
const ADSTERRA = {
  native: '3cd678e141ea2770a0d0eda10d617d29',
  banner300: 'aea8d79f935f55967290c597a0c0b5eb',
  banner728: 'd79b427369049110ad517cf3e67b95fa',
  banner320: '0fd8ceceee23462caef6c4f5ec048e01'
};
function bingkaiAdsterra(jenis){
  let lebar, tinggi, isi;
  if(jenis === 'native'){
    lebar = Math.min(728, document.documentElement.clientWidth - 56);
    tinggi = 280;
    isi = '<script async="async" data-cfasync="false" src="https://bauval.org/21/' + ADSTERRA.native + '"><\/script>' +
      '<div id="container-' + ADSTERRA.native + '"></div>';
  } else {
    const desktop = jenis === 'atas' && window.innerWidth >= 760;
    const key = jenis === 'atas' ? (desktop ? ADSTERRA.banner728 : ADSTERRA.banner320) : ADSTERRA.banner300;
    lebar = jenis === 'atas' ? (desktop ? 728 : 320) : 300;
    tinggi = jenis === 'atas' ? (desktop ? 90 : 50) : 250;
    isi = '<script>atOptions={\'key\':\'' + key + '\',\'format\':\'iframe\',\'height\':' + tinggi +
      ',\'width\':' + lebar + ',\'params\':{}};<\/script>' +
      '<script src="https://bauval.org/22/' + key + '"><\/script>';
  }
  const frame = document.createElement('iframe');
  frame.title = 'Iklan sponsor';
    frame.width = lebar; frame.height = tinggi;
  frame.style.cssText = 'display:block;margin:8px auto 0;border:0;max-width:100%;overflow:hidden;background:transparent';
  frame.srcdoc = '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent;text-align:center}</style></head><body>' + isi + '</body></html>';
  return frame;
}
document.addEventListener("DOMContentLoaded",()=>{
  document.querySelectorAll('.slot-adsterra[data-adsterra]').forEach(el=>{
    try{ el.appendChild(bingkaiAdsterra(el.dataset.adsterra)); }catch(e){/* slot label Sponsor tetap tampil */}
  });
});

/* ---------- iklan Monetag vignette + in-page push ----------
   Vignette zone 12562373, In-Page Push zone 12562377. Pola AlatGratis:
   lapisan melayang/vignette dipicu ketukan, jadi dimuat tertunda 20 detik
   (halaman ini tanpa unggah berkas) supaya ketukan pertama pada
   kalkulator/tautan tidak termakan iklan. Banner/native Adsterra dan
   banner Adcash tetap langsung di slot Sponsor; Adcash In-Page Push
   tetap tertunda 8 detik. Tanpa popunder/multitag.
   CATATAN: domain tag n6wxm.com/nap5k.com mengikuti pola AlatGratis;
   belum terkonfirmasi sama untuk "Luminous tag" CekHariIni — cek kode
   persis di Get tag Monetag / impresi dashboard, ganti bila beda. */
let monetagDimuat = false;
function muatMonetag(){
  if(monetagDimuat) return;
  monetagDimuat = true;
  [['12562373', 'https://n6wxm.com/vignette.min.js'],
   ['12562377', 'https://nap5k.com/tag.min.js']].forEach(([zone, src])=>{
    const s = document.createElement('script');
    s.dataset.zone = zone; s.src = src; s.async = true;
    document.head.appendChild(s);
  });
}
document.addEventListener("DOMContentLoaded",()=>{
  setTimeout(muatMonetag, 20000);
});


/* Slot kosong jangan jadi kotak raksasa: cek isi nyata berkala, collapse
   bila jaringan belum mengisi, buka lagi otomatis bila iklan datang. */
function slotTerisi(el){
  const kandidat = el.querySelectorAll('iframe,img,ins,object,embed');
  for(const n of kandidat){
    const r=n.getBoundingClientRect();
    if(n.tagName==='IFRAME' && n.srcdoc){
      try{
        const d=n.contentDocument;
        const isi=d && d.body && d.body.querySelector('iframe,img,a,ins,div[id^="container-"] > *,div > *');
        const tinggiIsi=d && d.body ? Math.max(d.body.scrollHeight||0,d.documentElement.scrollHeight||0) : 0;
        if(isi && tinggiIsi>20) return true;
        continue;
      }catch(e){}
    }
    if(r.width>40 && r.height>20) return true;
  }
  return false;
}
function rapikanSlotKosong(){
  document.querySelectorAll('.slot-iklan:not(.promo-sendiri)').forEach(el=>{
    const terisi=slotTerisi(el); el.classList.toggle('slot-kosong', !terisi); el.classList.toggle('slot-menunggu', !terisi);
  });
}
document.addEventListener("DOMContentLoaded",()=>{
  [2500,5000,9000,15000].forEach(ms=>setTimeout(rapikanSlotKosong,ms));
  const obs=new MutationObserver(()=>setTimeout(rapikanSlotKosong,300));
  document.querySelectorAll('.slot-iklan:not(.promo-sendiri)').forEach(el=>{el.classList.add('slot-menunggu');obs.observe(el,{childList:true,subtree:true,attributes:true});}); if(false) document.querySelectorAll('.slot-iklan:not(.promo-sendiri)').forEach(el=>obs.observe(el,{childList:true,subtree:true,attributes:true}));
});

/* ---------- modal Sponsor sebelum harga emas/kurs ----------
   Sekali per sesi (sessionStorage), tombol inti aktif sesudah 5 detik,
   tombol × jelas langsung aktif, auto-tutup 15 detik + Esc + klik latar. Isi halaman TIDAK disembunyikan:
   angka emas/kurs tetap utuh di HTML untuk pembaca dan Google, modal
   hanya lapisan JS sesaat di atasnya. Iklan memakai unit Adsterra
   300x250 yang sama dengan slot bawah, berlabel Sponsor jelas. */
function modalSponsorHarga(){
  const halaman = location.pathname.split('/').pop() || '';
  if(!['harga-emas.html','harga-emas-pecahan.html','kurs-dolar.html'].includes(halaman)) return;
  const KUNCI = 'cekhariini-modal-sponsor-v2';
  try{
    if(sessionStorage.getItem(KUNCI)) return;
    sessionStorage.setItem(KUNCI, '1');
  }catch(e){/* storage diblokir: tetap tampil sekali di halaman ini */}
  const fokusAwal = document.activeElement;
  const latar = document.createElement('div');
  latar.className = 'modal-sponsor-latar';
  latar.innerHTML =
    '<div class="modal-sponsor" role="dialog" aria-modal="true" aria-label="Iklan sponsor">' +
      '<span class="modal-sponsor-label">Sponsor</span>' +
      '<button type="button" class="modal-sponsor-x" aria-label="Tutup iklan sponsor">&times;</button>' +
      '<div class="modal-sponsor-isi"></div>' +
      '<p class="modal-sponsor-hitung" aria-live="polite">Tombol lihat harga aktif dalam 5 detik. Menutup otomatis dalam 15 detik.</p>' +
      '<button type="button" class="modal-sponsor-tutup" disabled>Tunggu 5 detik…</button>' +
    '</div>';
  try{ latar.querySelector('.modal-sponsor-isi').appendChild(bingkaiAdsterra('bawah')); }catch(e){}
  document.body.appendChild(latar);
  const overflowAwal = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  let sisaAktif = 5, sisaTutup = 15, tertutup = false;
  const teksHitung = latar.querySelector('.modal-sponsor-hitung');
  const tombolInti = latar.querySelector('.modal-sponsor-tutup');
  const tutup = () => {
    if(tertutup) return;
    tertutup = true;
    clearInterval(jam); clearTimeout(batas);
    latar.remove();
    document.body.style.overflow = overflowAwal;
    document.removeEventListener('keydown', tombolEsc);
    if(fokusAwal && fokusAwal.focus) fokusAwal.focus();
  };
  const tombolEsc = e => { if(e.key === 'Escape') tutup(); };
  const jam = setInterval(() => {
    sisaTutup -= 1;
    if(sisaAktif > 0) sisaAktif -= 1;
    if(sisaAktif === 0 && tombolInti.disabled){
      tombolInti.disabled = false;
      tombolInti.textContent = 'Tutup & lihat harga';
      tombolInti.focus();
    } else if(sisaAktif > 0) {
      tombolInti.textContent = 'Tunggu ' + sisaAktif + ' detik…';
    }
    teksHitung.textContent = sisaAktif > 0
      ? 'Tombol lihat harga aktif dalam ' + sisaAktif + ' detik. Menutup otomatis dalam ' + sisaTutup + ' detik.'
      : 'Menutup otomatis dalam ' + sisaTutup + ' detik.';
  }, 1000);
  const batas = setTimeout(tutup, 15000);
  latar.querySelector('.modal-sponsor-x').addEventListener('click', tutup);
  tombolInti.addEventListener('click', tutup);
  latar.addEventListener('click', e => { if(e.target === latar) tutup(); });
  document.addEventListener('keydown', tombolEsc);
  latar.querySelector('.modal-sponsor-x').focus();
}
/* Modal harga otomatis dimatikan: Sponsor kini tampil saat klik menu internal (lihat bawah), supaya tidak dobel. */

/* ---------- Sponsor navigasi + iklan nempel bawah ----------
   Klik tautan internal: modal Sponsor dulu, tombol lanjut aktif 5 detik,
   tombol × langsung lanjut, auto-lanjut 15 detik. href asli tidak diubah,
   isi halaman tidak disembunyikan (aman dibaca Google / tanpa JS).
   Slot atas dipindah jadi bar nempel bawah; bar naik mengikuti keyboard
   lewat visualViewport supaya pilihan di atas tidak tertutup. */
(function(){
  let modalNavTerbuka = false;
  function modalNavigasi(url, tujuan){
    if(modalNavTerbuka) return;
    modalNavTerbuka = true;
    const latar = document.createElement('div');
    latar.className = 'modal-sponsor-latar';
    latar.innerHTML =
      '<div class="modal-sponsor" role="dialog" aria-modal="true" aria-label="Iklan sponsor">' +
      '<span class="modal-sponsor-label">Sponsor</span>' +
      '<button type="button" class="modal-sponsor-x" aria-label="Tutup iklan dan lanjut">&times;</button>' +
      '<div class="modal-sponsor-isi"></div>' +
      '<p class="modal-sponsor-hitung" aria-live="polite">Tombol lanjut aktif dalam 5 detik. Otomatis lanjut dalam 15 detik.</p>' +
      '<button type="button" class="modal-sponsor-tutup" disabled>Tunggu 5 detik…</button>' +
      '</div>';
    try{ latar.querySelector('.modal-sponsor-isi').appendChild(bingkaiAdsterra('bawah')); }catch(e){}
    document.body.appendChild(latar);
    const btn = latar.querySelector('.modal-sponsor-tutup');
    const teks = latar.querySelector('.modal-sponsor-hitung');
    let sisaAktif = 5, sisaLanjut = 15, selesai = false;
    const pergi = () => { if(selesai) return; selesai = true; clearInterval(timer); location.href = url; };
    const timer = setInterval(() => {
      sisaLanjut--; if(sisaAktif > 0) sisaAktif--;
      if(sisaAktif === 0 && btn.disabled){
        btn.disabled = false;
        btn.textContent = 'Lanjut' + (tujuan ? ' ke ' + tujuan : '') + ' →';
        btn.focus();
      } else if(sisaAktif > 0) btn.textContent = 'Tunggu ' + sisaAktif + ' detik…';
      teks.textContent = sisaAktif > 0
        ? 'Tombol lanjut aktif dalam ' + sisaAktif + ' detik. Otomatis lanjut dalam ' + sisaLanjut + ' detik.'
        : 'Otomatis lanjut dalam ' + sisaLanjut + ' detik.';
      if(sisaLanjut <= 0) pergi();
    }, 1000);
    latar.querySelector('.modal-sponsor-x').addEventListener('click', pergi);
    btn.addEventListener('click', pergi);
    latar.addEventListener('click', e => { if(e.target === latar) pergi(); });
    document.addEventListener('keydown', function esc(e){
      if(e.key === 'Escape'){ document.removeEventListener('keydown', esc); pergi(); }
    });
    latar.querySelector('.modal-sponsor-x').focus();
  }
  document.addEventListener('click', e => {
    if(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if(!a || a.target === '_blank' || a.hasAttribute('download')) return;
    let url;
    try{ url = new URL(a.getAttribute('href'), location.href); }catch(err){ return; }
    if(url.origin !== location.origin) return;
    if(!/(\.html|\/)$/.test(url.pathname)) return;
    if(url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    const tujuan = (a.textContent || '').replace(/\s+/g,' ').trim().slice(0, 42);
    modalNavigasi(url.href, tujuan);
  });

  function pasangNempelBawah(){
    try{ if(sessionStorage.getItem('cekhariini-nempel-bawah-tutup')) return; }catch(e){}
    const bar = document.createElement('aside');
    bar.className = 'iklan-nempel-bawah';
    bar.setAttribute('aria-label', 'Iklan sponsor');
    bar.innerHTML = '<span class="iklan-nempel-label">Sponsor</span>' +
      '<button type="button" class="iklan-nempel-x" aria-label="Tutup iklan bawah">×</button>' +
      '<div class="iklan-nempel-isi"></div>';
    const isi = bar.querySelector('.iklan-nempel-isi');
    const slotAtas = document.querySelector('.slot-adsterra[data-adsterra="atas"]');
    if(slotAtas){
      isi.appendChild(slotAtas);
      slotAtas.classList.add('slot-dipindah-bawah');
    } else {
      try{ isi.appendChild(bingkaiAdsterra('atas')); }catch(e){}
    }
    document.body.appendChild(bar);
    const atur = () => {
      const vv = window.visualViewport;
      const naik = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
      bar.style.bottom = naik + 'px';
      document.body.style.paddingBottom = (bar.offsetHeight + 10) + 'px';
    };
    atur();
    window.addEventListener('resize', atur);
    if(window.visualViewport){
      window.visualViewport.addEventListener('resize', atur);
      window.visualViewport.addEventListener('scroll', atur);
    }
    document.addEventListener('focusin', () => setTimeout(atur, 60));
    document.addEventListener('focusout', () => setTimeout(atur, 60));
    bar.querySelector('.iklan-nempel-x').addEventListener('click', () => {
      try{ sessionStorage.setItem('cekhariini-nempel-bawah-tutup','1'); }catch(e){}
      bar.remove(); document.body.style.paddingBottom = '';
    });
  }
  document.addEventListener('DOMContentLoaded', pasangNempelBawah);
})();
