/* Bahasa otomatis Kenzozara: deteksi bahasa browser, terjemahan tulisan sendiri.
   Tanpa tombol/menu manual (perintah Kenzo 2027-01-01), tanpa Google Translate,
   tanpa redirect paksa. URL ?lang=xx hanya untuk hreflang/SEO di belakang. */
(function () {
  var URUT = ["en","es","pt","de","fr","ar","hi","ja","ko","zh","ru"];
  var KAMUS = {
    "Beranda": ["Home","Inicio","Início","Startseite","Accueil","الرئيسية","होम","ホーム","홈","首页","Главная"],
    "Kontak": ["Contact","Contacto","Contato","Kontakt","Contact","اتصل بنا","संपर्क","お問い合わせ","연락처","联系我们","Контакты"],
    "Privasi": ["Privacy","Privacidad","Privacidade","Datenschutz","Confidentialité","الخصوصية","गोपनीयता","プライバシー","개인정보","隐私","Конфиденциальность"],
    "Syarat": ["Terms","Términos","Termos","Bedingungen","Conditions","الشروط","शर्तें","利用規約","이용약관","条款","Условия"],
    "Hapus Akun": ["Delete Account","Eliminar cuenta","Excluir conta","Konto löschen","Supprimer le compte","حذف الحساب","खाता हटाएं","アカウント削除","계정 삭제","删除账号","Удалить аккаунт"],
    "Aplikasi Universal": ["Universal Apps","Apps universales","Apps universais","Universelle Apps","Applications universelles","التطبيقات العامة","यूनिवर्सल ऐप्स","ユニバーサルアプリ","유니버설 앱","通用应用","Универсальные приложения"],
    "Lihat": ["View","Ver","Ver","Ansehen","Voir","عرض","देखें","見る","보기","查看","Смотреть"],
    "Buka AlatGratis": ["Open AlatGratis","Abrir AlatGratis","Abrir AlatGratis","AlatGratis öffnen","Ouvrir AlatGratis","افتح AlatGratis","AlatGratis खोलें","AlatGratisを開く","AlatGratis 열기","打开 AlatGratis","Открыть AlatGratis"],
    "Buka CekHariIni": ["Open CekHariIni","Abrir CekHariIni","Abrir CekHariIni","CekHariIni öffnen","Ouvrir CekHariIni","افتح CekHariIni","CekHariIni खोलें","CekHariIniを開く","CekHariIni 열기","打开 CekHariIni","Открыть CekHariIni"],
    "Aplikasi ringan buatan Indonesia": ["Lightweight apps made in Indonesia","Apps ligeras hechas en Indonesia","Apps leves feitos na Indonésia","Leichte Apps aus Indonesien","Applications légères d'Indonésie","تطبيقات خفيفة من إندونيسيا","इंडोनेशिया के हल्के ऐप्स","インドネシア製の軽量アプリ","인도네시아에서 만든 가벼운 앱","印度尼西亚制造的轻量应用","Лёгкие приложения из Индонезии"],
    "Kompres Foto": ["Compress Photo","Comprimir foto","Comprimir foto","Foto komprimieren","Compresser une photo","ضغط الصور","फ़ोटो कंप्रेस करें","写真を圧縮","사진 압축","压缩照片","Сжать фото"],
    "Surat Lamaran": ["Cover Letter","Carta de presentación","Carta de apresentação","Bewerbungsschreiben","Lettre de motivation","خطاب التقديم","आवेदन पत्र","志望動機書","자기소개서","求职信","Сопроводительное письмо"],
    "Buat QR": ["Create QR","Crear QR","Criar QR","QR erstellen","Créer un QR","إنشاء QR","QR बनाएं","QR作成","QR 만들기","生成二维码","Создать QR"],
    "Stiker WA": ["WA Stickers","Stickers WA","Figurinhas WA","WA-Sticker","Stickers WA","ملصقات واتساب","WA स्टिकर","WAスタンプ","WA 스티커","WA 贴纸","Стикеры WA"],
    "Pas Foto": ["ID Photo","Foto carnet","Foto 3x4","Passfoto","Photo d'identité","صورة شخصية","पासपोर्ट फ़ोटो","証明写真","증명사진","证件照","Фото на документы"],
    "Alat berkas gratis, langsung beres di HP kamu.": ["Free file tools, done right on your phone.","Herramientas de archivos gratis, directo en tu móvil.","Ferramentas de arquivos grátis, direto no seu celular.","Kostenlose Dateitools, direkt auf deinem Handy.","Outils de fichiers gratuits, directement sur votre téléphone.","أدوات ملفات مجانية، مباشرة على هاتفك.","मुफ़्त फ़ाइल टूल, सीधे आपके फ़ोन पर।","無料ファイルツール、スマホですぐ完了。","무료 파일 도구, 휴대폰에서 바로 완료.","免费文件工具，在手机上直接完成。","Бесплатные инструменты для файлов прямо на телефоне."],
    "Cara pakainya gampang": ["Easy to use","Fácil de usar","Fácil de usar","Einfach zu bedienen","Facile à utiliser","سهل الاستخدام","इस्तेमाल आसान है","使い方は簡単","사용법이 쉬워요","使用简单","Легко пользоваться"],
    "Tanya jawab": ["FAQ","Preguntas frecuentes","Perguntas frequentes","Häufige Fragen","Questions fréquentes","الأسئلة الشائعة","सामान्य प्रश्न","よくある質問","자주 묻는 질문","常见问题","Частые вопросы"],
    "Aplikasi Android gratis": ["Free Android apps","Apps Android gratis","Apps Android grátis","Kostenlose Android-Apps","Applications Android gratuites","تطبيقات أندرويد مجانية","मुफ़्त Android ऐप्स","無料Androidアプリ","무료 Android 앱","免费安卓应用","Бесплатные приложения Android"],
    "Aplikasi Android": ["Android Apps","Apps Android","Apps Android","Android-Apps","Applications Android","تطبيقات أندرويد","Android ऐप्स","Androidアプリ","Android 앱","安卓应用","Приложения Android"],
    "Kurs Dolar": ["Dollar Rate","Tipo de cambio del dólar","Cotação do dólar","Dollarkurs","Cours du dollar","سعر الدولار","डॉलर दर","ドル相場","달러 환율","美元汇率","Курс доллара"],
    "Harga Emas": ["Gold Price","Precio del oro","Preço do ouro","Goldpreis","Prix de l'or","سعر الذهب","सोने का भाव","金価格","금 가격","金价","Цена золота"],
    "Libur 2027": ["Holidays 2027","Feriados 2027","Feriados 2027","Feiertage 2027","Jours fériés 2027","عطلات 2027","छुट्टियाँ 2027","2027年の祝日","2027년 공휴일","2027年假期","Праздники 2027"],
    "Lowongan Kerja": ["Job Vacancies","Empleos","Vagas de emprego","Stellenangebote","Offres d'emploi","وظائف شاغرة","नौकरियाँ","求人情報","채용 정보","职位空缺","Вакансии"],
    "Cek Harian": ["Daily Check","Consulta diaria","Consulta diária","Tägliche Prüfung","Vérification quotidienne","الفحص اليومي","रोज़ाना जाँच","毎日の確認","일일 확인","每日查询","Ежедневная проверка"],
    "Info hari ini, langsung ketemu angkanya.": ["Today's info, numbers right away.","La info de hoy, cifras al instante.","As informações de hoje, números na hora.","Infos von heute, Zahlen sofort.","Les infos du jour, les chiffres tout de suite.","معلومات اليوم، الأرقام مباشرة.","आज की जानकारी, आँकड़े तुरंत।","今日の情報、数字をすぐに。","오늘의 정보, 숫자를 바로 확인.","今日信息，数字一目了然。","Информация на сегодня, цифры сразу."],
    "Tentang": ["About","Acerca de","Sobre","Über uns","À propos","حول","हमारे बारे में","会社概要","소개","关于我们","О нас"],
    "Gaji & THR": ["Salary & Bonus","Salario y bono","Salário e bônus","Gehalt & Bonus","Salaire et prime","الراتب والمكافأة","वेतन और बोनस","給与とボーナス","급여와 보너스","工资与奖金","Зарплата и премия"],
    "Cek Bansos": ["Check Social Aid","Consultar ayuda social","Consultar auxílio social","Sozialhilfe prüfen","Vérifier l'aide sociale","فحص المساعدات","सामाजिक सहायता जाँच","社会支援を確認","복지 지원 확인","查询社会援助","Проверить соцпомощь"],
    "Pakai sekarang": ["Use now","Usar ahora","Usar agora","Jetzt nutzen","Utiliser","استخدم الآن","अभी इस्तेमाल करें","今すぐ使う","지금 사용","立即使用","Использовать"],
    "Unduh": ["Download","Descargar","Baixar","Herunterladen","Télécharger","تنزيل","डाउनलोड","ダウンロード","다운로드","下载","Скачать"],
    "Gratis": ["Free","Gratis","Grátis","Kostenlos","Gratuit","مجاني","मुफ़्त","無料","무료","免费","Бесплатно"],
    "Kembali": ["Back","Volver","Voltar","Zurück","Retour","رجوع","वापस","戻る","뒤로","返回","Назад"],
    "Mulai": ["Start","Empezar","Começar","Starten","Commencer","ابدأ","शुरू करें","開始","시작","开始","Начать"],
    "Hasil": ["Result","Resultado","Resultado","Ergebnis","Résultat","النتيجة","परिणाम","結果","결과","结果","Результат"],
    "Cara menggunakan": ["How to use","Cómo usar","Como usar","Anleitung","Mode d'emploi","طريقة الاستخدام","कैसे इस्तेमाल करें","使い方","사용 방법","使用方法","Как пользоваться"],
    "Pilih berkas": ["Choose file","Elegir archivo","Escolher arquivo","Datei wählen","Choisir un fichier","اختر ملفًا","फ़ाइल चुनें","ファイルを選択","파일 선택","选择文件","Выбрать файл"],
    "Kirim": ["Send","Enviar","Enviar","Senden","Envoyer","إرسال","भेजें","送信","보내기","发送","Отправить"],
    "Lihat semua": ["See all","Ver todo","Ver tudo","Alle ansehen","Tout voir","عرض الكل","सभी देखें","すべて見る","모두 보기","查看全部","Смотреть все"],
    "Sudah rilis": ["Released","Publicado","Lançado","Veröffentlicht","Publié","تم الإصدار","जारी हो गया","リリース済み","출시됨","已发布","Выпущено"],
    "Segera hadir": ["Coming soon","Próximamente","Em breve","Demnächst","Bientôt","قريبًا","जल्द आ रहा है","近日公開","곧 출시","即将推出","Скоро"],
    "Alat harian gratis": ["Free daily tools","Herramientas diarias gratis","Ferramentas diárias grátis","Kostenlose Alltagstools","Outils quotidiens gratuits","أدوات يومية مجانية","मुफ़्त दैनिक टूल","無料の日常ツール","무료 일상 도구","免费日常工具","Бесплатные повседневные инструменты"],
    "Semua alat dalam satu tempat": ["All tools in one place","Todas las herramientas en un lugar","Todas as ferramentas em um lugar","Alle Tools an einem Ort","Tous les outils au même endroit","كل الأدوات في مكان واحد","सभी टूल एक जगह","すべてのツールをひとつに","모든 도구를 한곳에","所有工具一站式","Все инструменты в одном месте"],
    "Kenapa alat lokal lebih aman dan cepat?": ["Why are local tools safer and faster?","¿Por qué las herramientas locales son más seguras y rápidas?","Por que ferramentas locais são mais seguras e rápidas?","Warum sind lokale Tools sicherer und schneller?","Pourquoi les outils locaux sont-ils plus sûrs et rapides ?","لماذا الأدوات المحلية أكثر أمانًا وسرعة؟","लोकल टूल ज़्यादा सुरक्षित और तेज़ क्यों हैं?","ローカルツールが安全で速い理由","로컬 도구가 더 안전하고 빠른 이유","为什么本地工具更安全更快？","Почему локальные инструменты безопаснее и быстрее?"],
    "Cari angka hari ini tanpa muter-muter": ["Find today's numbers without the runaround","Encuentra las cifras de hoy sin vueltas","Encontre os números de hoje sem rodeios","Heutige Zahlen ohne Umwege finden","Trouvez les chiffres du jour sans détour","ابحث عن أرقام اليوم دون تعقيد","आज के आँकड़े बिना घुमाव के पाएं","今日の数字をすぐ見つける","오늘의 숫자를 바로 찾기","直接找到今日数字","Найти сегодняшние цифры без лишнего"],
    "Alat gratis pendamping": ["Companion free tools","Herramientas gratis complementarias","Ferramentas grátis complementares","Kostenlose Begleittools","Outils gratuits complémentaires","أدوات مجانية مساعدة","साथी मुफ़्त टूल","無料の補助ツール","무료 보조 도구","免费辅助工具","Бесплатные вспомогательные инструменты"]
  };
  function pilihBahasa() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q) { q = q.toLowerCase().split("-")[0]; if (q === "id" || URUT.indexOf(q) >= 0) return q; }
    var daftar = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "id"];
    for (var i = 0; i < daftar.length; i++) {
      var kode = String(daftar[i]).toLowerCase().split("-")[0];
      if (kode === "id" || kode === "in") return "id";
      if (URUT.indexOf(kode) >= 0) return kode;
    }
    return "en"; /* bahasa dunia lain: Inggris sebagai jembatan */
  }
  var bahasa = pilihBahasa();
  document.documentElement.lang = bahasa;
  document.documentElement.dir = bahasa === "ar" ? "rtl" : "ltr";
  if (bahasa === "id") return;
  var idx = URUT.indexOf(bahasa);
  function terjemahkan() {
    var jalan = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var simpul;
    while ((simpul = jalan.nextNode())) {
      var asli = simpul.nodeValue;
      var kunci = asli.trim();
      if (KAMUS[kunci] && KAMUS[kunci][idx]) {
        simpul.nodeValue = asli.replace(kunci, KAMUS[kunci][idx]);
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", terjemahkan);
  else terjemahkan();
})();
