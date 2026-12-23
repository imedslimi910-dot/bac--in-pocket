
    (function () {
      const SUPABASE_URL = 'https://qerhvojlxiebfncbekdw.supabase.co';
      const SUPABASE_ANON_KEY = 'sb_publishable_CK_zK9ImgKDbAT-Kk6J_-A_ARkk8zYd';
      const ADMIN_EMAIL = 'imedslimi910@gmail.com';
      const CACHE_KEY = 'bac_contents_meta_v2';
      const CHAPTERS_CACHE_KEY = 'bac_chapters_v1';
      const BODY_CACHE_PREFIX = 'bac_body_v2_';
      const LAST_REVIEWED_KEY = 'bac_last_reviewed_v1';
      const LAST_VIP_CODE_KEY = 'bac_last_vip_code_v1';
      const STREAK_STORAGE_KEY = 'bac_study_streak_v1';
      const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
      const STUDENTS_PAGE_SIZE = 20;
      const CORE_SUBTYPES = ['ملخص', 'درس', 'اختبار', 'امتحانات بكالوريا مع الإصلاح'];
      const UNASSIGNED_CHAPTER_KEY = '__NO_CHAPTER__';
      const OTHER_SUBTYPE_KEY = '__OTHER_SUBTYPE__';

      const db = (window.supabase && typeof window.supabase.createClient === 'function')
        ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
        : null;

      const SUBJECTS = [
        { name: 'الفلسفة', icon: '🧠', coeff: 4 },
        { name: 'العربية', icon: '📖', coeff: 4 },
        { name: 'التاريخ والجغرافيا', icon: '🌍', coeff: 3 },
        { name: 'التفكير الإسلامي', icon: '🕌', coeff: 1 },
        { name: 'الفرنسية', icon: '🇫🇷', coeff: 2 },
        { name: 'الإنجليزية', icon: '🇬🇧', coeff: 2 }
      ];

      const CALC_EXTRA_SUBJECTS = [
        { id: 'calc_info', name: 'إعلامية', icon: '💻', coeff: 1 },
        { id: 'calc_sport', name: 'رياضة', icon: '🏃', coeff: 1 },
        { id: 'calc_optional', name: 'مادة اختيارية', icon: '✨', coeff: 0, isBonusOver10: true, hint: 'تُحتسب فقط النقاط فوق 10 كمنحة. (اختياري)' }
      ];

      const QUOTES = [
        'علامة A+ تُبنى اليوم بتركيزك في المراجعة وحلّك للتمارين، واصل بثقة!',
        'الفلسفة ليست حفظاً للأقوال، بل قدرة على بناء إشكالية ومناقشتها بحجج متماسكة.',
        'في العربية: اقرأ النص ثلاث مرات قبل الشروع في التفكيك، ففهم البناء نصف الإجابة.',
        'في الفلسفة والعربية معاً: وضوح الإشكالية وحسن التمشي المنطقي يرفعان قيمة التحرير.',
        'قليل دائم خير من كثير منقطع: 45 دقيقة من التركيز العميق تصنع الفارق كل يوم.',
        'في الفلسفة: فرّق بين طرح المشكل وصياغة الإشكالية؛ فالسؤال الحقيقي يكشف التوتر المفاهيمي.',
        'في العربية: اربط دائماً بين الظاهرة الأسلوبية أو الإيقاعية ووظيفتها الدلالية داخل النص.',
        'التركيز على محور واحد وإتمام ملخّصه وتمارينه خير من تصفّح خمسة محاور دون تثبيت.',
        'في التاريخ والجغرافيا: قراءة الوثائق والمفاهيم بعين ناقدة وربط الأسباب بالنتائج يختصر الجهد.',
        'في التفكير الإسلامي: ضبط المصطلحات وفهم المقاصد والرهانات المعاصرة يمنحان إجابتك عمقاً ووضوحاً.',
        'في الفرنسية والإنجليزية: تخصيص 15 دقيقة يومياً للمفردات والمنهجية يبني رصيداً ثابتاً دون ضغط.',
        'أخطاؤك في التمارين اليومية كنز حقيقي؛ دوّن سبب كل خطأ في دفتر المراجعة حتى لا يتكرر في الامتحان.',
        'في الفلسفة: لا تكتفِ بعرض المواقف متجاورة؛ حاورها وبيّن حدود كل موقف لتبني مناقشة حقيقية.',
        'في العربية: اجعل الخاتمة خلاصة مركّزة لما توصلت إليه مع فتح أفق نقدي أو إشكالي يثري القراءة.',
        'المراجعة المنظمة قبل الامتحان تمنحك هدوءاً وثقة؛ ابدأ بالمحاور الأساسية ولا تترك الأسئلة دون محاولة منظمة.'
      ];

      function getDayOfYear(dateObj) {
        const d = dateObj instanceof Date ? dateObj : new Date();
        const startOfYear = new Date(d.getFullYear(), 0, 0);
        const diffMs = d - startOfYear;
        const oneDayMs = 1000 * 60 * 60 * 24;
        return Math.floor(diffMs / oneDayMs);
      }

      const DAILY_CHALLENGES = [
        {
          q: 'فلسفة: كيف نميّز بين الوعي الفردي للذات وإدراك الغير كـ «أنا آخر» وليس مجرد موضوع؟',
          a: 'الوعي علاقة بالذات والتأمل فيها، بينما الغيرية تفترض تقابلاً حوارياً وتبادلاً للاعتراف والتواصل لا اختزال الغير في شيء.'
        },
        {
          q: 'عربية: ما أول خطوة منهجية عند مواجهة نص شعري أو نثري في الامتحان؟',
          a: 'قراءة متأنية لفهم المعنى الإجمالي، تحديد الإشكالية أو الفكرة المحورية، ثم ضبط التصميم قبل تحرير الإجابة.'
        },
        {
          q: 'فلسفة: ما الفرق الجوهري بين الرأي العام والمعرفة الفلسفية المؤسسة على البرهان؟',
          a: 'الرأي انطباع تلقائي غير مفحوص قد يغلب عليه المألوف والعادة، بينما المعرفة الفلسفية تسائل المسلمات وتبني حججاً متماسكة.'
        },
        {
          q: 'عربية: كيف نربط بين البنية الدلالية للنص والوسائل الفنية (الإيقاع أو الصور أو الأساليب) دون فصل؟',
          a: 'لا تُعدّ الظواهر الأسلوبية غاية في ذاتها، بل تُبيّن وظيفتها في إبراز المعنى وتعميق انفعال المتلقي أو موقف الكاتب.'
        },
        {
          q: 'فلسفة: متى تصبح الحرية مسؤولية ووعياً بالضرورة لا مجرد اختيار عشوائي؟',
          a: 'حين يدرك الذات شروط فعله وحدوده ويتحمّل تبعات قراره بوعي والتزام أمام ذاته والآخرين.'
        },
        {
          q: 'عربية: ما الذي يميّز الخاتمة الناجحة في الإنشاء الأدبي أو تحليل النص؟',
          a: 'تجميع خلاصة مركزة لما انتهت إليه المناقشة أو التحليل، مع فتح أفق إشكالي أو نقدي يرتبط بعمق الموضوع.'
        }
      ];

      const ROOM_TEMPLATES = {
        intro: '--- مقدمة وإشكالية ---\n• تمهيد عام للمفهوم أو المحور:\n• الإشكالية المحورية:\n• الأسئلة الموجّهة للتحليل:\n',
        debate: '--- مناقشة موقف ---\n• الموقف الأول وأطروحته:\n• الحجج الداعمة:\n• النقد والحدود:\n• الموقف المقابل / التركيب:\n',
        text: '--- تحليل نص أدبي ---\n• سياق النص وقضيته المركزية:\n• البناء الفكري / الدلالي:\n• الأساليب والصور الفنية ووظيفتها:\n• الخلاصة والرأى الشخصي المعلّل:\n',
        quote: '--- شاهد / مرجع ---\n• الفيلسوف / الأديب:\n• الفكرة أو الشاهد:\n• توظيفه في المحور:\n'
      };

      function normalizeKey(str) {
        return String(str || '')
          .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
          .replace(/[أإآ]/g, 'ا')
          .replace(/ى/g, 'ي')
          .replace(/ة/g, 'ه')
          .replace(/\s+/g, ' ')
          .trim();
      }

      function escapeAttr(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/"/g, '&quot;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      }

      function encodeDataVal(str) {
        return encodeURIComponent(String(str || ''));
      }

      function decodeDataVal(encoded) {
        try {
          return decodeURIComponent(String(encoded || ''));
        } catch (e) {
          return String(encoded || '');
        }
      }

      function safeStorageSet(key, val) {
        try {
          localStorage.setItem(key, val);
        } catch (e) {
          if (key.startsWith(BODY_CACHE_PREFIX)) {
            try {
              Object.keys(localStorage)
                .filter(function (k) { return k.startsWith(BODY_CACHE_PREFIX); })
                .forEach(function (k) { localStorage.removeItem(k); });
              localStorage.setItem(key, val);
            } catch (e2) {}
          }
        }
      }

      function getDateDayStamp(d) {
        const dt = d instanceof Date ? d : new Date();
        return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
      }

      function parseDayStampToUtcDay(stamp) {
        const parts = String(stamp || '').split('-');
        if (parts.length !== 3) return NaN;
        return Math.floor(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) / (1000 * 60 * 60 * 24));
      }

      function getAndUpdateStudyStreak() {
        const todayStamp = getDateDayStamp(new Date());
        const todayDayNum = parseDayStampToUtcDay(todayStamp);
        let streakCount = 1;
        let lastStamp = todayStamp;

        try {
          const raw = localStorage.getItem(STREAK_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.lastDate && Number(parsed.count) >= 1) {
              const prevDayNum = parseDayStampToUtcDay(parsed.lastDate);
              if (!isNaN(prevDayNum) && !isNaN(todayDayNum)) {
                const diffDays = todayDayNum - prevDayNum;
                if (diffDays === 0) {
                  streakCount = Number(parsed.count);
                } else if (diffDays === 1) {
                  streakCount = Number(parsed.count) + 1;
                } else if (diffDays > 1) {
                  streakCount = 1;
                }
              }
            }
          }
        } catch (e) {}

        safeStorageSet(STREAK_STORAGE_KEY, JSON.stringify({ count: streakCount, lastDate: lastStamp }));
        return streakCount;
      }

      let allContents = [];
      let allChapters = [];
      try {
        const parsedCh = JSON.parse(localStorage.getItem(CHAPTERS_CACHE_KEY) || '[]');
        if (Array.isArray(parsedCh)) allChapters = parsedCh;
      } catch (e) {}

      let editingChapterKey = '';
      let selectedSubject = 'الكل';
      let selectedChapter = '';
      let selectedSubtype = '';
      let showAllInSubject = false;
      let subjectSearchQuery = '';
      let subjectStateFilter = 'all';
      let roomResourceFilter = 'all';

      let admSelectedSubject = 'الكل';
      let admSearchQuery = '';
      let admTypeFilter = 'all';
      let admAccessFilter = 'all';
      const admCollapsedSubjects = new Set();

      let currentUser = null;
      let isStudentPreview = false;

      let initCompleted = [];
      let initFavorites = [];
      try {
        const pComp = JSON.parse(localStorage.getItem('bac_completed') || '[]');
        if (Array.isArray(pComp)) initCompleted = pComp;
      } catch (e) {}
      try {
        const pFav = JSON.parse(localStorage.getItem('bac_favorites') || '[]');
        if (Array.isArray(pFav)) initFavorites = pFav;
      } catch (e) {}

      let initQuizPassed = [];
      try {
        const pQuiz = JSON.parse(localStorage.getItem('bac_quiz_passed') || '[]');
        if (Array.isArray(pQuiz)) initQuizPassed = pQuiz;
      } catch (e) {}

      let userProfile = {
        points: Number(localStorage.getItem('bac_points') || 0),
        completed: initCompleted,
        favorites: initFavorites,
        quizPassed: initQuizPassed,
        is_vip: false,
        vip_expires_at: null,
        role: 'student'
      };

      let syncTimer = null;
      let hasPendingSync = false;
      let studentsPage = 0;
      let studentSearchTimer = null;
      let lastGeneratedCodeRecord = null;
      let qrScannerInstance = null;
      let isQrScannerRunning = false;

      try {
        const savedCodeRaw = localStorage.getItem(LAST_VIP_CODE_KEY);
        if (savedCodeRaw) {
          const parsedCode = JSON.parse(savedCodeRaw);
          if (parsedCode && parsedCode.code) {
            lastGeneratedCodeRecord = parsedCode;
          }
        }
      } catch (e) {}

      function buildVipQrPayload(codeStr) {
        const cleanCode = String(codeStr || '').trim().toUpperCase();
        try {
          const urlObj = new URL(window.location.href);
          urlObj.searchParams.set('vip', cleanCode);
          return urlObj.toString();
        } catch (e) {
          return cleanCode;
        }
      }

      function extractVipCodeFromScan(rawValue) {
        const text = String(rawValue || '').trim();
        if (!text) return '';
        try {
          const parsedUrl = new URL(text);
          const paramCode = parsedUrl.searchParams.get('vip') || parsedUrl.searchParams.get('code');
          if (paramCode) return paramCode.trim().toUpperCase();
        } catch (e) {}
        const match = text.match(/BAC-[A-Z0-9-]+/i);
        if (match && match[0]) return match[0].trim().toUpperCase();
        return text.toUpperCase();
      }

      function renderQrIntoContainer(containerEl, payloadText, sizePx) {
        if (!containerEl) return;
        containerEl.innerHTML = '';
        const dim = sizePx || 124;
        if (typeof window.QRCode === 'function') {
          try {
            new window.QRCode(containerEl, {
              text: payloadText,
              width: dim,
              height: dim,
              colorDark: '#155380',
              colorLight: '#FFFFFF',
              correctLevel: window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.M : 1
            });
            return;
          } catch (e) {}
        }
        const img = document.createElement('img');
        img.width = dim;
        img.height = dim;
        img.alt = 'QR Code';
        img.src = 'https://api.qrserver.com/v1/create-qr-code/?size=' + dim + 'x' + dim + '&data=' + encodeURIComponent(payloadText);
        containerEl.appendChild(img);
      }

      function downloadQrFromContainer(containerEl, fileName) {
        if (!containerEl) return showToast('تعذّر العثور على صورة QR');
        const canvas = containerEl.querySelector('canvas');
        if (canvas && typeof canvas.toDataURL === 'function') {
          const a = document.createElement('a');
          a.href = canvas.toDataURL('image/png');
          a.download = (fileName || 'vip-qr') + '.png';
          a.click();
          showToast('تم تحميل صورة QR Code ⬇️');
          return;
        }
        const img = containerEl.querySelector('img');
        if (img && img.src) {
          const a = document.createElement('a');
          a.href = img.src;
          a.download = (fileName || 'vip-qr') + '.png';
          a.target = '_blank';
          a.click();
          showToast('تم فتح صورة QR Code ⬇️');
          return;
        }
        showToast('تعذّر تحميل صورة QR في هذا المتصفح');
      }

      function downloadLatestQrImage() {
        const code = lastGeneratedCodeRecord && lastGeneratedCodeRecord.code ? lastGeneratedCodeRecord.code : 'vip-code';
        downloadQrFromContainer(document.getElementById('latestQrContainer'), 'QR-' + code);
      }

      function openCodeQrModalFromEl(btnEl) {
        const code = decodeDataVal(btnEl && btnEl.dataset ? btnEl.dataset.code : '');
        const days = decodeDataVal(btnEl && btnEl.dataset ? btnEl.dataset.days : '');
        if (!code) return;
        const modal = document.getElementById('qrModal');
        const titleEl = document.getElementById('qrModalTitle');
        const bodyEl = document.getElementById('qrModalBody');
        if (!modal || !titleEl || !bodyEl) return;

        titleEl.textContent = 'QR Code — ' + code;
        bodyEl.innerHTML =
          '<div id="singleCodeQrBox" class="qr-canvas-box" style="padding:12px;"></div>' +
          '<div class="generated-code-value">' + code + '</div>' +
          (days ? '<div style="font-size:12.5px;font-weight:800;color:var(--muted);">مدة الاشتراك: ' + days + ' يوماً</div>' : '') +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:100%;">' +
            '<button type="button" class="btn btn-orange" data-code="' + encodeDataVal(code) + '" onclick="copyVipCodeFromEl(this)">📋 نسخ الكود</button>' +
            '<button type="button" class="btn btn-primary" onclick="downloadQrFromContainer(document.getElementById(\'singleCodeQrBox\'), \'QR-' + escapeAttr(code) + '\')">⬇️ تحميل QR</button>' +
          '</div>';

        modal.classList.add('open');
        renderQrIntoContainer(document.getElementById('singleCodeQrBox'), buildVipQrPayload(code), 190);
      }

      async function stopQrScannerIfRunning() {
        if (qrScannerInstance && isQrScannerRunning) {
          try {
            await qrScannerInstance.stop();
          } catch (e) {}
          try {
            await qrScannerInstance.clear();
          } catch (e) {}
        }
        qrScannerInstance = null;
        isQrScannerRunning = false;
      }

      async function closeQrModal() {
        await stopQrScannerIfRunning();
        const modal = document.getElementById('qrModal');
        if (modal) modal.classList.remove('open');
        const bodyEl = document.getElementById('qrModalBody');
        if (bodyEl) bodyEl.innerHTML = '';
      }

      async function openQrScannerModal() {
        await stopQrScannerIfRunning();
        const modal = document.getElementById('qrModal');
        const titleEl = document.getElementById('qrModalTitle');
        const bodyEl = document.getElementById('qrModalBody');
        if (!modal || !titleEl || !bodyEl) return;

        titleEl.textContent = '📷 مسح رمز QR Code للاشتراك';
        bodyEl.innerHTML =
          '<div id="qrReaderBox" class="qr-scanner-box"></div>' +
          '<p id="qrScannerStatus" style="font-size:12.5px;font-weight:700;color:var(--muted);line-height:1.6;">وجّه كاميرا الهاتف نحو رمز QR Code الخاص بكود الاشتراك.</p>';
        modal.classList.add('open');

        if (typeof window.Html5Qrcode !== 'function') {
          const st = document.getElementById('qrScannerStatus');
          if (st) st.textContent = 'تعذّر تحميل ماسح الكاميرا حالياً. يمكنك إدخال الكود يدوياً في الخانة.';
          return;
        }

        try {
          qrScannerInstance = new window.Html5Qrcode('qrReaderBox');
          await qrScannerInstance.start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 220, height: 220 } },
            async function (decodedText) {
              const extracted = extractVipCodeFromScan(decodedText);
              if (!extracted) return;
              await closeQrModal();
              const inp = document.getElementById('vipCodeInput');
              if (inp) inp.value = extracted;
              showToast('تم التقاط الكود: ' + extracted + ' ✅');
              if (currentUser) {
                await redeemVipCode();
              } else {
                showToast('سجّل دخولك أو أنشئ حساباً أولاً ثم اضغط «تفعيل الاشتراك الآن»');
              }
            },
            function () {}
          );
          isQrScannerRunning = true;
        } catch (err) {
          const st = document.getElementById('qrScannerStatus');
          if (st) {
            st.textContent = 'تعذّر تشغيل الكاميرا (تحقق من إذن الكاميرا أو استخدام HTTPS)، ويمكنك إدخال الكود يدوياً.';
          }
        }
      }

      function applyVipFromUrlQuery() {
        try {
          const params = new URLSearchParams(window.location.search);
          const rawVip = params.get('vip') || params.get('code');
          if (!rawVip) return;
          const cleanCode = extractVipCodeFromScan(rawVip);
          if (!cleanCode) return;
          const inp = document.getElementById('vipCodeInput');
          if (inp) inp.value = cleanCode;
          switchTab('account');
          showToast('تم تعبئة كود VIP من الرابط: ' + cleanCode);
        } catch (e) {}
      }

      function isAdminAccount() {
        const emailMatch = currentUser && (currentUser.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase();
        return Boolean(emailMatch || userProfile.role === 'admin');
      }

      function isEffectiveAdmin() {
        return isAdminAccount() && !isStudentPreview;
      }

      function isVipSubscriptionActive() {
        if (!userProfile.is_vip) return false;
        if (!userProfile.vip_expires_at) return true;
        const expTime = new Date(userProfile.vip_expires_at).getTime();
        if (isNaN(expTime)) return true;
        return expTime > Date.now();
      }

      function hasEffectiveVipAccess() {
        if (isStudentPreview) return false;
        if (isAdminAccount()) return true;
        return isVipSubscriptionActive();
      }

      function formatVipExpiryDisplay(isoDate, isVipActive) {
        const row = document.getElementById('profVipExpiryRow');
        const span = document.getElementById('profVipExpiry');
        if (!row || !span) return;

        if (!isoDate && !isVipActive) {
          row.classList.add('hidden');
          span.textContent = '';
          return;
        }

        row.classList.remove('hidden');

        if (!isoDate) {
          span.innerHTML = '<span style="color:var(--success);font-weight:800;">مفعّل دائم (دون تاريخ انتهاء)</span>';
          return;
        }

        const expDate = new Date(isoDate);
        if (isNaN(expDate.getTime())) {
          span.innerHTML = '<span style="color:var(--success);font-weight:800;">مفعّل</span>';
          return;
        }

        const formattedDate = expDate.toLocaleDateString('ar-TN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });

        const diffDays = Math.ceil((expDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        if (diffDays <= 0) {
          span.innerHTML = '<span style="color:var(--danger);font-weight:800;">انتهى في ' + formattedDate + '</span>';
        } else if (diffDays <= 5) {
          span.innerHTML = '<span style="color:var(--orange-dark);font-weight:800;">' + formattedDate + ' (متبقٍ ' + diffDays + (diffDays === 1 ? ' يوم)' : ' أيام)') + '</span>';
        } else {
          span.innerHTML = '<span style="color:var(--blue-dark);font-weight:800;">' + formattedDate + ' (متبقٍ ' + diffDays + ' يوماً)</span>';
        }
      }

      function showToast(msg) {
        const t = document.getElementById('toast');
        if (!t) return;
        t.textContent = msg;
        t.style.display = 'block';
        clearTimeout(showToast._timer);
        showToast._timer = setTimeout(function () { t.style.display = 'none'; }, 3500);
      }

      function switchTab(tabName) {
        if (tabName === 'admin' && !isEffectiveAdmin()) {
          showToast('لوحة الإدارة متاحة للمشرف فقط في الوضع الإداري');
          tabName = 'library';
        }
        if (hasPendingSync) flushProfileSync();
        document.querySelectorAll('.section').forEach(function (s) { s.classList.remove('active'); });
        document.querySelectorAll('.nav-btn').forEach(function (b) { b.classList.remove('active'); });
        const sec = document.getElementById('sec-' + tabName);
        if (sec) sec.classList.add('active');
        const activeBtn = document.querySelector('.nav-btn[data-tab="' + tabName + '"]');
        if (activeBtn) {
          activeBtn.classList.add('active');
          activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
        if (tabName === 'studyroom') {
          loadRoomResources();
        } else if (tabName === 'admin') {
          renderLatestGeneratedCodeBanner();
          renderAdminContents();
        }
      }

      function toggleStudentPreview() {
        if (!isAdminAccount()) return;
        isStudentPreview = !isStudentPreview;
        if (isStudentPreview) {
          const activeTab = document.querySelector('.section.active');
          if (activeTab && activeTab.id === 'sec-admin') {
            switchTab('library');
          }
          showToast('وضع معاينة التلميذ مفعّل — ترى التطبيق كمشترك غير VIP');
        } else {
          showToast('تمت العودة إلى وضع المشرف الكامل ✅');
        }
        updateUserUI();
        renderSubjectsGrid();
        loadRoomResources();
      }

      function saveLastReviewed(item) {
        if (!item) return;
        const payload = {
          id: String(item.id),
          title: item.title || '',
          subject: item.subject || '',
          chapter: item.chapter || '',
          type: item.type || item.format || 'درس',
          ts: Date.now()
        };
        safeStorageSet(LAST_REVIEWED_KEY, JSON.stringify(payload));
        renderLastReviewedCard();
      }

      function renderLastReviewedCard() {
        const card = document.getElementById('lastReviewedCard');
        if (!card) return;
        if (selectedSubject !== 'الكل') {
          card.classList.add('hidden');
          return;
        }
        try {
          const raw = localStorage.getItem(LAST_REVIEWED_KEY);
          if (!raw) {
            card.classList.add('hidden');
            return;
          }
          const last = JSON.parse(raw);
          if (!last || !last.id) {
            card.classList.add('hidden');
            return;
          }
          document.getElementById('lastReviewedTitle').textContent = last.title || 'مورد مراجعة';
          document.getElementById('lastReviewedMeta').textContent =
            (last.subject || '') + (last.chapter ? ' ← ' + last.chapter : '') + ' • ' + (last.type || '');
          card.classList.remove('hidden');
        } catch (e) {
          card.classList.add('hidden');
        }
      }

      function resumeLastReviewed() {
        try {
          const raw = localStorage.getItem(LAST_REVIEWED_KEY);
          if (!raw) return;
          const last = JSON.parse(raw);
          if (last && last.id) {
            openContent(String(last.id));
          }
        } catch (e) {}
      }

      function initHomeWidgets() {
        const bacDate = new Date('2027-06-02T08:00:00+01:00');
        const now = new Date();
        const diff = Math.max(0, Math.ceil((bacDate - now) / (1000 * 60 * 60 * 24)));
        const cdEl = document.getElementById('bacCountdown');
        if (cdEl) cdEl.textContent = String(diff);

        const qEl = document.getElementById('dailyQuote');
        if (qEl) {
          const dayOfYear = getDayOfYear(now);
          qEl.textContent = QUOTES[dayOfYear % QUOTES.length];
        }

        const streak = getAndUpdateStudyStreak();
        const streakEl = document.getElementById('streakBadge');
        if (streakEl) {
          streakEl.textContent = streak + (streak === 1 ? ' يوم متتالي 🔥' : ' أيام متتالية 🔥');
        }

        const chIdx = now.getDate() % DAILY_CHALLENGES.length;
        const ch = DAILY_CHALLENGES[chIdx];
        const chQEl = document.getElementById('dailyChallengeQuestion');
        const chAEl = document.getElementById('dailyChallengeAnswer');
        const chBtn = document.getElementById('claimChallengeBtn');
        if (chQEl) chQEl.textContent = ch.q;
        if (chAEl) chAEl.textContent = ch.a;
        if (chBtn) {
          const claimed = Boolean(localStorage.getItem(getTodayChallengeKey()));
          chBtn.disabled = claimed;
          chBtn.textContent = claimed ? '✅ تم ربح النقاط' : '✅ أنجزت التحدي (+10 XP)';
        }
      }

      function getTodayChallengeKey() {
        const d = new Date();
        return 'bac_ch_ph_ar_' + d.getFullYear() + '_' + (d.getMonth() + 1) + '_' + d.getDate();
      }

      function toggleChallengeAnswer() {
        const el = document.getElementById('dailyChallengeAnswer');
        if (el) el.classList.toggle('hidden');
      }

      function claimDailyChallenge() {
        const key = getTodayChallengeKey();
        if (localStorage.getItem(key)) return;
        safeStorageSet(key, '1');
        const btn = document.getElementById('claimChallengeBtn');
        if (btn) {
          btn.textContent = '✅ تم ربح النقاط';
          btn.disabled = true;
        }
        addPoints(10, 'أنجزت تحدي اليوم السريع!');
      }

      function boostMood(type) {
        const box = document.getElementById('moodReply');
        if (!box) return;
        const msgs = {
          tired: 'خذ 10 دقائق راحة بعيداً عن الشاشة، اشرب كوب ماء، ثم ابدأ بجلسة 25 دقيقة خفيفة لمراجعة ملخص قصير.',
          stressed: 'التوتر طبيعي دليل حرصك! قسّم المراجعة إلى مهام صغيرة في قاعة المراجعة وابدأ بأسهل درس.',
          ready: 'رائع! افتح قاعة المراجعة الآن، اضبط مؤقّت 45 دقيقة واكسب +20 نقطة XP!'
        };
        box.textContent = msgs[type] || '';
        box.style.display = 'block';
      }

      async function checkUserSession() {
        if (!db) return;
        const res = await db.auth.getSession();
        const session = res && res.data ? res.data.session : null;
        if (session && session.user) {
          currentUser = session.user;
          await loadOrCreateProfile(currentUser);
        }
        updateUserUI();
      }

      async function loadOrCreateProfile(user) {
        if (!db || !user) return;
        const isAdminEmail = (user.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase();
        const qRes = await db.from('profiles').select('*').eq('id', user.id).limit(1);
        let data = (qRes && qRes.data && qRes.data[0]) ? qRes.data[0] : null;

        if (!data) {
          const newProf = {
            id: user.id,
            email: user.email,
            full_name: (user.user_metadata && user.user_metadata.full_name) || user.email.split('@')[0],
            role: isAdminEmail ? 'admin' : 'student',
            is_vip: isAdminEmail,
            vip_expires_at: null,
            points: userProfile.points || 0,
            completed_items: userProfile.completed || [],
            favorites: userProfile.favorites || []
          };
          const ins = await db.from('profiles').insert(newProf).select().single();
          data = (ins && ins.data) ? ins.data : newProf;
        } else if (isAdminEmail && (data.role !== 'admin' || !data.is_vip)) {
          await db.from('profiles').update({ role: 'admin', is_vip: true }).eq('id', user.id);
          data.role = 'admin';
          data.is_vip = true;
        }

        if (isAdminEmail) {
          data.role = 'admin';
          data.is_vip = true;
        }

        userProfile = Object.assign({}, data, {
          is_vip: Boolean(data.is_vip),
          vip_expires_at: data.vip_expires_at || null,
          points: Math.max(Number(data.points || 0), Number(userProfile.points || 0)),
          completed: (Array.isArray(data.completed_items) && data.completed_items.length ? data.completed_items : (userProfile.completed || [])).map(String),
          favorites: Array.isArray(data.favorites) && data.favorites.length ? data.favorites : (userProfile.favorites || []),
          quizPassed: (userProfile.quizPassed || []).map(String)
        });

        safeStorageSet('bac_points', String(userProfile.points));
        safeStorageSet('bac_completed', JSON.stringify(userProfile.completed));
        safeStorageSet('bac_favorites', JSON.stringify(userProfile.favorites));
        safeStorageSet('bac_quiz_passed', JSON.stringify(userProfile.quizPassed));

        if (isAdminAccount()) {
          await loadAdminData(0);
        }
      }

      function updateUserUI() {
        const pts = Math.max(0, Number(userProfile.points || 0));
        const ptsEl = document.getElementById('headerPoints');
        if (ptsEl) ptsEl.textContent = pts + ' XP';

        let level = 'مجتهد 🌱';
        let rankBadge = '🌱 مجتهد';
        if (pts >= 300) {
          level = 'نخبة A+ 🏆';
          rankBadge = '🏆 نخبة A+';
        } else if (pts >= 150) {
          level = 'قنّاص البكالوريا 🎯';
          rankBadge = '🎯 قنّاص البكالوريا';
        } else if (pts >= 60) {
          level = 'باحث مثابر 🔥';
          rankBadge = '🔥 باحث مثابر';
        }

        const lvlEl = document.getElementById('levelTitle');
        if (lvlEl) lvlEl.textContent = 'المستوى: ' + level;

        const xpSummaryEl = document.getElementById('xpSummaryText');
        if (xpSummaryEl) xpSummaryEl.textContent = 'XP ' + pts;

        const rankSummaryEl = document.getElementById('rankSummaryText');
        if (rankSummaryEl) rankSummaryEl.textContent = rankBadge;

        const fillEl = document.getElementById('xpProgressFill');
        if (fillEl) {
          const pct = Math.min(100, Math.max(2, Math.round((pts / 300) * 100)));
          fillEl.style.width = (pts === 0 ? 3 : pct) + '%';
        }

        const previewBtn = document.getElementById('studentPreviewBtn');
        const adminBtn = document.getElementById('adminNavBtn');

        if (currentUser) {
          const authCard = document.getElementById('authCard');
          const profCard = document.getElementById('profileCard');
          if (authCard) authCard.classList.add('hidden');
          if (profCard) profCard.classList.remove('hidden');

          const name = userProfile.full_name || currentUser.email.split('@')[0];
          const greetEl = document.getElementById('userGreeting');
          if (greetEl) greetEl.textContent = isStudentPreview ? (name + ' (معاينة تلميذ)') : name;
          const profName = document.getElementById('profName');
          const profEmail = document.getElementById('profEmail');
          const profPoints = document.getElementById('profPoints');
          if (profName) profName.textContent = name;
          if (profEmail) profEmail.textContent = currentUser.email;
          if (profPoints) profPoints.textContent = pts + ' XP (' + level + ')';

          const hasVip = hasEffectiveVipAccess();
          const isExpiredVip = Boolean(userProfile.is_vip && !isVipSubscriptionActive() && !isAdminAccount());

          const profStatus = document.getElementById('profStatus');
          if (profStatus) {
            if (hasVip) {
              profStatus.innerHTML = '<span style="color:var(--success);font-weight:900;">مشترك VIP 👑 (مفعّل)</span>';
            } else if (isExpiredVip) {
              profStatus.innerHTML = '<span style="color:var(--danger);font-weight:900;">اشتراك VIP منتهي الصلاحية</span>';
            } else {
              profStatus.innerHTML = '<span style="color:var(--muted);">حساب مجاني</span>';
            }
          }

          formatVipExpiryDisplay(userProfile.vip_expires_at, hasVip || isExpiredVip);
          const vipBadge = document.getElementById('headerVipBadge');
          if (vipBadge) vipBadge.classList.toggle('hidden', !hasVip);

          if (previewBtn) {
            if (isAdminAccount()) {
              previewBtn.classList.remove('hidden');
              previewBtn.textContent = isStudentPreview ? '🔙 وضع المشرف' : '👁️ معاينة كتلميذ';
            } else {
              previewBtn.classList.add('hidden');
            }
          }

          if (adminBtn) adminBtn.classList.toggle('hidden', !isEffectiveAdmin());
        } else {
          isStudentPreview = false;
          const authCard = document.getElementById('authCard');
          const profCard = document.getElementById('profileCard');
          if (authCard) authCard.classList.remove('hidden');
          if (profCard) profCard.classList.add('hidden');
          const greetEl = document.getElementById('userGreeting');
          if (greetEl) greetEl.textContent = 'زائر';
          const vipBadge = document.getElementById('headerVipBadge');
          if (vipBadge) vipBadge.classList.add('hidden');
          formatVipExpiryDisplay(null, false);
          if (previewBtn) previewBtn.classList.add('hidden');
          if (adminBtn) adminBtn.classList.add('hidden');
        }
      }

      async function handleSignUp() {
        if (!db) return showToast('تعذّر الاتصال بقاعدة البيانات');
        const full_name = document.getElementById('authName').value.trim();
        const email = document.getElementById('authEmail').value.trim();
        const password = document.getElementById('authPassword').value;
        if (!email || !password) return showToast('يرجى إدخال البريد وكلمة السر');

        const res = await db.auth.signUp({
          email: email,
          password: password,
          options: { data: { full_name: full_name || email.split('@')[0] } }
        });
        if (res.error) return showToast('تعذّر إنشاء الحساب: ' + res.error.message);
        const data = res.data;
        if (data && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          return showToast('هذا البريد مسجّل مسبقاً، اضغط «تسجيل الدخول».');
        }
        showToast('تم إنشاء الحساب بنجاح! مرحباً بك في BAC IN POCKET');
        if (data && data.user && data.session) {
          currentUser = data.user;
          isStudentPreview = false;
          await loadOrCreateProfile(currentUser);
          updateUserUI();
          renderSubjectsGrid();
        } else if (data && data.user) {
          showToast('تم إرسال رابط تأكيد إلى بريدك الإلكتروني إذا كان التفعيل مفعّلاً.');
        }
      }

      async function handleLogin() {
        if (!db) return showToast('تعذّر الاتصال بقاعدة البيانات');
        const email = document.getElementById('authEmail').value.trim();
        const password = document.getElementById('authPassword').value;
        if (!email || !password) return showToast('يرجى إدخال البريد وكلمة السر');

        const res = await db.auth.signInWithPassword({ email: email, password: password });
        if (res.error) return showToast('تعذّر تسجيل الدخول: ' + res.error.message);

        currentUser = res.data.user;
        isStudentPreview = false;
        userProfile = { points: 0, completed: [], favorites: [], quizPassed: [], is_vip: false, vip_expires_at: null, role: 'student' };
        await loadOrCreateProfile(currentUser);
        updateUserUI();
        renderSubjectsGrid();
        loadRoomResources();
        showToast('تم تسجيل الدخول بنجاح ✅');
      }

      async function handleLogout() {
        if (hasPendingSync) await flushProfileSync();
        if (db) await db.auth.signOut();
        currentUser = null;
        isStudentPreview = false;
        userProfile = { points: 0, completed: [], favorites: [], quizPassed: [], is_vip: false, vip_expires_at: null, role: 'student' };
        localStorage.removeItem('bac_points');
        localStorage.removeItem('bac_completed');
        localStorage.removeItem('bac_favorites');
        localStorage.removeItem('bac_quiz_passed');
        const adminBtn = document.getElementById('adminNavBtn');
        if (adminBtn) adminBtn.classList.add('hidden');
        updateUserUI();
        renderSubjectsGrid();
        loadRoomResources();
        switchTab('library');
        showToast('تم تسجيل الخروج');
      }

      function scheduleProfileSync() {
        if (!currentUser) return;
        hasPendingSync = true;
        clearTimeout(syncTimer);
        syncTimer = setTimeout(function () { flushProfileSync(); }, 10000);
      }

      async function flushProfileSync() {
        if (!currentUser || !hasPendingSync || !db) return;
        hasPendingSync = false;
        clearTimeout(syncTimer);
        try {
          const res = await db.from('profiles').update({
            points: userProfile.points,
            completed_items: userProfile.completed,
            favorites: userProfile.favorites
          }).eq('id', currentUser.id);
          if (res.error) { hasPendingSync = true; showToast('تعذّر حفظ التقدم: ' + res.error.message); }
        } catch (e) {
          hasPendingSync = true;
        }
      }

      function addPoints(amount, reason) {
        userProfile.points = (userProfile.points || 0) + amount;
        safeStorageSet('bac_points', String(userProfile.points));
        updateUserUI();
        showToast('+' + amount + ' XP 🎉 ' + reason);
        scheduleProfileSync();
      }

      async function redeemVipCode() {
        if (!currentUser) return showToast('يرجى تسجيل الدخول أو إنشاء حساب أولاً لتفعيل الكود');
        if (!db) return showToast('تعذّر الاتصال بقاعدة البيانات');
        const code = document.getElementById('vipCodeInput').value.trim().toUpperCase();
        if (!code) return showToast('أدخل كود التفعيل أولاً');

        const btn = document.getElementById('redeemVipBtn');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ جاري التحقق...'; }

        try {
          const res = await db.from('vip_codes').select('*').eq('code', code).single();
          if (res.error || !res.data) return showToast('كود التفعيل غير صحيح');
          const data = res.data;
          if (data.is_used) return showToast('هذا الكود مستعمل مسبقاً');

          const durationDays = Number(data.duration_days || 30);
          const expires = new Date();
          expires.setDate(expires.getDate() + durationDays);
          const expiresIso = expires.toISOString();

          const profErr = await db.from('profiles').update({ is_vip: true, vip_expires_at: expiresIso }).eq('id', currentUser.id);
          if (profErr.error) return showToast('تعذّر تثبيت الاشتراك: ' + profErr.error.message);

          await db.from('vip_codes').update({
            is_used: true,
            used_by: currentUser.id,
            used_by_email: currentUser.email,
            used_at: new Date().toISOString()
          }).eq('code', code);

          userProfile.is_vip = true;
          userProfile.vip_expires_at = expiresIso;
          isStudentPreview = false;
          document.getElementById('vipCodeInput').value = '';
          updateUserUI();
          renderSubjectsGrid();
          loadRoomResources();
          if (isAdminAccount()) await loadAdminData(studentsPage);
          showToast('مبروك! تم تفعيل اشتراك VIP وتثبيته بنجاح 👑');
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = 'تفعيل الاشتراك الآن 🚀'; }
        }
      }

      function populateSubjectSelectors() {
        ['roomSubjectSelect', 'admSubject', 'chapAdminSubject'].forEach(function (id) {
          const sel = document.getElementById(id);
          if (sel) {
            sel.innerHTML = SUBJECTS.map(function (s) {
              return '<option value="' + escapeAttr(s.name) + '">' + s.icon + ' ' + s.name + '</option>';
            }).join('');
          }
        });
      }

      function isSameSubject(a, b) { return normalizeKey(a) === normalizeKey(b); }
      function isSameChapter(a, b) { return normalizeKey(a) === normalizeKey(b); }
      function isSameSubtype(itemType, subtype) { return normalizeKey(itemType) === normalizeKey(subtype); }
      function isOtherSubtype(itemType) {
        const t = normalizeKey(itemType);
        if (!t) return true;
        return !CORE_SUBTYPES.some(function (st) { return normalizeKey(st) === t; });
      }

      async function fetchChapters(forceRefresh) {
        if (!forceRefresh) {
          try {
            const cachedRaw = localStorage.getItem(CHAPTERS_CACHE_KEY);
            if (cachedRaw) {
              const parsed = JSON.parse(cachedRaw);
              if (Array.isArray(parsed) && parsed.length) {
                allChapters = parsed;
                renderAdminChapters();
                syncAdminChapterOptions();
                renderSubjectsGrid();
                renderAdminContents();
              }
            }
          } catch (e) {}
        }
        if (!db) return;
        try {
          const res = await db.from('chapters').select('id, subject, title, created_at').order('created_at', { ascending: true });
          if (!res.error && Array.isArray(res.data)) {
            allChapters = res.data;
            safeStorageSet(CHAPTERS_CACHE_KEY, JSON.stringify(allChapters));
            renderAdminChapters();
            syncAdminChapterOptions();
            renderSubjectsGrid();
            renderAdminContents();
          }
        } catch (e) {}
      }

      function getSubjectChapters(subjectName) {
        const seen = new Set();
        const result = [];
        function pushUnique(val) {
          const clean = String(val || '').trim();
          if (!clean) return;
          const k = normalizeKey(clean);
          if (!seen.has(k)) {
            seen.add(k);
            result.push(clean);
          }
        }
        allChapters.filter(function (ch) { return isSameSubject(ch.subject, subjectName); })
          .forEach(function (ch) { pushUnique(ch.title); });
        allContents.filter(function (item) { return isSameSubject(item.subject, subjectName) && item.chapter; })
          .forEach(function (item) { pushUnique(item.chapter); });
        return result;
      }

      function syncAdminChapterOptions(preferredChapter) {
        const subEl = document.getElementById('admSubject');
        const sel = document.getElementById('admChapter');
        if (!subEl || !sel) return;
        const prevVal = preferredChapter !== undefined ? preferredChapter : sel.value;
        const chapters = getSubjectChapters(subEl.value);
        sel.innerHTML = '<option value="">— بدون محور محدد —</option>' +
          chapters.map(function (ch) { return '<option value="' + escapeAttr(ch) + '">' + ch + '</option>'; }).join('');
        if (prevVal && chapters.some(function (ch) { return isSameChapter(ch, prevVal); })) {
          const matched = chapters.find(function (ch) { return isSameChapter(ch, prevVal); });
          if (matched) sel.value = matched;
        }
      }

      async function addChapter() {
        const subject = document.getElementById('chapAdminSubject').value;
        const title = document.getElementById('newChapterName').value.trim();
        if (!subject || !title) return showToast('اختر المادة واكتب اسم المحور');
        if (getSubjectChapters(subject).some(function (ch) { return isSameChapter(ch, title); })) {
          return showToast('هذا المحور مضاف مسبقاً لهذه المادة');
        }
        let created = { id: 'ch_' + Date.now(), subject: subject, title: title };
        if (db) {
          try {
            const res = await db.from('chapters').insert({ subject: subject, title: title }).select('id, subject, title').single();
            if (!res.error && res.data) created = res.data;
          } catch (e) {}
        }
        allChapters.push(created);
        safeStorageSet(CHAPTERS_CACHE_KEY, JSON.stringify(allChapters));
        document.getElementById('newChapterName').value = '';
        renderAdminChapters();
        syncAdminChapterOptions();
        renderSubjectsGrid();
        renderAdminContents();
        showToast('تمت إضافة محور "' + title + '" لمادة ' + subject + ' ✅');
      }

      function startEditChapterFromEl(btnEl) {
        const subject = decodeDataVal(btnEl && btnEl.dataset ? btnEl.dataset.sub : '');
        const title = decodeDataVal(btnEl && btnEl.dataset ? btnEl.dataset.title : '');
        if (!subject || !title) return;
        editingChapterKey = normalizeKey(subject) + '::' + normalizeKey(title);
        renderAdminChapters();
        const inp = document.getElementById('editChapterInput');
        if (inp) {
          inp.focus();
          inp.select();
        }
      }

      function cancelEditChapter() {
        editingChapterKey = '';
        renderAdminChapters();
      }

      async function saveEditedChapterFromEl(btnEl) {
        const subject = decodeDataVal(btnEl && btnEl.dataset ? btnEl.dataset.sub : '');
        const oldTitle = decodeDataVal(btnEl && btnEl.dataset ? btnEl.dataset.title : '');
        const inp = document.getElementById('editChapterInput');
        const newTitle = inp ? inp.value.trim() : '';
        if (!subject || !oldTitle) return;
        if (!newTitle) return showToast('يرجى إدخال اسم المحور');
        if (isSameChapter(oldTitle, newTitle)) {
          editingChapterKey = '';
          renderAdminChapters();
          return;
        }
        const duplicate = getSubjectChapters(subject).some(function (ch) {
          return !isSameChapter(ch, oldTitle) && isSameChapter(ch, newTitle);
        });
        if (duplicate) return showToast('يوجد محور آخر بهذا الاسم في هذه المادة');

        const matchingChapters = allChapters.filter(function (ch) {
          return isSameSubject(ch.subject, subject) && isSameChapter(ch.title, oldTitle);
        });

        if (db) {
          for (let i = 0; i < matchingChapters.length; i++) {
            const chRow = matchingChapters[i];
            if (chRow.id && !String(chRow.id).startsWith('ch_')) {
              try {
                const upRes = await db.from('chapters').update({ title: newTitle }).eq('id', chRow.id);
                if (upRes.error) return showToast('تعذّر تعديل المحور في السحابة: ' + upRes.error.message);
              } catch (e) {}
            }
          }
          try {
            const contentsToUpdate = allContents.filter(function (item) {
              return isSameSubject(item.subject, subject) && isSameChapter(item.chapter, oldTitle);
            });
            for (let j = 0; j < contentsToUpdate.length; j++) {
              await db.from('contents').update({ chapter: newTitle }).eq('id', contentsToUpdate[j].id);
            }
          } catch (e) {}
        }

        if (matchingChapters.length) {
          allChapters.forEach(function (ch) {
            if (isSameSubject(ch.subject, subject) && isSameChapter(ch.title, oldTitle)) {
              ch.title = newTitle;
            }
          });
        } else {
          allChapters.push({ id: 'ch_' + Date.now(), subject: subject, title: newTitle });
        }

        allContents.forEach(function (item) {
          if (isSameSubject(item.subject, subject) && isSameChapter(item.chapter, oldTitle)) {
            item.chapter = newTitle;
          }
        });

        if (isSameSubject(selectedSubject, subject) && isSameChapter(selectedChapter, oldTitle)) {
          selectedChapter = newTitle;
        }

        safeStorageSet(CHAPTERS_CACHE_KEY, JSON.stringify(allChapters));
        safeStorageSet(CACHE_KEY, JSON.stringify({ ts: Date.now(), items: allContents }));
        editingChapterKey = '';

        renderAdminChapters();
        syncAdminChapterOptions(newTitle);
        renderSubjectsGrid();
        renderAdminContents();
        showToast('تم تعديل المحور إلى "' + newTitle + '" ✅');
      }

      async function deleteChapterFromEl(btnEl) {
        const subject = decodeDataVal(btnEl && btnEl.dataset ? btnEl.dataset.sub : '');
        const title = decodeDataVal(btnEl && btnEl.dataset ? btnEl.dataset.title : '');
        if (!subject || !title) return;
        const target = allChapters.find(function (ch) { return isSameSubject(ch.subject, subject) && isSameChapter(ch.title, title); });
        if (target && target.id && !String(target.id).startsWith('ch_') && db) {
          try { await db.from('chapters').delete().eq('id', target.id); } catch (e) {}
        }
        allChapters = allChapters.filter(function (ch) { return !(isSameSubject(ch.subject, subject) && isSameChapter(ch.title, title)); });
        if (editingChapterKey === normalizeKey(subject) + '::' + normalizeKey(title)) {
          editingChapterKey = '';
        }
        safeStorageSet(CHAPTERS_CACHE_KEY, JSON.stringify(allChapters));
        if (isSameSubject(selectedSubject, subject) && isSameChapter(selectedChapter, title)) {
          selectedChapter = '';
          selectedSubtype = '';
        }
        renderAdminChapters();
        syncAdminChapterOptions();
        renderSubjectsGrid();
        renderAdminContents();
        showToast('تم حذف المحور');
      }

      function renderAdminChapters() {
        const subEl = document.getElementById('chapAdminSubject');
        const box = document.getElementById('adminChaptersList');
        if (!subEl || !box) return;
        const sub = subEl.value;
        const chapters = getSubjectChapters(sub);
        if (!chapters.length) {
          box.innerHTML = '<p style="color:var(--muted);font-size:12.5px;">لا توجد محاور مضافة لهذه المادة بعد.</p>';
          return;
        }
        box.innerHTML = chapters.map(function (ch) {
          const rowKey = normalizeKey(sub) + '::' + normalizeKey(ch);
          if (editingChapterKey === rowKey) {
            return '<div class="todo-item"><div class="chapter-edit-row">' +
              '<input type="text" id="editChapterInput" class="chapter-edit-input" value="' + escapeAttr(ch) + '" />' +
              '<button type="button" class="btn btn-primary" style="padding:3px 9px;min-height:30px;font-size:11px;" ' +
                'data-sub="' + encodeDataVal(sub) + '" data-title="' + encodeDataVal(ch) + '" onclick="saveEditedChapterFromEl(this)">حفظ</button>' +
              '<button type="button" class="btn btn-outline" style="padding:3px 8px;min-height:30px;font-size:11px;" onclick="cancelEditChapter()">إلغاء</button>' +
            '</div></div>';
          }
          return '<div class="todo-item"><span style="font-weight:700;">📌 ' + ch + '</span>' +
            '<div class="chapter-row-actions">' +
              '<button type="button" class="btn btn-outline" style="padding:3px 9px;min-height:30px;font-size:11px;color:var(--blue-dark);border-color:#BFDBFE;" ' +
                'data-sub="' + encodeDataVal(sub) + '" data-title="' + encodeDataVal(ch) + '" onclick="startEditChapterFromEl(this)">تعديل</button>' +
              '<button type="button" class="btn btn-danger" style="padding:3px 9px;min-height:30px;font-size:11px;" ' +
                'data-sub="' + encodeDataVal(sub) + '" data-title="' + encodeDataVal(ch) + '" onclick="deleteChapterFromEl(this)">حذف</button>' +
            '</div></div>';
        }).join('');
      }

      function resetInsideFilters() {
        subjectSearchQuery = '';
        subjectStateFilter = 'all';
      }

      function syncHomeWidgetsVisibility() {
        const isSubjectOpen = selectedSubject !== 'الكل';
        const topGrid = document.getElementById('homeWidgetsGrid');
        const chalCard = document.getElementById('dailyChallengeCard');
        if (topGrid) topGrid.classList.toggle('hidden', isSubjectOpen);
        if (chalCard) chalCard.classList.toggle('hidden', isSubjectOpen);
        renderLastReviewedCard();
      }

      function selectSubjectFromEl(el, event) {
        if (event) event.stopPropagation();
        const subName = decodeDataVal(el && el.dataset ? el.dataset.sub : '');
        if (!subName) return;
        if (isSameSubject(selectedSubject, subName)) {
          closeSubjectCard(event);
          return;
        }
        selectedSubject = subName;
        selectedChapter = '';
        selectedSubtype = '';
        showAllInSubject = false;
        resetInsideFilters();
        syncHomeWidgetsVisibility();
        renderSubjectsGrid();
      }

      function closeSubjectCard(event) {
        if (event) event.stopPropagation();
        selectedSubject = 'الكل';
        selectedChapter = '';
        selectedSubtype = '';
        showAllInSubject = false;
        resetInsideFilters();
        syncHomeWidgetsVisibility();
        renderSubjectsGrid();
      }

      function selectChapterFromEl(el, event) {
        if (event) event.stopPropagation();
        selectedChapter = decodeDataVal(el && el.dataset ? el.dataset.ch : '');
        selectedSubtype = '';
        showAllInSubject = false;
        renderSubjectsGrid();
      }

      function backToChaptersInside(event) {
        if (event) event.stopPropagation();
        selectedChapter = '';
        selectedSubtype = '';
        showAllInSubject = false;
        renderSubjectsGrid();
      }

      function showAllSubjectInside(event) {
        if (event) event.stopPropagation();
        showAllInSubject = true;
        selectedChapter = '';
        selectedSubtype = '';
        renderSubjectsGrid();
      }

      function selectSubtypeFromEl(el, event) {
        if (event) event.stopPropagation();
        const subtypeName = decodeDataVal(el && el.dataset ? el.dataset.st : '');
        selectedSubtype = (selectedSubtype === subtypeName) ? '' : subtypeName;
        renderSubjectsGrid();
      }

      function updateInsideSearchQuery(val) {
        subjectSearchQuery = String(val || '');
        renderSubjectsGrid();
        const inp = document.getElementById('insideSearchInput');
        if (inp) {
          inp.focus();
          const len = inp.value.length;
          try { inp.setSelectionRange(len, len); } catch (e) {}
        }
      }

      function clearInsideSearch(event) {
        if (event) event.stopPropagation();
        subjectSearchQuery = '';
        renderSubjectsGrid();
        const inp = document.getElementById('insideSearchInput');
        if (inp) inp.focus();
      }

      function setInsideStateFilter(filterKey, event) {
        if (event) event.stopPropagation();
        subjectStateFilter = filterKey;
        renderSubjectsGrid();
      }

      function hasActiveInsideSearchOrFilter() {
        return Boolean(subjectSearchQuery.trim()) || subjectStateFilter !== 'all';
      }

      function filterItemsBySearchAndState(items) {
        const q = normalizeKey(subjectSearchQuery).toLowerCase();
        return items.filter(function (item) {
          const idStr = String(item.id);
          if (subjectStateFilter === 'favorites' && !userProfile.favorites.includes(idStr)) return false;
          if (subjectStateFilter === 'completed' && !userProfile.completed.includes(idStr)) return false;
          if (q) {
            const hay = normalizeKey(
              (item.title || '') + ' ' + (item.description || '') + ' ' + (item.chapter || '') + ' ' + (item.type || item.format || '')
            ).toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });
      }

      function renderInsideToolbar(subItems) {
        const favCount = subItems.filter(function (c) { return userProfile.favorites.includes(String(c.id)); }).length;
        const doneCount = subItems.filter(function (c) { return userProfile.completed.includes(String(c.id)); }).length;
        const hasClear = Boolean(subjectSearchQuery.trim());

        return '<div class="inside-toolbar" onclick="event.stopPropagation()">' +
          '<div class="inside-search-row">' +
            '<input type="text" id="insideSearchInput" class="inside-search-input" value="' + escapeAttr(subjectSearchQuery) + '" ' +
              'placeholder="🔎 ابحث سريعاً عن درس أو ملف أو محور داخل المادة..." oninput="updateInsideSearchQuery(this.value)" />' +
            (hasClear ? '<button class="btn btn-outline" style="padding:6px 11px;min-height:36px;font-size:12px;" onclick="clearInsideSearch(event)">✕ مسح</button>' : '') +
          '</div>' +
          '<div class="inside-filter-row">' +
            '<button class="inside-filter-btn ' + (subjectStateFilter === 'all' ? 'active' : '') + '" onclick="setInsideStateFilter(\'all\', event)">الكل (' + subItems.length + ')</button>' +
            '<button class="inside-filter-btn ' + (subjectStateFilter === 'favorites' ? 'active' : '') + '" onclick="setInsideStateFilter(\'favorites\', event)">⭐ المفضلة (' + favCount + ')</button>' +
            '<button class="inside-filter-btn ' + (subjectStateFilter === 'completed' ? 'active' : '') + '" onclick="setInsideStateFilter(\'completed\', event)">✅ المكتمل (' + doneCount + ')</button>' +
          '</div>' +
        '</div>';
      }

      function renderContentCardsHtml(items) {
        const filteredItems = filterItemsBySearchAndState(items);
        if (!filteredItems.length) {
          const msg = hasActiveInsideSearchOrFilter()
            ? 'لا توجد موارد مطابقة للبحث أو الفلتر المحدد.'
            : 'لا يوجد محتوى في هذا الخيار حالياً.';
          return '<p style="color:var(--muted);padding:8px 0;font-size:13px;">' + msg + '</p>';
        }
        const canAccessVip = hasEffectiveVipAccess();
        return '<div class="contents-grid">' + filteredItems.map(function (item) {
          const idStr = String(item.id);
          const isVipItem = item.access_level === 'vip';
          const locked = isVipItem && !canAccessVip;
          const isDone = userProfile.completed.includes(idStr);
          const isFav = userProfile.favorites.includes(idStr);
          const typeLabel = item.type || item.format || 'درس';
          const chapterTag = item.chapter ? ' • ' + item.chapter : '';
          const safeDesc = item.description || ('مورد ' + typeLabel + ' في مادة ' + item.subject);

          return '<div class="content-item" onclick="event.stopPropagation()">' +
            '<div>' +
              '<div class="badge-row">' +
                '<span class="type-badge">' + item.subject + chapterTag + ' • ' + typeLabel + '</span>' +
                '<span class="access-badge ' + (isVipItem ? 'vip' : 'free') + '">' + (isVipItem ? 'VIP 👑' : 'مجاني') + '</span>' +
              '</div>' +
              '<h4 class="content-title" style="margin-top:8px;">' + item.title + '</h4>' +
              '<p class="content-desc" style="margin-top:4px;">' + safeDesc + '</p>' +
            '</div>' +
            '<div class="content-actions">' +
              (locked
                ? '<button class="btn btn-orange" onclick="switchTab(\'account\')">🔒 اشترك لفتح المحتوى</button>'
                : '<button class="btn btn-primary" data-id="' + escapeAttr(idStr) + '" onclick="openContentFromEl(this)">👁️ فتح ومراجعة</button>') +
              '<button class="btn btn-outline ' + (isDone ? 'done' : '') + '" data-id="' + escapeAttr(idStr) + '" onclick="toggleCompleteFromEl(this)">' + (isDone ? '✅ أُنجز' : '☑️ أتممت') + '</button>' +
              '<button class="btn btn-outline" style="padding:9px 11px;" data-id="' + escapeAttr(idStr) + '" onclick="toggleFavoriteFromEl(this)">' + (isFav ? '⭐' : '☆') + '</button>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>';
      }

      function getItemsForChapter(subjectName, chapterKey) {
        const subItems = allContents.filter(function (c) { return isSameSubject(c.subject, subjectName); });
        if (chapterKey === UNASSIGNED_CHAPTER_KEY) {
          return subItems.filter(function (c) { return !String(c.chapter || '').trim(); });
        }
        return subItems.filter(function (c) { return isSameChapter(c.chapter, chapterKey); });
      }

      function renderExpandedSubjectBody(sub) {
        const chapters = getSubjectChapters(sub.name);
        const subItems = allContents.filter(function (c) { return isSameSubject(c.subject, sub.name); });
        const unassignedItems = subItems.filter(function (c) { return !String(c.chapter || '').trim(); });

        const trail = [sub.name];
        if (selectedChapter === UNASSIGNED_CHAPTER_KEY) trail.push('موارد عامة / بدون محور');
        else if (selectedChapter) trail.push(selectedChapter);

        if (selectedSubtype === OTHER_SUBTYPE_KEY) trail.push('أنواع أخرى');
        else if (selectedSubtype) trail.push(selectedSubtype);
        else if (showAllInSubject) trail.push('كل المحتويات');

        if (subjectStateFilter === 'favorites') trail.push('⭐ المفضلة');
        else if (subjectStateFilter === 'completed') trail.push('✅ المكتمل');

        if (subjectSearchQuery.trim()) trail.push('🔎 "' + subjectSearchQuery.trim() + '"');

        let bodyHtml = '<div class="inside-header" onclick="event.stopPropagation()">' +
          '<div class="inside-subject-title">' +
            '<div class="subject-icon">' + sub.icon + '</div>' +
            '<div style="min-width:0;">' +
              '<div class="subject-name" style="margin:0;">' + sub.name + '</div>' +
              '<div style="font-size:11.5px;color:var(--muted);">بطاقة المادة التفاعلية (' + subItems.length + ' مورد)</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button class="btn btn-outline" style="font-size:12px;padding:5px 10px;min-height:34px;" onclick="refreshFromCloud(event)">🔄 تحديث فوري</button>' +
            (selectedChapter ? '<button class="btn btn-outline" style="font-size:12px;padding:5px 10px;min-height:34px;" onclick="backToChaptersInside(event)">⬅️ المحاور</button>' : '') +
            '<button class="btn btn-outline" style="font-size:12px;padding:5px 10px;min-height:34px;" onclick="showAllSubjectInside(event)">📂 الكل (' + subItems.length + ')</button>' +
            '<button class="btn btn-danger" style="font-size:12px;padding:5px 10px;min-height:34px;" onclick="closeSubjectCard(event)">✕ إغلاق</button>' +
          '</div>' +
        '</div>' +
        '<div class="inside-nav-trail" onclick="event.stopPropagation()">' + trail.join(' ← ') + '</div>' +
        renderInsideToolbar(subItems);

        if (!selectedChapter && !showAllInSubject) {
          if (hasActiveInsideSearchOrFilter()) {
            return bodyHtml + '<div class="inside-items-area">' + renderContentCardsHtml(subItems) + '</div>';
          }
          if (!chapters.length && !unassignedItems.length) {
            return bodyHtml + '<p style="color:var(--muted);font-size:13px;" onclick="event.stopPropagation()">محتوى هذه المادة قيد الإعداد ولم تُضف محاورها أو دروسها بعد. اضغط «تحديث فوري» للتحقق من أحدث الإضافات، أو ابدأ بمراجعة المواد المتوفرة حالياً.</p>';
          }
          const chapterCards = chapters.map(function (ch) {
            const chItems = getItemsForChapter(sub.name, ch);
            const chCount = chItems.length;
            const vipCount = chItems.filter(function (c) { return c.access_level === 'vip'; }).length;
            const freeCount = chCount - vipCount;
            let vipBadgeHtml = '';
            if (chCount > 0 && vipCount > 0 && freeCount > 0) {
              vipBadgeHtml = '<span class="chapter-free-pill">' + freeCount + ' مجاني</span><span class="chapter-vip-pill">👑 ' + vipCount + ' VIP</span>';
            } else if (chCount > 0 && vipCount > 0) {
              vipBadgeHtml = '<span class="chapter-vip-pill">👑 VIP</span>';
            } else if (chCount > 0) {
              vipBadgeHtml = '<span class="chapter-free-pill">مجاني</span>';
            }
            return '<div class="chapter-card" data-ch="' + encodeDataVal(ch) + '" onclick="selectChapterFromEl(this, event)">' +
              '<div class="chapter-title">📌 ' + ch + '</div>' +
              '<div class="chapter-meta"><span>' + chCount + ' مورد</span>' + vipBadgeHtml + '</div>' +
            '</div>';
          });
          if (unassignedItems.length) {
            chapterCards.push(
              '<div class="chapter-card" style="border-style:dashed;" data-ch="' + encodeDataVal(UNASSIGNED_CHAPTER_KEY) + '" onclick="selectChapterFromEl(this, event)">' +
                '<div class="chapter-title">🗂️ موارد عامة / بدون محور</div>' +
                '<div class="chapter-meta"><span>' + unassignedItems.length + ' مورد</span><span class="chapter-free-pill">متاح</span></div>' +
              '</div>'
            );
          }
          return bodyHtml + '<div class="chapters-grid">' + chapterCards.join('') + '</div>';
        }

        if (selectedChapter) {
          const chItems = getItemsForChapter(sub.name, selectedChapter);
          const otherItems = chItems.filter(function (c) { return isOtherSubtype(c.type || c.format); });
          const subtypeCards = CORE_SUBTYPES.map(function (st) {
            const count = chItems.filter(function (c) { return isSameSubtype(c.type || c.format, st); }).length;
            const activeCls = selectedSubtype === st ? 'active' : '';
            return '<div class="subtype-card ' + activeCls + '" data-st="' + encodeDataVal(st) + '" onclick="selectSubtypeFromEl(this, event)">' +
              '<span class="subtype-name">' + st + '</span>' +
              '<span class="subtype-sub">' + count + ' مورد</span>' +
            '</div>';
          });
          if (otherItems.length) {
            const activeCls = selectedSubtype === OTHER_SUBTYPE_KEY ? 'active' : '';
            subtypeCards.push(
              '<div class="subtype-card ' + activeCls + '" data-st="' + encodeDataVal(OTHER_SUBTYPE_KEY) + '" onclick="selectSubtypeFromEl(this, event)">' +
                '<span class="subtype-name">أنواع أخرى</span>' +
                '<span class="subtype-sub">' + otherItems.length + ' مورد</span>' +
              '</div>'
            );
          }
          bodyHtml += '<div class="subtypes-grid">' + subtypeCards.join('') + '</div>';
          if (selectedSubtype) {
            const filtered = selectedSubtype === OTHER_SUBTYPE_KEY
              ? otherItems
              : chItems.filter(function (c) { return isSameSubtype(c.type || c.format, selectedSubtype); });
            bodyHtml += '<div class="inside-items-area">' + renderContentCardsHtml(filtered) + '</div>';
          } else if (chItems.length) {
            bodyHtml += '<div class="inside-items-area"><p style="font-size:12.5px;color:var(--muted);margin-bottom:8px;font-weight:700;">اختر نوع المحتوى أعلاه لعرضه، أو استعرض جميع موارد المحور (' + chItems.length + '):</p>' + renderContentCardsHtml(chItems) + '</div>';
          }
          return bodyHtml;
        }

        return bodyHtml + '<div class="inside-items-area">' + renderContentCardsHtml(subItems) + '</div>';
      }

      function renderSubjectsGrid() {
        const grid = document.getElementById('subjectsGrid');
        if (!grid) return;
        const safeContents = Array.isArray(allContents) ? allContents : [];
        const safeCompleted = Array.isArray(userProfile && userProfile.completed) ? userProfile.completed : [];

        grid.innerHTML = SUBJECTS.map(function (sub) {
          const subItems = safeContents.filter(function (c) { return isSameSubject(c.subject, sub.name); });
          const doneCount = subItems.filter(function (c) { return safeCompleted.includes(String(c.id)); }).length;
          const pct = subItems.length ? Math.round((doneCount / subItems.length) * 100) : 0;
          if (isSameSubject(selectedSubject, sub.name)) {
            return '<div class="subject-card expanded">' + renderExpandedSubjectBody(sub) + '</div>';
          }
          return '<div class="subject-card" data-sub="' + encodeDataVal(sub.name) + '" onclick="selectSubjectFromEl(this, event)">' +
            '<div class="subject-icon">' + sub.icon + '</div>' +
            '<div class="subject-name">' + sub.name + '</div>' +
            '<div style="font-size:12px;color:var(--muted);">' + subItems.length + ' موارد</div>' +
            '<div class="progress-mini"><div class="progress-mini-fill" style="width:' + pct + '%"></div></div>' +
            '<div class="progress-label">الإنجاز: ' + pct + '%</div>' +
          '</div>';
        }).join('');
      }

      async function refreshFromCloud(event) {
        if (event) event.stopPropagation();
        const btn = document.getElementById('cloudSyncBtn');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ جاري التحديث...'; }
        try {
          Object.keys(localStorage)
            .filter(function (k) { return k.startsWith(BODY_CACHE_PREFIX); })
            .forEach(function (k) { localStorage.removeItem(k); });
          allContents.forEach(function (item) { delete item.body_text; });
          await Promise.all([fetchChapters(true), fetchContents(true)]);
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = '🔄 تحديث فوري'; }
        }
      }

      async function fetchContents(forceRefresh) {
        if (!forceRefresh) {
          try {
            const cachedRaw = localStorage.getItem(CACHE_KEY);
            if (cachedRaw) {
              const cached = JSON.parse(cachedRaw);
              if (cached && Array.isArray(cached.items) && (Date.now() - cached.ts) < CACHE_TTL_MS) {
                allContents = cached.items;
                renderSubjectsGrid();
                renderAdminContents();
                loadRoomResources();
                return;
              }
            }
          } catch (e) {}
        }
        if (!db) return;
        const res = await db
          .from('contents')
          .select('id, title, subject, chapter, type, access_level, description, file_url, created_at')
          .order('created_at', { ascending: false });
        if (res.error) {
          if (forceRefresh) showToast('تعذّر التحديث من السحابة: ' + res.error.message);
          return;
        }
        allContents = res.data || [];
        safeStorageSet(CACHE_KEY, JSON.stringify({ ts: Date.now(), items: allContents }));
        renderSubjectsGrid();
        renderAdminContents();
        loadRoomResources();
        if (forceRefresh) showToast('تم التحديث الفوري من السحابة بنجاح ✅');
      }

      async function getLazyBodyText(item) {
        const idStr = String(item.id);
        if (item.body_text) return item.body_text;
        const localKey = BODY_CACHE_PREFIX + idStr;
        const savedBody = localStorage.getItem(localKey);
        if (savedBody !== null) {
          item.body_text = savedBody;
          return savedBody;
        }
        if (!db) return '';
        const res = await db.from('contents').select('body_text').eq('id', item.id).single();
        if (res.error || !res.data) return '';
        const text = res.data.body_text || '';
        item.body_text = text;
        safeStorageSet(localKey, text);
        return text;
      }

      function extractDriveUrl(rawText) {
        if (!rawText || typeof rawText !== 'string') return '';
        const match = rawText.match(/https?:\/\/(?:drive|docs)\.google\.com\/[^\s"'<>]+/i);
        return match ? match[0].trim() : '';
      }

      function toEmbedUrl(rawUrl) {
        if (!rawUrl) return { kind: 'iframe', src: '' };
        const url = rawUrl.trim();
        const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
        if (ytMatch && ytMatch[1]) {
          return { kind: 'iframe', src: 'https://www.youtube.com/embed/' + ytMatch[1] };
        }
        const gdFileMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
        if (gdFileMatch && gdFileMatch[1]) {
          return { kind: 'iframe', src: 'https://drive.google.com/file/d/' + gdFileMatch[1] + '/preview' };
        }
        const gdIdMatch = url.match(/drive\.google\.com\/(?:open|uc)\?[^"'<\s]*[?&]id=([A-Za-z0-9_-]+)/);
        if (gdIdMatch && gdIdMatch[1]) {
          return { kind: 'iframe', src: 'https://drive.google.com/file/d/' + gdIdMatch[1] + '/preview' };
        }
        if (url.match(/\.(mp4|webm|ogg)(\?.*)?$/i)) {
          return { kind: 'video', src: url };
        }
        return { kind: 'iframe', src: url };
      }

      function isHtmlMarkup(str) {
        if (!str) return false;
        const trimmed = str.trim();
        return trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html') || /<(div|section|style|script|h1|h2|p|table)\b/i.test(trimmed);
      }

      function openContentFromEl(btnEl) { openContent(btnEl && btnEl.dataset ? btnEl.dataset.id : ''); }
      function toggleCompleteFromEl(btnEl) { toggleComplete(btnEl && btnEl.dataset ? btnEl.dataset.id : ''); }
      function toggleFavoriteFromEl(btnEl) { toggleFavorite(btnEl && btnEl.dataset ? btnEl.dataset.id : ''); }

      let viewerItemId = null;

      function updateViewerDoneBtn() {
        const btn = document.getElementById('viewerDoneBtn');
        if (!btn) return;
        const done = userProfile.completed.includes(viewerItemId);
        btn.textContent = done ? '✅ أُنجز' : '☑️ أتممت المراجعة';
        btn.disabled = done;
      }

      function completeFromViewer() {
        if (!viewerItemId || userProfile.completed.includes(viewerItemId)) return;
        toggleComplete(viewerItemId);
        updateViewerDoneBtn();
      }

      async function openContent(idStr) {
        const item = allContents.find(function (c) { return String(c.id) === String(idStr); });
        if (!item) return;
        if (item.access_level === 'vip' && !hasEffectiveVipAccess()) {
          showToast('هذا المحتوى مخصص لمشتركي VIP 👑');
          switchTab('account');
          return;
        }
        saveLastReviewed(item);
        viewerItemId = String(item.id);
        updateViewerDoneBtn();
        const chPart = item.chapter ? (' — ' + item.chapter) : '';
        document.getElementById('modalTitle').textContent = item.subject + chPart + ' — ' + item.title;
        const body = document.getElementById('modalBody');
        body.innerHTML = '<p style="color:var(--muted);padding:12px;">⏳ جاري تحضير المحتوى...</p>';
        document.getElementById('viewerModal').classList.add('open');

        const bodyText = await getLazyBodyText(item);
        const url = (item.file_url || item.url || '').trim();
        const type = (item.type || item.format || '').toUpperCase();
        body.innerHTML = '';

        const driveLink = extractDriveUrl(url) || extractDriveUrl(bodyText);
        if (driveLink) {
          const embedded = toEmbedUrl(driveLink);
          const wrap = document.createElement('div');
          wrap.style.cssText = 'display:flex;flex-direction:column;gap:10px;flex:1;min-height:0;';
          const iframe = document.createElement('iframe');
          iframe.className = 'viewer-frame';
          iframe.allow = 'autoplay; fullscreen; encrypted-media';
          iframe.src = embedded.src;
          wrap.appendChild(iframe);
          const extLink = document.createElement('a');
          extLink.href = driveLink;
          extLink.target = '_blank';
          extLink.rel = 'noopener noreferrer';
          extLink.textContent = 'فتح الملف في نافذة جديدة ↗';
          extLink.style.cssText = 'text-align:center;padding:10px 14px;border-radius:10px;background:#EBF4FB;color:#155380;text-decoration:none;font-weight:800;flex-shrink:0;';
          wrap.appendChild(extLink);
          body.appendChild(wrap);
        } else if (bodyText && (type === 'HTML' || isHtmlMarkup(bodyText))) {
          const iframe = document.createElement('iframe');
          iframe.className = 'viewer-frame';
          iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');
          iframe.srcdoc = bodyText;
          body.appendChild(iframe);
        } else if (bodyText) {
          const div = document.createElement('div');
          div.className = 'text-reader';
          div.textContent = bodyText;
          body.appendChild(div);
        } else if (url) {
          const embedded = toEmbedUrl(url);
          if (embedded.kind === 'video') {
            body.innerHTML = '<video controls autoplay style="width:100%;border-radius:12px;max-height:72vh;" src="' + escapeAttr(embedded.src) + '"></video>';
          } else {
            const iframe = document.createElement('iframe');
            iframe.className = 'viewer-frame';
            iframe.allow = 'autoplay; fullscreen; encrypted-media';
            iframe.src = embedded.src;
            body.appendChild(iframe);
          }
        } else {
          body.innerHTML = '<p style="padding:12px;color:var(--muted);">لا يوجد محتوى مرفق للعرض.</p>';
        }
      }

      function markQuizPassed(contentId) {
        const id = String(contentId);
        if (!userProfile.quizPassed.includes(id)) {
          userProfile.quizPassed.push(id);
          safeStorageSet('bac_quiz_passed', JSON.stringify(userProfile.quizPassed));
        }
        if (!userProfile.completed.includes(id)) {
          toggleComplete(id);
        }
      }

      function subjectMasteryStatus(subject) {
        const items = allContents.filter(function (c) { return c.subject === subject; });
        const total = items.length;
        if (!total) return { total: 0, done: 0, mastered: false };
        const doneCount = items.filter(function (c) { return userProfile.completed.includes(String(c.id)); }).length;
        const quizItems = items.filter(function (c) { return (c.type || '') === 'اختبار'; });
        const quizOk = quizItems.every(function (c) { return userProfile.quizPassed.includes(String(c.id)); });
        return { total: total, done: doneCount, mastered: doneCount === total && quizOk };
      }

      function maybeShowMasteryCard(subject) {
        if (!subject) return;
        const status = subjectMasteryStatus(subject);
        if (!status.mastered) return;
        let shown = [];
        try { shown = JSON.parse(localStorage.getItem('bac_mastery_shown') || '[]'); } catch (e) {}
        if (shown.includes(subject)) return;
        shown.push(subject);
        safeStorageSet('bac_mastery_shown', JSON.stringify(shown));

        const overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:18px;';
        overlay.innerHTML = '<div style="background:#fff;border-radius:16px;padding:22px;max-width:360px;width:100%;text-align:center;font-family:inherit;">'
          + '<div style="font-size:40px;">🏆</div>'
          + '<h3 style="margin:10px 0 6px;color:#155380;">أتممتَ مادة ' + escapeAttr(subject) + '!</h3>'
          + '<p style="color:#555;font-size:14px;line-height:1.7;">راجعت كل عناصر هذه المادة ونجحت في كل اختباراتها. واصل على بقية المواد لإتمام البكالوريا كاملة 💪</p>'
          + '<button style="margin-top:14px;padding:10px 22px;border:0;border-radius:10px;background:#F08A1E;color:#fff;font-weight:800;">تمام ✨</button>'
          + '</div>';
        overlay.querySelector('button').onclick = function () { overlay.remove(); };
        overlay.onclick = function (e) { if (e.target === overlay) overlay.remove(); };
        document.body.appendChild(overlay);
      }

      window.addEventListener('message', function (event) {
        const data = event.data;
        if (!data || data.type !== 'BAC_QUIZ_COMPLETED') return;
        const score = Number(data.score);
        const targetId = data.contentId ? String(data.contentId) : viewerItemId;
        if (!targetId) return;
        if (!Number.isFinite(score) || score < 50) return;
        markQuizPassed(targetId);
        updateViewerDoneBtn();
        const item = allContents.find(function (c) { return String(c.id) === targetId; });
        if (item) maybeShowMasteryCard(item.subject);
      });

      function closeModal() {
        const m = document.getElementById('viewerModal');
        if (m) m.classList.remove('open');
        const body = document.getElementById('modalBody');
        if (body) body.innerHTML = '';
      }

      function toggleComplete(idStr) {
        const idx = userProfile.completed.indexOf(idStr);
        if (idx === -1) {
          userProfile.completed.push(idStr);
          safeStorageSet('bac_completed', JSON.stringify(userProfile.completed));
          renderSubjectsGrid();
          loadRoomResources();
          addPoints(10, 'إتمام مراجعة مورد!');
          flushProfileSync();
          const doneItem = allContents.find(function (c) { return String(c.id) === idStr; });
          if (doneItem) maybeShowMasteryCard(doneItem.subject);
        } else {
          userProfile.completed.splice(idx, 1);
          safeStorageSet('bac_completed', JSON.stringify(userProfile.completed));
          renderSubjectsGrid();
          loadRoomResources();
          userProfile.points = Math.max(0, Number(userProfile.points || 0) - 10);
          safeStorageSet('bac_points', String(userProfile.points));
          updateUserUI();
          scheduleProfileSync();
          flushProfileSync();
        }
      }

      function toggleFavorite(idStr) {
        const idx = userProfile.favorites.indexOf(idStr);
        if (idx === -1) {
          userProfile.favorites.push(idStr);
          showToast('أُضيف إلى مفضلة ليلة الامتحان ⭐');
        } else {
          userProfile.favorites.splice(idx, 1);
        }
        safeStorageSet('bac_favorites', JSON.stringify(userProfile.favorites));
        renderSubjectsGrid();
        loadRoomResources();
        scheduleProfileSync();
      }

      let timerSeconds = 25 * 60;
      let initialSeconds = 25 * 60;
      let timerInterval = null;

      function setTimerMinutes(mins, btn) {
        pauseTimer();
        initialSeconds = mins * 60;
        timerSeconds = initialSeconds;
        updateTimerDisplay();
        document.querySelectorAll('#sec-studyroom .chip').forEach(function (c) { c.classList.remove('active'); });
        if (btn) btn.classList.add('active');
      }

      function updateTimerDisplay() {
        const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
        const s = String(timerSeconds % 60).padStart(2, '0');
        const el = document.getElementById('timerDisplay');
        if (el) el.textContent = m + ':' + s;
      }

      function startTimer() {
        if (timerInterval) return;
        timerInterval = setInterval(function () {
          if (timerSeconds > 0) {
            timerSeconds--;
            updateTimerDisplay();
          } else {
            pauseTimer();
            const subSel = document.getElementById('roomSubjectSelect');
            const subName = subSel && subSel.value ? (' في ' + subSel.value) : '';
            addPoints(20, 'أتممت جلسة تركيز كاملة' + subName + '!');
            resetTimer();
          }
        }, 1000);
      }

      function pauseTimer() {
        clearInterval(timerInterval);
        timerInterval = null;
      }

      function resetTimer() {
        pauseTimer();
        timerSeconds = initialSeconds;
        updateTimerDisplay();
      }

      let todos = [];
      try {
        const pTodos = JSON.parse(localStorage.getItem('bac_todos') || '[]');
        if (Array.isArray(pTodos)) todos = pTodos;
      } catch (e) {}

      function renderTodos() {
        const list = document.getElementById('todoList');
        if (!list) return;
        list.innerHTML = todos.map(function (t, i) {
          return '<div class="todo-item ' + (t.done ? 'checked' : '') + '">' +
            '<span onclick="toggleTodo(' + i + ')" style="cursor:pointer;">' + (t.done ? '✅' : '⬜') + ' ' + t.text + '</span>' +
            '<button class="btn btn-danger" style="padding:3px 8px;min-height:30px;font-size:11px;flex-shrink:0;" onclick="deleteTodo(' + i + ')">حذف</button>' +
          '</div>';
        }).join('');
      }

      function addTodo() {
        const inp = document.getElementById('todoInput');
        if (!inp || !inp.value.trim()) return;
        todos.push({ text: inp.value.trim(), done: false });
        inp.value = '';
        safeStorageSet('bac_todos', JSON.stringify(todos));
        renderTodos();
      }

      function addPresetTodo(text) {
        const clean = String(text || '').trim();
        if (!clean) return;
        todos.push({ text: clean, done: false });
        safeStorageSet('bac_todos', JSON.stringify(todos));
        renderTodos();
        showToast('أُضيف الهدف إلى قائمة الحصة ✅');
      }

      function toggleTodo(i) {
        todos[i].done = !todos[i].done;
        safeStorageSet('bac_todos', JSON.stringify(todos));
        renderTodos();
        if (todos[i].done) addPoints(5, 'إنجاز هدف مراجعة!');
      }

      function deleteTodo(i) {
        todos.splice(i, 1);
        safeStorageSet('bac_todos', JSON.stringify(todos));
        renderTodos();
      }

      function saveNotes() {
        const el = document.getElementById('quickNotes');
        if (el) safeStorageSet('bac_notes', el.value);
      }

      function insertRoomTemplate(key) {
        const el = document.getElementById('quickNotes');
        const tpl = ROOM_TEMPLATES[key];
        if (!el || !tpl) return;
        const current = el.value || '';
        const sep = current.trim() ? '\n\n' : '';
        el.value = current + sep + tpl;
        saveNotes();
        el.focus();
        showToast('تم إدراج القالب في دفتر التلخيص 📝');
      }

      function setRoomFilter(filterKey, btnEl) {
        roomResourceFilter = filterKey || 'all';
        document.querySelectorAll('#roomFilterBar .inside-filter-btn').forEach(function (b) {
          b.classList.remove('active');
        });
        if (btnEl) btnEl.classList.add('active');
        loadRoomResources();
      }

      function loadRoomResources() {
        const sel = document.getElementById('roomSubjectSelect');
        const titleEl = document.getElementById('roomResTitle');
        const grid = document.getElementById('roomResourcesGrid');
        if (!sel || !grid) return;
        const sub = sel.value;
        const subItems = allContents.filter(function (c) { return isSameSubject(c.subject, sub); });
        const filtered = subItems.filter(function (item) {
          if (roomResourceFilter === 'all') return true;
          if (roomResourceFilter === 'uncompleted') return !userProfile.completed.includes(String(item.id));
          return isSameSubtype(item.type || item.format, roomResourceFilter);
        });
        if (titleEl) {
          titleEl.textContent = '📚 موارد مادة ' + sub + ' داخل القاعة (' + filtered.length + ' / ' + subItems.length + ')';
        }
        if (!filtered.length) {
          grid.innerHTML = '<p style="color:var(--muted);font-size:13px;">لا توجد موارد مطابقة لهذا الخيار في مادة ' + sub + '.</p>';
          return;
        }
        const canAccessVip = hasEffectiveVipAccess();
        grid.innerHTML = filtered.map(function (item) {
          const idStr = String(item.id);
          const locked = item.access_level === 'vip' && !canAccessVip;
          const isDone = userProfile.completed.includes(idStr);
          const chapterPart = item.chapter ? (' • ' + item.chapter) : '';
          return '<div class="content-item">' +
            '<div>' +
              '<div class="badge-row">' +
                '<span class="type-badge">' + (item.type || item.format || 'درس') + chapterPart + '</span>' +
                '<span class="access-badge ' + (item.access_level === 'vip' ? 'vip' : 'free') + '">' + (item.access_level === 'vip' ? 'VIP 👑' : 'مجاني') + '</span>' +
              '</div>' +
              '<h4 class="content-title" style="margin-top:8px;">' + item.title + '</h4>' +
            '</div>' +
            '<div class="content-actions">' +
              (locked
                ? '<button class="btn btn-orange" onclick="switchTab(\'account\')">🔒 VIP</button>'
                : '<button class="btn btn-primary" data-id="' + escapeAttr(idStr) + '" onclick="openContentFromEl(this)">فتح الآن</button>') +
              '<button class="btn btn-outline ' + (isDone ? 'done' : '') + '" data-id="' + escapeAttr(idStr) + '" onclick="toggleCompleteFromEl(this)">' + (isDone ? '✅ أُنجز' : '☑️ أتممت') + '</button>' +
            '</div>' +
          '</div>';
        }).join('');
      }

      function renderCalculator() {
        const box = document.getElementById('calcInputs');
        if (!box) return;
        const mainRows = SUBJECTS.map(function (s, idx) {
          return '<div class="calc-row">' +
            '<div><div class="calc-sub-name">' + s.icon + ' ' + s.name + '</div></div>' +
            '<span style="font-size:12px;color:var(--muted);font-weight:700;">الضارب ' + s.coeff + '</span>' +
            '<input type="number" id="note_' + idx + '" min="0" max="20" step="0.25" placeholder="/20" />' +
          '</div>';
        });

        const extraRows = CALC_EXTRA_SUBJECTS.map(function (ex) {
          const coeffLabel = ex.isBonusOver10
            ? '<span style="font-size:11.5px;color:var(--orange-dark);font-weight:800;">(اختياري)</span>'
            : '<span style="font-size:12px;color:var(--muted);font-weight:700;">الضارب ' + ex.coeff + '</span>';
          const hintHtml = ex.hint
            ? '<div class="calc-sub-hint">' + ex.hint + '</div>'
            : '';
          return '<div class="calc-row">' +
            '<div><div class="calc-sub-name">' + ex.icon + ' ' + ex.name + '</div>' + hintHtml + '</div>' +
            coeffLabel +
            '<input type="number" id="' + ex.id + '" min="0" max="20" step="0.25" placeholder="/20" />' +
          '</div>';
        });

        box.innerHTML = mainRows.concat(extraRows).join('');
      }

      function calculateBac() {
        let total = 0;
        let coeffs = 0;
        let hasAnyGrade = false;

        SUBJECTS.forEach(function (s, idx) {
          const el = document.getElementById('note_' + idx);
          const val = parseFloat(el ? el.value : '');
          if (!isNaN(val)) {
            total += val * s.coeff;
            coeffs += s.coeff;
            hasAnyGrade = true;
          }
        });

        CALC_EXTRA_SUBJECTS.forEach(function (ex) {
          const el = document.getElementById(ex.id);
          const val = parseFloat(el ? el.value : '');
          if (!isNaN(val)) {
            hasAnyGrade = true;
            if (ex.isBonusOver10) {
              if (val > 10) {
                total += (val - 10);
              }
            } else {
              total += val * ex.coeff;
              coeffs += ex.coeff;
            }
          }
        });

        if (!hasAnyGrade || !coeffs) return showToast('أدخل عدداً واحداً على الأقل في المواد الأساسية');
        const avg = (total / coeffs).toFixed(2);
        const res = document.getElementById('avgResultBox');
        if (!res) return;
        res.classList.remove('hidden');
        res.innerHTML = 'المعدل التقديري: <span style="color:#FFD166;">' + avg + ' / 20</span> ' + (Number(avg) >= 10 ? '🎉 ناجح بإذن الله!' : '💪 واصل المراجعة لرفعه!');
      }

      async function publishContent() {
        const title = document.getElementById('admTitle').value.trim();
        const subject = document.getElementById('admSubject').value;
        const chapter = document.getElementById('admChapter').value;
        const type = document.getElementById('admType').value;
        const access_level = document.getElementById('admAccess').value;
        const customDesc = document.getElementById('admDesc').value.trim();
        let body_text = document.getElementById('admBodyText').value.trim();
        let file_url = document.getElementById('admUrl').value.trim();
        const fileInput = document.getElementById('admFile');

        if (!title) return showToast('يرجى كتابة عنوان المحتوى');
        if (!db) return showToast('تعذّر الاتصال بقاعدة البيانات');

        const btn = document.getElementById('publishBtn');
        btn.disabled = true;
        btn.textContent = '⏳ جاري التثبيت والنشر...';

        try {
          if (fileInput.files && fileInput.files[0]) {
            const file = fileInput.files[0];
            const isInlineFile = /\.(html?|txt)$/i.test(file.name) || file.type === 'text/html' || file.type === 'text/plain';
            if (isInlineFile) {
              body_text = await file.text();
              file_url = '';
            } else {
              const cleanName = Date.now() + '_' + file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
              const upRes = await db.storage.from('bac-files').upload(cleanName, file);
              if (upRes.error) throw upRes.error;
              const pubRes = db.storage.from('bac-files').getPublicUrl(cleanName);
              file_url = (pubRes && pubRes.data) ? pubRes.data.publicUrl : '';
            }
          }

          const fallbackDesc = body_text && !isHtmlMarkup(body_text)
            ? body_text.slice(0, 120)
            : ('مورد ' + type + ' في مادة ' + subject + (chapter ? ' — ' + chapter : ''));

          const payload = {
            title: title,
            subject: subject,
            chapter: chapter || null,
            type: type,
            access_level: access_level,
            body_text: body_text || null,
            file_url: file_url || null,
            description: customDesc || fallbackDesc
          };

          let insRes = await db.from('contents').insert(payload)
            .select('id, title, subject, chapter, type, access_level, description, file_url, created_at');

          if (insRes.error && /chapter/i.test(insRes.error.message || '')) {
            const fallbackPayload = Object.assign({}, payload);
            delete fallbackPayload.chapter;
            insRes = await db.from('contents').insert(fallbackPayload)
              .select('id, title, subject, type, access_level, description, file_url, created_at');
          }

          if (insRes.error) throw insRes.error;
          const createdItem = (insRes.data && insRes.data[0])
            ? insRes.data[0]
            : Object.assign({}, payload, { id: Date.now(), created_at: new Date().toISOString() });
          if (!createdItem.chapter && chapter) createdItem.chapter = chapter;
          if (body_text) {
            createdItem.body_text = body_text;
            safeStorageSet(BODY_CACHE_PREFIX + String(createdItem.id), body_text);
          }

          allContents = [createdItem].concat(allContents);
          safeStorageSet(CACHE_KEY, JSON.stringify({ ts: Date.now(), items: allContents }));

          document.getElementById('admTitle').value = '';
          document.getElementById('admDesc').value = '';
          document.getElementById('admBodyText').value = '';
          document.getElementById('admUrl').value = '';
          fileInput.value = '';

          renderSubjectsGrid();
          renderAdminContents();
          loadRoomResources();
          showToast('تم تثبيت المحتوى في التطبيق بنجاح 🚀');
        } catch (err) {
          showToast('حدث خطأ أثناء النشر: ' + (err && err.message ? err.message : 'تحقق من الإعدادات'));
        } finally {
          btn.disabled = false;
          btn.textContent = '📤 نشر وتثبيت المحتوى في التطبيق';
        }
      }

      async function toggleContentAccessFromEl(btnEl) {
        await toggleContentAccess(btnEl && btnEl.dataset ? btnEl.dataset.id : '');
      }

      async function toggleContentAccess(id) {
        if (!db) return;
        const item = allContents.find(function (c) { return String(c.id) === String(id); });
        if (!item) return;
        const nextAccess = item.access_level === 'vip' ? 'free' : 'vip';
        const res = await db.from('contents').update({ access_level: nextAccess }).eq('id', id);
        if (res.error) return showToast('تعذّر تحديث صلاحية المحتوى: ' + res.error.message);
        item.access_level = nextAccess;
        safeStorageSet(CACHE_KEY, JSON.stringify({ ts: Date.now(), items: allContents }));
        renderSubjectsGrid();
        renderAdminContents();
        loadRoomResources();
        showToast(nextAccess === 'vip' ? 'تم تحويل المحتوى إلى VIP 👑' : 'تم فتح المحتوى للجميع (مجاني) ✅');
      }

      function syncEditChapterOptions(preferredChapter) {
        const subEl = document.getElementById('editSubject');
        const sel = document.getElementById('editChapter');
        if (!subEl || !sel) return;
        const chapters = getSubjectChapters(subEl.value);
        sel.innerHTML = '<option value="">— بدون محور محدد —</option>' +
          chapters.map(function (ch) { return '<option value="' + escapeAttr(ch) + '">' + ch + '</option>'; }).join('');
        if (preferredChapter) sel.value = preferredChapter;
      }

      async function openEditModalFromEl(btnEl) {
        await openEditModal(btnEl && btnEl.dataset ? btnEl.dataset.id : '');
      }

      async function openEditModal(id) {
        const item = allContents.find(function (c) { return String(c.id) === String(id); });
        if (!item) return;
        const fullBody = await getLazyBodyText(item);
        document.getElementById('editContentId').value = item.id;
        document.getElementById('editTitle').value = item.title || '';
        const subSel = document.getElementById('editSubject');
        subSel.innerHTML = SUBJECTS.map(function (s) {
          return '<option value="' + escapeAttr(s.name) + '">' + s.icon + ' ' + s.name + '</option>';
        }).join('');
        subSel.value = item.subject || SUBJECTS[0].name;
        syncEditChapterOptions(item.chapter || '');

        const typeSel = document.getElementById('editType');
        const currentType = item.type || item.format || 'ملخص';
        if (!Array.from(typeSel.options).some(function (o) { return o.value === currentType; })) {
          const opt = document.createElement('option');
          opt.value = currentType;
          opt.textContent = currentType;
          typeSel.appendChild(opt);
        }
        typeSel.value = currentType;

        document.getElementById('editAccess').value = item.access_level === 'vip' ? 'vip' : 'free';
        document.getElementById('editDesc').value = item.description || '';
        document.getElementById('editUrl').value = item.file_url || item.url || '';
        document.getElementById('editBodyText').value = fullBody || '';
        document.getElementById('editContentModal').classList.add('open');
      }

      function closeEditModal() {
        const m = document.getElementById('editContentModal');
        if (m) m.classList.remove('open');
      }

      async function saveEditedContent() {
        if (!db) return;
        const id = document.getElementById('editContentId').value;
        const title = document.getElementById('editTitle').value.trim();
        const subject = document.getElementById('editSubject').value;
        const chapter = document.getElementById('editChapter').value;
        const type = document.getElementById('editType').value;
        const access_level = document.getElementById('editAccess').value;
        const description = document.getElementById('editDesc').value.trim();
        const file_url = document.getElementById('editUrl').value.trim();
        const body_text = document.getElementById('editBodyText').value;

        if (!id || !title) return showToast('يرجى إدخال عنوان المحتوى');
        const btn = document.getElementById('saveEditBtn');
        btn.disabled = true;
        btn.textContent = '⏳ جاري الحفظ...';

        try {
          const updatePayload = {
            title: title,
            subject: subject,
            chapter: chapter || null,
            type: type,
            access_level: access_level,
            description: description || null,
            file_url: file_url || null,
            body_text: body_text.trim() ? body_text : null
          };
          let upRes = await db.from('contents').update(updatePayload).eq('id', id);
          if (upRes.error && /chapter/i.test(upRes.error.message || '')) {
            const fallbackPayload = Object.assign({}, updatePayload);
            delete fallbackPayload.chapter;
            upRes = await db.from('contents').update(fallbackPayload).eq('id', id);
          }
          if (upRes.error) throw upRes.error;

          const idx = allContents.findIndex(function (c) { return String(c.id) === String(id); });
          if (idx !== -1) {
            allContents[idx] = Object.assign({}, allContents[idx], {
              title: title,
              subject: subject,
              chapter: chapter || null,
              type: type,
              access_level: access_level,
              description: description || ('مورد ' + type + ' في مادة ' + subject + (chapter ? ' — ' + chapter : '')),
              file_url: file_url || null,
              body_text: body_text.trim() ? body_text : null
            });
          }

          const bodyKey = BODY_CACHE_PREFIX + String(id);
          if (body_text.trim()) safeStorageSet(bodyKey, body_text);
          else localStorage.removeItem(bodyKey);

          safeStorageSet(CACHE_KEY, JSON.stringify({ ts: Date.now(), items: allContents }));
          closeEditModal();
          renderSubjectsGrid();
          renderAdminContents();
          loadRoomResources();
          showToast('تم حفظ التعديلات بنجاح ✅');
        } catch (err) {
          showToast('تعذّر حفظ التعديل: ' + (err && err.message ? err.message : 'تحقق من الصلاحيات'));
        } finally {
          btn.disabled = false;
          btn.textContent = '💾 حفظ التعديلات';
        }
      }

      async function deleteContentFromEl(btnEl) {
        await deleteContent(btnEl && btnEl.dataset ? btnEl.dataset.id : '');
      }

      async function deleteContent(id) {
        if (!id || !db) return;
        const targetItem = allContents.find(function (c) { return String(c.id) === String(id); });
        const delRes = await db.from('contents').delete().eq('id', id);
        if (delRes.error) return showToast('تعذّر الحذف من قاعدة البيانات: ' + delRes.error.message);

        allContents = allContents.filter(function (c) { return String(c.id) !== String(id); });
        localStorage.removeItem(BODY_CACHE_PREFIX + String(id));
        safeStorageSet(CACHE_KEY, JSON.stringify({ ts: Date.now(), items: allContents }));

        renderSubjectsGrid();
        renderAdminContents();
        loadRoomResources();

        if (targetItem && targetItem.file_url && targetItem.file_url.includes('/bac-files/')) {
          const parts = targetItem.file_url.split('/bac-files/');
          const filePath = parts[1] ? parts[1].split('?')[0] : '';
          if (filePath) await db.storage.from('bac-files').remove([decodeURIComponent(filePath)]);
        }
        showToast('تم حذف المحتوى نهائياً ✅');
      }

      function setAdmSubjectFilter(subName) {
        admSelectedSubject = subName || 'الكل';
        renderAdminContents();
      }

      function onAdmContentFilterChange() {
        const sInp = document.getElementById('admContentSearch');
        const tSel = document.getElementById('admFilterType');
        const aSel = document.getElementById('admFilterAccess');
        admSearchQuery = sInp ? sInp.value : '';
        admTypeFilter = tSel ? tSel.value : 'all';
        admAccessFilter = aSel ? aSel.value : 'all';
        renderAdminContents();
      }

      function resetAdmContentFilters() {
        admSelectedSubject = 'الكل';
        admSearchQuery = '';
        admTypeFilter = 'all';
        admAccessFilter = 'all';
        const sInp = document.getElementById('admContentSearch');
        const tSel = document.getElementById('admFilterType');
        const aSel = document.getElementById('admFilterAccess');
        if (sInp) sInp.value = '';
        if (tSel) tSel.value = 'all';
        if (aSel) aSel.value = 'all';
        renderAdminContents();
      }

      function toggleAdmSubjectGroupFromEl(el) {
        const key = decodeDataVal(el && el.dataset ? el.dataset.subkey : '');
        if (!key) return;
        if (admCollapsedSubjects.has(key)) admCollapsedSubjects.delete(key);
        else admCollapsedSubjects.add(key);
        renderAdminContents();
      }

      function renderAdminSubjectPills() {
        const pillsBox = document.getElementById('admSubjectPills');
        if (!pillsBox) return;
        const allCount = allContents.length;
        let html = '<button type="button" class="adm-sub-pill ' + (admSelectedSubject === 'الكل' ? 'active' : '') + '" ' +
          'data-sub="الكل" onclick="setAdmSubjectFilter(decodeDataVal(this.dataset.sub))">الكل (' + allCount + ')</button>';

        SUBJECTS.forEach(function (s) {
          const cnt = allContents.filter(function (c) { return isSameSubject(c.subject, s.name); }).length;
          const active = isSameSubject(admSelectedSubject, s.name) ? 'active' : '';
          html += '<button type="button" class="adm-sub-pill ' + active + '" ' +
            'data-sub="' + encodeDataVal(s.name) + '" onclick="setAdmSubjectFilter(decodeDataVal(this.dataset.sub))">' +
            s.icon + ' ' + s.name + ' (' + cnt + ')</button>';
        });

        const otherSubs = allContents.filter(function (c) {
          return !SUBJECTS.some(function (s) { return isSameSubject(c.subject, s.name); });
        });
        if (otherSubs.length) {
          const active = admSelectedSubject === '__OTHER_SUB__' ? 'active' : '';
          html += '<button type="button" class="adm-sub-pill ' + active + '" ' +
            'data-sub="__OTHER_SUB__" onclick="setAdmSubjectFilter(decodeDataVal(this.dataset.sub))">' +
            'مواد أخرى (' + otherSubs.length + ')</button>';
        }

        pillsBox.innerHTML = html;
      }

      function renderAdminSingleCard(c) {
        const isVip = c.access_level === 'vip';
        const typeLabel = c.type || c.format || 'درس';
        return '<div class="adm-content-card">' +
          '<div class="adm-content-top">' +
            '<div class="adm-content-title">' + (c.title || 'بدون عنوان') + '</div>' +
            '<div class="adm-content-meta">' +
              '<span class="adm-mini-badge">' + typeLabel + '</span>' +
              '<span class="adm-mini-badge ' + (isVip ? 'vip' : 'free') + '">' + (isVip ? 'VIP 👑' : 'مجاني') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="adm-content-actions">' +
            '<button class="btn btn-primary" style="padding:4px 10px;min-height:32px;font-size:12px;" data-id="' + escapeAttr(c.id) + '" onclick="openEditModalFromEl(this)">✏️ تعديل</button>' +
            '<button class="btn ' + (isVip ? 'btn-outline' : 'btn-orange') + '" style="padding:4px 10px;min-height:32px;font-size:12px;" data-id="' + escapeAttr(c.id) + '" onclick="toggleContentAccessFromEl(this)">' + (isVip ? '🔓 جعله مجانياً' : '👑 جعله VIP') + '</button>' +
            '<button class="btn btn-danger" style="padding:4px 10px;min-height:32px;font-size:12px;" data-id="' + escapeAttr(c.id) + '" onclick="deleteContentFromEl(this)">حذف</button>' +
          '</div>' +
        '</div>';
      }

      function renderAdminContents() {
        renderAdminSubjectPills();
        const box = document.getElementById('adminContentsList');
        if (!box) return;

        const qNorm = normalizeKey(admSearchQuery).toLowerCase();
        const filtered = allContents.filter(function (c) {
          if (admSelectedSubject !== 'الكل') {
            if (admSelectedSubject === '__OTHER_SUB__') {
              if (SUBJECTS.some(function (s) { return isSameSubject(c.subject, s.name); })) return false;
            } else if (!isSameSubject(c.subject, admSelectedSubject)) {
              return false;
            }
          }
          if (admAccessFilter !== 'all' && (c.access_level || 'free') !== admAccessFilter) {
            return false;
          }
          if (admTypeFilter !== 'all' && !isSameSubtype(c.type || c.format, admTypeFilter)) {
            return false;
          }
          if (qNorm) {
            const hay = normalizeKey(
              (c.title || '') + ' ' + (c.subject || '') + ' ' + (c.chapter || '') + ' ' + (c.type || c.format || '') + ' ' + (c.description || '')
            ).toLowerCase();
            if (!hay.includes(qNorm)) return false;
          }
          return true;
        });

        if (!filtered.length) {
          box.innerHTML = '<p style="color:var(--muted);font-size:13px;padding:10px 4px;">لا توجد عناصر منشورة مطابقة للفلتر الحالي.</p>';
          return;
        }

        const groups = [];
        SUBJECTS.forEach(function (s) {
          const items = filtered.filter(function (c) { return isSameSubject(c.subject, s.name); });
          if (items.length) {
            groups.push({ key: normalizeKey(s.name), label: s.icon + ' ' + s.name, subjectName: s.name, items: items });
          }
        });
        const extraItems = filtered.filter(function (c) {
          return !SUBJECTS.some(function (s) { return isSameSubject(c.subject, s.name); });
        });
        if (extraItems.length) {
          groups.push({ key: 'other_subjects', label: '📚 مواد أخرى', subjectName: '', items: extraItems });
        }

        box.innerHTML = groups.map(function (grp) {
          const isCollapsed = admCollapsedSubjects.has(grp.key);
          const chaptersMap = new Map();
          const unassigned = [];

          if (grp.subjectName) {
            getSubjectChapters(grp.subjectName).forEach(function (chTitle) {
              chaptersMap.set(normalizeKey(chTitle), { title: chTitle, items: [] });
            });
          }

          grp.items.forEach(function (item) {
            const chRaw = String(item.chapter || '').trim();
            if (!chRaw) {
              unassigned.push(item);
            } else {
              const chKey = normalizeKey(chRaw);
              if (!chaptersMap.has(chKey)) {
                chaptersMap.set(chKey, { title: chRaw, items: [] });
              }
              chaptersMap.get(chKey).items.push(item);
            }
          });

          const chapterBlocks = [];
          chaptersMap.forEach(function (chObj) {
            if (!chObj.items.length) return;
            chapterBlocks.push(
              '<div class="adm-chapter-group">' +
                '<div class="adm-chapter-header">' +
                  '<span>📌 ' + chObj.title + '</span>' +
                  '<span style="font-size:11.5px;color:var(--muted);">' + chObj.items.length + ' عنصر</span>' +
                '</div>' +
                chObj.items.map(renderAdminSingleCard).join('') +
              '</div>'
            );
          });

          if (unassigned.length) {
            chapterBlocks.push(
              '<div class="adm-chapter-group" style="border-style:dashed;">' +
                '<div class="adm-chapter-header" style="color:var(--muted);">' +
                  '<span>🗂️ بدون محور محدد</span>' +
                  '<span style="font-size:11.5px;">' + unassigned.length + ' عنصر</span>' +
                '</div>' +
                unassigned.map(renderAdminSingleCard).join('') +
              '</div>'
            );
          }

          return '<div class="adm-subject-group">' +
            '<div class="adm-subject-header" data-subkey="' + encodeDataVal(grp.key) + '" onclick="toggleAdmSubjectGroupFromEl(this)">' +
              '<div class="adm-subject-title">' +
                '<span>' + grp.label + '</span>' +
                '<span class="adm-count-pill">' + grp.items.length + '</span>' +
              '</div>' +
              '<span style="font-size:12px;font-weight:800;color:var(--blue-dark);">' + (isCollapsed ? '▼ إظهار' : '▲ إخفاء') + '</span>' +
            '</div>' +
            '<div class="adm-subject-body ' + (isCollapsed ? 'hidden' : '') + '">' + chapterBlocks.join('') + '</div>' +
          '</div>';
        }).join('');
      }

      function onStudentSearch() {
        clearTimeout(studentSearchTimer);
        studentSearchTimer = setTimeout(function () { loadAdminData(0); }, 300);
      }

      function changeStudentsPage(delta) {
        loadAdminData(Math.max(0, studentsPage + delta));
      }

      function renderLatestGeneratedCodeBanner() {
        const box = document.getElementById('latestGeneratedCodeBox');
        const codeEl = document.getElementById('latestCodeText');
        const daysEl = document.getElementById('latestCodeDays');
        const qrBox = document.getElementById('latestQrContainer');
        if (!box || !codeEl || !daysEl) return;
        if (!lastGeneratedCodeRecord || !lastGeneratedCodeRecord.code) {
          box.classList.add('hidden');
          if (qrBox) qrBox.innerHTML = '';
          return;
        }
        const d = Number(lastGeneratedCodeRecord.duration_days || 30);
        const dayLabel = d === 1 ? 'يوم واحد' : (d === 2 ? 'يومان' : (d + ' يوماً'));
        codeEl.textContent = lastGeneratedCodeRecord.code;
        daysEl.textContent = dayLabel;
        box.classList.remove('hidden');
        renderQrIntoContainer(qrBox, buildVipQrPayload(lastGeneratedCodeRecord.code), 118);
      }

      async function copyLatestVipCode() {
        const el = document.getElementById('latestCodeText');
        await copyVipCode(el ? el.textContent : '');
      }

      async function copyVipCodeFromEl(btnEl) {
        await copyVipCode(decodeDataVal(btnEl && btnEl.dataset ? btnEl.dataset.code : ''));
      }

      async function copyVipCode(codeStr) {
        const clean = String(codeStr || '').trim();
        if (!clean) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(clean);
            showToast('تم نسخ الكود: ' + clean + ' 📋');
            return;
          }
        } catch (e) {}
        const temp = document.createElement('textarea');
        temp.value = clean;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand('copy');
          showToast('تم نسخ الكود: ' + clean + ' 📋');
        } catch (e) {
          showToast('الكود: ' + clean);
        } finally {
          document.body.removeChild(temp);
        }
      }

      async function loadAdminData(page) {
        if (!db) return;
        studentsPage = Math.max(0, page || 0);
        const codesRes = await db.from('vip_codes').select('code, duration_days, is_used, used_by_email').order('created_at', { ascending: false }).limit(30);
        let listCodes = Array.isArray(codesRes.data) ? codesRes.data.slice() : [];

        if (lastGeneratedCodeRecord && lastGeneratedCodeRecord.code) {
          const alreadyPresent = listCodes.some(function (c) {
            return String(c.code).toUpperCase() === String(lastGeneratedCodeRecord.code).toUpperCase();
          });
          if (!alreadyPresent) {
            listCodes = [{
              code: lastGeneratedCodeRecord.code,
              duration_days: lastGeneratedCodeRecord.duration_days,
              is_used: false,
              used_by_email: null
            }].concat(listCodes);
          }
        }

        const codesBox = document.getElementById('vipCodesList');
        if (codesBox) {
          codesBox.innerHTML = listCodes.map(function (c) {
            return '<div class="todo-item">' +
              '<span style="font-family:monospace;font-weight:900;">' + c.code + ' (' + c.duration_days + 'ي)</span>' +
              '<div class="code-row-actions">' +
                '<span style="font-size:12px;color:' + (c.is_used ? 'var(--danger)' : 'var(--success)') + ';">' +
                  (c.is_used ? ('مستعمل (' + (c.used_by_email || '') + ')') : 'جاهز للإرسال ✅') +
                '</span>' +
                (!c.is_used
                  ? '<button type="button" class="btn btn-outline" style="padding:3px 8px;min-height:30px;font-size:11px;" ' +
                      'data-code="' + encodeDataVal(c.code) + '" data-days="' + encodeDataVal(c.duration_days) + '" onclick="openCodeQrModalFromEl(this)">QR</button>'
                  : '') +
                '<button type="button" class="btn btn-outline" style="padding:3px 8px;min-height:30px;font-size:11px;" data-code="' + encodeDataVal(c.code) + '" onclick="copyVipCodeFromEl(this)">📋 نسخ</button>' +
              '</div>' +
            '</div>';
          }).join('');
        }

        renderLatestGeneratedCodeBanner();

        const searchInp = document.getElementById('studentSearchInput');
        const q = searchInp ? searchInp.value.trim() : '';
        const from = studentsPage * STUDENTS_PAGE_SIZE;
        const to = from + STUDENTS_PAGE_SIZE - 1;

        let query = db.from('profiles').select('id, full_name, email, points, is_vip, vip_expires_at').order('created_at', { ascending: false }).range(from, to);
        if (q) query = query.or('full_name.ilike.%' + q + '%,email.ilike.%' + q + '%');

        const profRes = await query;
        const list = profRes.data || [];
        const stBox = document.getElementById('studentsList');
        if (stBox) {
          stBox.innerHTML = list.length
            ? list.map(function (p) {
                return '<div class="todo-item">' +
                  '<span>' + (p.full_name || p.email) + ' (' + (p.points || 0) + ' XP) ' + (p.is_vip ? '👑' : '') + '</span>' +
                  '<button class="btn ' + (p.is_vip ? 'btn-danger' : 'btn-orange') + '" style="padding:4px 9px;min-height:30px;font-size:11px;flex-shrink:0;" ' +
                    'data-uid="' + escapeAttr(p.id) + '" data-vip="' + (p.is_vip ? '0' : '1') + '" onclick="toggleStudentVipFromEl(this)">' +
                    (p.is_vip ? 'إلغاء VIP' : 'تفعيل VIP') +
                  '</button>' +
                '</div>';
              }).join('')
            : '<p style="color:var(--muted);font-size:13px;">لا توجد نتائج مطابقة.</p>';
        }

        const pageLbl = document.getElementById('studentsPageLabel');
        const prevBtn = document.getElementById('prevStudentsBtn');
        const nextBtn = document.getElementById('nextStudentsBtn');
        if (pageLbl) pageLbl.textContent = 'صفحة ' + (studentsPage + 1);
        if (prevBtn) prevBtn.disabled = studentsPage === 0;
        if (nextBtn) nextBtn.disabled = list.length < STUDENTS_PAGE_SIZE;
      }

      function syncCustomDaysInput() {
        const sel = document.getElementById('codeDuration');
        const wrap = document.getElementById('customDaysWrap');
        const inp = document.getElementById('customDaysInput');
        if (!sel || !wrap || !inp) return;
        const isCustom = sel.value === 'custom';
        wrap.classList.toggle('hidden', !isCustom);
        if (isCustom && !inp.value) inp.focus();
      }

      async function generateVipCode() {
        if (!db) return showToast('تعذّر الاتصال بقاعدة البيانات');
        const selVal = document.getElementById('codeDuration').value;
        let days = 30;
        if (selVal === 'custom') {
          const rawCustom = document.getElementById('customDaysInput').value.trim();
          days = Math.floor(Number(rawCustom));
          if (!rawCustom || isNaN(days) || days < 1 || days > 3650) {
            return showToast('أدخل عدد أيام صحيحاً (من 1 إلى 3650 يوماً)');
          }
        } else {
          days = Number(selVal);
        }

        const btn = document.getElementById('generateCodeBtn');
        if (btn) { btn.disabled = true; btn.textContent = '⏳...'; }

        try {
          const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
          const code = 'BAC-' + rand + '-VIP';
          const ins = await db.from('vip_codes').insert({ code: code, duration_days: days });
          if (ins.error) return showToast('تعذّر حفظ الكود: ' + ins.error.message);

          lastGeneratedCodeRecord = { code: code, duration_days: days, ts: Date.now() };
          safeStorageSet(LAST_VIP_CODE_KEY, JSON.stringify(lastGeneratedCodeRecord));
          renderLatestGeneratedCodeBanner();
          if (selVal === 'custom') document.getElementById('customDaysInput').value = '';
          showToast('تم توليد الكود و QR Code (' + days + ' يوماً): ' + code);
          await loadAdminData(studentsPage);
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = 'توليد كود'; }
        }
      }

      async function toggleStudentVipFromEl(btnEl) {
        const uid = btnEl && btnEl.dataset ? btnEl.dataset.uid : '';
        const newState = btnEl && btnEl.dataset ? btnEl.dataset.vip === '1' : false;
        await toggleStudentVip(uid, newState);
      }

      async function toggleStudentVip(userId, newState) {
        if (!db || !userId) return;
        const up = await db.from('profiles').update({ is_vip: Boolean(newState), vip_expires_at: null }).eq('id', userId);
        if (up.error) return showToast('تعذّر تحديث اشتراك التلميذ: ' + up.error.message);

        if (currentUser && String(currentUser.id) === String(userId)) {
          userProfile.is_vip = Boolean(newState);
          userProfile.vip_expires_at = null;
          updateUserUI();
          renderSubjectsGrid();
          loadRoomResources();
        }
        showToast(newState ? 'تم تفعيل اشتراك VIP للتلميذ ✅' : 'تم إلغاء اشتراك VIP للتلميذ');
        await loadAdminData(studentsPage);
      }

      window.switchTab = switchTab;
      window.toggleStudentPreview = toggleStudentPreview;
      window.resumeLastReviewed = resumeLastReviewed;
      window.toggleChallengeAnswer = toggleChallengeAnswer;
      window.claimDailyChallenge = claimDailyChallenge;
      window.boostMood = boostMood;
      window.handleSignUp = handleSignUp;
      window.handleLogin = handleLogin;
      window.handleLogout = handleLogout;
      window.redeemVipCode = redeemVipCode;
      window.openQrScannerModal = openQrScannerModal;
      window.closeQrModal = closeQrModal;
      window.openCodeQrModalFromEl = openCodeQrModalFromEl;
      window.downloadQrFromContainer = downloadQrFromContainer;
      window.downloadLatestQrImage = downloadLatestQrImage;
      window.syncAdminChapterOptions = syncAdminChapterOptions;
      window.addChapter = addChapter;
      window.startEditChapterFromEl = startEditChapterFromEl;
      window.cancelEditChapter = cancelEditChapter;
      window.saveEditedChapterFromEl = saveEditedChapterFromEl;
      window.deleteChapterFromEl = deleteChapterFromEl;
      window.renderAdminChapters = renderAdminChapters;
      window.selectSubjectFromEl = selectSubjectFromEl;
      window.closeSubjectCard = closeSubjectCard;
      window.selectChapterFromEl = selectChapterFromEl;
      window.backToChaptersInside = backToChaptersInside;
      window.showAllSubjectInside = showAllSubjectInside;
      window.selectSubtypeFromEl = selectSubtypeFromEl;
      window.updateInsideSearchQuery = updateInsideSearchQuery;
      window.clearInsideSearch = clearInsideSearch;
      window.setInsideStateFilter = setInsideStateFilter;
      window.openContentFromEl = openContentFromEl;
      window.toggleCompleteFromEl = toggleCompleteFromEl;
      window.completeFromViewer = completeFromViewer;
      window.markQuizPassed = markQuizPassed;
      window.toggleFavoriteFromEl = toggleFavoriteFromEl;
      window.openContent = openContent;
      window.closeModal = closeModal;
      window.setTimerMinutes = setTimerMinutes;
      window.startTimer = startTimer;
      window.pauseTimer = pauseTimer;
      window.resetTimer = resetTimer;
      window.addTodo = addTodo;
      window.addPresetTodo = addPresetTodo;
      window.toggleTodo = toggleTodo;
      window.deleteTodo = deleteTodo;
      window.saveNotes = saveNotes;
      window.insertRoomTemplate = insertRoomTemplate;
      window.setRoomFilter = setRoomFilter;
      window.loadRoomResources = loadRoomResources;
      window.calculateBac = calculateBac;
      window.publishContent = publishContent;
      window.toggleContentAccessFromEl = toggleContentAccessFromEl;
      window.openEditModalFromEl = openEditModalFromEl;
      window.syncEditChapterOptions = syncEditChapterOptions;
      window.closeEditModal = closeEditModal;
      window.saveEditedContent = saveEditedContent;
      window.deleteContentFromEl = deleteContentFromEl;
      window.setAdmSubjectFilter = setAdmSubjectFilter;
      window.onAdmContentFilterChange = onAdmContentFilterChange;
      window.resetAdmContentFilters = resetAdmContentFilters;
      window.toggleAdmSubjectGroupFromEl = toggleAdmSubjectGroupFromEl;
      window.refreshFromCloud = refreshFromCloud;
      window.onStudentSearch = onStudentSearch;
      window.changeStudentsPage = changeStudentsPage;
      window.loadAdminData = loadAdminData;
      window.syncCustomDaysInput = syncCustomDaysInput;
      window.generateVipCode = generateVipCode;
      window.copyLatestVipCode = copyLatestVipCode;
      window.copyVipCodeFromEl = copyVipCodeFromEl;
      window.toggleStudentVipFromEl = toggleStudentVipFromEl;

      window.addEventListener('DOMContentLoaded', async function () {
        try { initHomeWidgets(); } catch (e) {}
        try { populateSubjectSelectors(); } catch (e) {}
        updateUserUI();
        renderSubjectsGrid();
        renderAdminContents();
        try { syncCustomDaysInput(); } catch (e) {}
        try { renderLatestGeneratedCodeBanner(); } catch (e) {}
        try { syncAdminChapterOptions(); } catch (e) {}
        try { renderAdminChapters(); } catch (e) {}
        try { renderLastReviewedCard(); } catch (e) {}
        try { renderCalculator(); } catch (e) {}
        try { renderTodos(); } catch (e) {}
        const notesEl = document.getElementById('quickNotes');
        if (notesEl) notesEl.value = localStorage.getItem('bac_notes') || '';

        window.addEventListener('beforeunload', function () {
          if (hasPendingSync) flushProfileSync();
        });
        document.addEventListener('visibilitychange', function () {
          if (document.hidden && hasPendingSync) flushProfileSync();
        });

        try { await checkUserSession(); } catch (e) { updateUserUI(); }
        try { await fetchChapters(false); } catch (e) {}
        try { await fetchContents(false); } catch (e) {}
        renderSubjectsGrid();
        renderAdminContents();
        try { loadRoomResources(); } catch (e) {}
        try { applyVipFromUrlQuery(); } catch (e) {}
      });
    })();
  
