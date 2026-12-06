import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://qerhvojlxiebfncbekdw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_CK_zK9ImgKDbAT-Kk6J_-A_ARkk8zYd';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function getHtmlPayload(item) {
  const candidate = item?.body_text ?? item?.html_content ?? item?.content ?? item?.body ?? '';
  if (typeof candidate !== 'string') return '';
  const trimmed = candidate.trim();
  if (!trimmed) return '';
  if (
    item?.type === 'html' ||
    item?.content_type === 'html' ||
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<html') ||
    /<[a-z][\s\S]*>/i.test(trimmed)
  ) {
    return trimmed;
  }
  return '';
}

function openHtmlPreviewModal(title, htmlCode) {
  let htmlModal = document.getElementById('htmlLessonModal');
  if (!htmlModal) {
    htmlModal = document.createElement('div');
    htmlModal.id = 'htmlLessonModal';
    htmlModal.style.cssText =
      'position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:10000;display:flex;align-items:center;justify-content:center;padding:12px;';
    htmlModal.innerHTML = `
      <div style="background:#fff;width:100%;max-width:920px;height:88vh;border-radius:14px;display:flex;flex-direction:column;overflow:hidden;direction:rtl;box-shadow:0 24px 48px rgba(0,0,0,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #e2e8f0;background:#f8fafc;">
          <h3 id="htmlLessonTitle" style="margin:0;font-size:16px;font-weight:800;color:#0f172a;"></h3>
          <button id="closeHtmlLessonModal" type="button" style="border:none;background:#fee2e2;color:#b91c1c;padding:6px 12px;border-radius:8px;font-weight:700;cursor:pointer;">إغلاق ✕</button>
        </div>
        <iframe id="htmlLessonFrame" style="flex:1;width:100%;border:none;background:#fff;" sandbox="allow-scripts allow-same-origin allow-popups allow-forms"></iframe>
      </div>
    `;
    document.body.appendChild(htmlModal);
    document.getElementById('closeHtmlLessonModal').onclick = () => {
      document.getElementById('htmlLessonFrame').srcdoc = '';
      htmlModal.style.display = 'none';
    };
    htmlModal.onclick = (e) => {
      if (e.target === htmlModal) {
        document.getElementById('htmlLessonFrame').srcdoc = '';
        htmlModal.style.display = 'none';
      }
    };
  }

  document.getElementById('htmlLessonTitle').textContent = title || 'درس تفاعلي';
  const frame = document.getElementById('htmlLessonFrame');
  frame.srcdoc = htmlCode;
  htmlModal.style.display = 'flex';
}

async function openSubjectContents(subjectName, subjectId) {
  let modal = document.getElementById('subjectContentsModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'subjectContentsModal';
    modal.style.cssText =
      'position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';
    modal.innerHTML = `
      <div style="background:#fff;width:100%;max-width:540px;max-height:85vh;overflow-y:auto;border-radius:14px;padding:18px;direction:rtl;text-align:right;box-shadow:0 20px 40px rgba(0,0,0,0.25);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:14px;">
          <h3 id="modalSubjectTitle" style="margin:0;font-size:18px;font-weight:800;color:#0f172a;"></h3>
          <button id="closeSubjectModal" type="button" style="border:none;background:#fee2e2;color:#b91c1c;padding:6px 12px;border-radius:8px;font-weight:700;cursor:pointer;">إغلاق ✕</button>
        </div>
        <div id="modalSubjectBody" style="font-size:14px;color:#334155;">جاري التحميل...</div>
      </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('closeSubjectModal').onclick = () => {
      modal.style.display = 'none';
    };
    modal.onclick = (e) => {
      if (e.target === modal) modal.style.display = 'none';
    };
  }

  const titleEl = document.getElementById('modalSubjectTitle');
  const bodyEl = document.getElementById('modalSubjectBody');
  titleEl.textContent = `محتوى مادة: ${subjectName}`;
  bodyEl.innerHTML = '<p>جاري جلب الدروس والملفات...</p>';
  modal.style.display = 'flex';

  let query = supabase.from('contents').select('*').order('id', { ascending: false });
  if (subjectName) {
    query = query.eq('subject', subjectName);
  }

  let { data, error } = await query;

  if ((!data || data.length === 0) && subjectId) {
    const fallback = await supabase
      .from('contents')
      .select('*')
      .eq('subject_id', subjectId)
      .order('id', { ascending: false });
    data = fallback.data;
    error = fallback.error;
  }

  if (error) {
    bodyEl.innerHTML = `<p style="color:#dc2626;">تعذر تحميل المحتوى: ${error.message}</p>`;
    return;
  }

  if (!data || data.length === 0) {
    bodyEl.innerHTML = '<p style="color:#64748b;">لا يوجد محتوى منشور لهذه المادة بعد.</p>';
    return;
  }

  bodyEl.innerHTML = '';
  data.forEach((item) => {
    const card = document.createElement('div');
    card.style.cssText =
      'border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin-bottom:10px;background:#f8fafc;';

    const title = document.createElement('div');
    title.style.cssText = 'font-weight:700;color:#0f172a;margin-bottom:6px;';
    title.textContent = item.title || 'درس / ملف';
    card.appendChild(title);

    if (item.description) {
      const desc = document.createElement('p');
      desc.style.cssText = 'margin:0 0 8px;color:#475569;';
      desc.textContent = item.description;
      card.appendChild(desc);
    }

    const htmlPayload = getHtmlPayload(item);
    if (htmlPayload) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'فتح الملخص التفاعلي 👁️';
      btn.style.cssText =
        'border:none;background:#1d4ed8;color:#fff;padding:7px 14px;border-radius:8px;font-weight:700;cursor:pointer;margin-left:8px;';
      btn.onclick = () => openHtmlPreviewModal(item.title || 'ملخص تفاعلي', htmlPayload);
      card.appendChild(btn);
    }

    if (item.file_url) {
      const fileLink = document.createElement('a');
      fileLink.href = item.file_url;
      fileLink.target = '_blank';
      fileLink.rel = 'noopener noreferrer';
      fileLink.textContent = 'فتح الملف 📎';
      fileLink.style.cssText = 'display:inline-block;margin-left:10px;color:#2563eb;font-weight:700;';
      card.appendChild(fileLink);
    }

    if (item.external_url) {
      const extLink = document.createElement('a');
      extLink.href = item.external_url;
      extLink.target = '_blank';
      extLink.rel = 'noopener noreferrer';
      extLink.textContent = 'فتح الرابط 🔗';
      extLink.style.cssText = 'display:inline-block;color:#059669;font-weight:700;';
      card.appendChild(extLink);
    }

    bodyEl.appendChild(card);
  });
}

async function loadSubjects() {
  const container =
    document.getElementById('subjectsGrid') ||
    document.querySelector('main .grid') ||
    document.querySelector('main');
  if (!container) return;

  const { data, error } = await supabase.from('subjects').select('*');
  if (error) {
    console.error('Supabase error:', error.message);
    container.innerHTML = `<p class="text-rose-600 text-sm">تعذّر تحميل المواد: ${error.message}</p>`;
    return;
  }

  if (data && data.length > 0) {
    container.innerHTML = '';
    data.forEach((item) => {
      const subjectName = item.name || item.title || 'مادة';
      const card = document.createElement('div');
      card.className = 'bg-white p-4 rounded-lg shadow border border-slate-200 cursor-pointer';
      card.style.cursor = 'pointer';
      card.innerHTML = `<h3 class="font-bold text-lg text-slate-800">${subjectName}</h3>`;
      card.addEventListener('click', () => openSubjectContents(subjectName, item.id));
      container.appendChild(card);
    });
  } else {
    container.innerHTML =
      '<p class="text-slate-500 text-sm">لا توجد مواد مضافة حالياً في قاعدة البيانات.</p>';
  }
}

loadSubjects();
