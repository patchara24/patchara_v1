/**
 * Teacher KMS Core Engine (Multi-Page + Google Sheet DB + User/Admin Role Separation + Google Sites Ready)
 */

const KMS_CONFIG = {
  // วาง URL ของ Google Apps Script Web App ที่ Deploy แล้วตรงนี้ (หากเว้นว่างจะใช้ข้อมูลจำลอง + LocalStorage อัตโนมัติ)
  GOOGLE_SHEET_API_URL: localStorage.getItem('https://script.google.com/macros/s/AKfycbzSJQ5akDZ__r-cM0HKeU2GEoFg9n_rhlPQjHNN3VkVb2gPoItjsCVNuq3ci-_DGWOi/exec') || '',
  STORAGE_KEY: 'ns_teacher_kms_patchara_v3',
  ADMIN_SESSION_KEY: 'ns_teacher_kms_admin_pin'
};

const MENU_PAGES = [
  { id: 'home', file: 'index.html', label: 'หน้าแรก', icon: 'home' },
  { id: 'pa_summary', file: 'dashboard.html', label: 'Dashboard ภาพรวม', icon: 'layout-dashboard' },
  { id: 'duties', file: 'duties-12.html', label: 'หน้าย่อย 12 ด้าน', icon: 'layers' },
  { id: 'timetable', file: 'timetable.html', label: 'ตารางการสอน', icon: 'calendar-days' },
  { id: 'profile', file: 'profile.html', label: 'ข้อมูลครูผู้สอน', icon: 'user-square-2' }
];

const TWELVE_TOPICS = [
  { id: 'curriculum', num: '01', file: 'topic-01-curriculum.html', icon: '📘', title: '1. รายงานการใช้หลักสูตร', short: '1. รายงานการใช้หลักสูตร', desc: 'สรุปและประเมินผลการใช้หลักสูตรสถานศึกษา รายวิชาพื้นฐานและเพิ่มเติม กลุ่มสาระฯ สังคมศึกษา', color: 'bg-blue-50 text-blue-900 border-blue-200', folder: 'documents/01_curriculum/' },
  { id: 'lesson_plan', num: '02', file: 'topic-02-lesson-plan.html', icon: '📚', title: '2. แผนการจัดการเรียนรู้', short: '2. แผนการจัดการเรียนรู้', desc: 'แผนการจัดการเรียนรู้เชิงรุก (Active Learning) และบันทึกหลังสอน รายวิชา ส22107 และ ส23105', color: 'bg-purple-50 text-purple-900 border-purple-200', folder: 'documents/02_lesson_plan/' },
  { id: 'media', num: '03', file: 'topic-03-media.html', icon: '🎓', title: '3. สื่อการเรียนรู้', short: '3. สื่อการเรียนรู้', desc: 'คลังสื่อการสอนดิจิทัล ใบงาน Interactive สไลด์ประกอบการสอน และแหล่งเรียนรู้', color: 'bg-sky-50 text-sky-900 border-sky-200', folder: 'documents/03_media/' },
  { id: 'supervision', num: '04', file: 'topic-04-supervision.html', icon: '👩‍🏫', title: '4. นิเทศการสอน', short: '4. นิเทศการสอน', desc: 'บันทึกการนิเทศการสอนภายในชั้นเรียน การสังเกตการสอน และข้อเสนอแนะเพื่อพัฒนาการเรียนรู้', color: 'bg-indigo-50 text-indigo-900 border-indigo-200', folder: 'documents/04_supervision/' },
  { id: 'research', num: '05', file: 'topic-05-research.html', icon: '🔬', title: '5. วิจัยในชั้นเรียน', short: '5. วิจัยในชั้นเรียน', desc: 'งานวิจัยเพื่อพัฒนาผู้เรียนและแก้ปัญหาการเรียนรู้ในรายวิชาสังคมศึกษา ศาสนา และวัฒนธรรม', color: 'bg-cyan-50 text-cyan-900 border-cyan-200', folder: 'documents/05_research/' },
  { id: 'competency', num: '06', file: 'topic-06-competency.html', icon: '🌱', title: '6. กิจกรรมเสริมสร้างสมรรถนะ', short: '6. กิจกรรมเสริมสร้างสมรรถนะ', desc: 'กิจกรรมพัฒนาสมรรถนะสำคัญของผู้เรียน 5 ด้าน และกิจกรรมชุมนุม ภาคเรียนที่ 2/2569', color: 'bg-lime-50 text-lime-900 border-lime-200', folder: 'documents/06_competency/' },
  { id: 'characteristics', num: '07', file: 'topic-07-characteristics.html', icon: '⭐', title: '7. คุณลักษณะอันพึงประสงค์', short: '7. คุณลักษณะอันพึงประสงค์', desc: 'การปลูกฝังและประเมินคุณลักษณะอันพึงประสงค์ 8 ประการ และกิจกรรมลูกเสือ-เนตรนารี ม.2', color: 'bg-yellow-50 text-yellow-900 border-yellow-200', folder: 'documents/07_characteristics/' },
  { id: 'achievement', num: '08', file: 'topic-08-achievement.html', icon: '🏆', title: '8. ผลงานนักเรียน', short: '8. ผลงานนักเรียน', desc: 'ชิ้นงาน โครงงาน ผลงานการเรียนรู้ และเกียรติบัตรรางวัลจากการแข่งขันทักษะทางวิชาการ', color: 'bg-amber-50 text-amber-900 border-amber-200', folder: 'documents/08_achievement/' },
  { id: 'student_care', num: '09', file: 'topic-09-student-care.html', icon: '🤝', title: '9. ดูแลช่วยเหลือนักเรียน', short: '9. ดูแลช่วยเหลือนักเรียน', desc: 'ระบบดูแลช่วยเหลือนักเรียน การคัดกรอง SDQ การเยี่ยมบ้าน กิจกรรมโฮมรูม และการให้คำปรึกษา', color: 'bg-emerald-50 text-emerald-900 border-emerald-200', folder: 'documents/09_student_care/' },
  { id: 'plc', num: '10', file: 'topic-10-plc.html', icon: '🧩', title: '10. PLC (ชุมชนแห่งการเรียนรู้)', short: '10. PLC (ชุมชนแห่งการเรียนรู้)', desc: 'บันทึกการประชุมแลกเปลี่ยนเรียนรู้ทางวิชาชีพ กลุ่มสาระฯ สังคมศึกษา ศาสนา และวัฒนธรรม', color: 'bg-fuchsia-50 text-fuchsia-900 border-fuchsia-200', folder: 'documents/10_plc/' },
  { id: 'pa', num: '11', file: 'topic-11-pa.html', icon: '📋', title: '11. PA (ข้อตกลงในการพัฒนางาน)', short: '11. PA (ข้อตกลงพัฒนางาน)', desc: 'แบบข้อตกลงในการพัฒนางาน (PA) งานตามมาตรฐานตำแหน่ง และประเด็นท้าทาย', color: 'bg-violet-50 text-violet-900 border-violet-200', folder: 'documents/11_pa/' },
  { id: 'tsar', num: '12', file: 'topic-12-tsar.html', icon: '📊', title: '12. T-SAR (รายงานประเมินตนเอง)', short: '12. T-SAR (ประเมินตนเอง)', desc: 'รายงานการประเมินตนเองของครูผู้สอน (Teacher Self-Assessment Report) ประจำปีการศึกษา 2569', color: 'bg-teal-50 text-teal-900 border-teal-200', folder: 'documents/12_tsar/' }
];

const DEFAULT_RECORDS = [
  { id: 'news-1', category: 'news', title: 'ยินดีต้อนรับเข้าสู่เว็บไซต์ Teacher KMS นางสาวพัชรา ทาเอื้อ', date: '24 พ.ย. 2569', subject: 'โรงเรียนนครสวรรค์', desc: 'แหล่งรวบรวมแผนการจัดการเรียนรู้ สื่อการสอน และร่องรอยหลักฐานการปฏิบัติงานทั้ง 12 ด้าน เชื่อมต่อฐานข้อมูล Google Sheet', link: '' },
  { id: 'news-2', category: 'news', title: 'ประกาศใช้ตารางสอน ภาคเรียนที่ 2 ปีการศึกษา 2569 (17 คาบ/สัปดาห์)', date: '26 ต.ค. 2569', subject: 'กลุ่มสาระฯ สังคมศึกษาฯ', desc: 'รายวิชา ส23105 (ม.3) และ ส22107 (ม.2) พร้อมกิจกรรมโฮมรูม ชุมนุม ลูกเสือ และประชุม PLC', link: 'timetable.html' },
  { id: 'news-3', category: 'news', title: 'การนิเทศการสอนและการแลกเปลี่ยนเรียนรู้ PLC ประจำภาคเรียนที่ 2', date: '15 พ.ย. 2569', subject: 'ฝ่ายวิชาการ โรงเรียนนครสวรรค์', desc: 'ส่งเสริมการจัดการเรียนรู้เชิงรุก (Active Learning) และการใช้สื่อเทคโนโลยีดิจิทัล', link: 'topic-04-supervision.html' },
  { id: 'rec-13', category: 'curriculum', title: 'รายงานผลการใช้หลักสูตรสถานศึกษา รายวิชา ส22107 และ ส23105', date: 'ปีการศึกษา 2569', subject: 'กลุ่มสาระฯ สังคมศึกษา ศาสนา และวัฒนธรรม', desc: 'สรุปผลการวิเคราะห์ความสอดคล้องของตัวชี้วัด เวลาเรียน สื่อการวัดประเมินผล และข้อเสนอแนะ', link: 'documents/01_curriculum/01_รายงานการใช้หลักสูตร_ส22107_ส23105.html' },
  { id: 'rec-1', category: 'lesson_plan', title: 'แผนการจัดการเรียนรู้ รายวิชา ส22107 สังคมศึกษา ชั้น ม.2 (ภาคเรียนที่ 2/2569)', date: 'ภาคเรียนที่ 2/2569', subject: 'ส22107 ม.2/1 - ม.2/12', desc: 'ออกแบบหน่วยการเรียนรู้เน้นผู้เรียนเป็นสำคัญ (Active Learning) พร้อมแบบบันทึกหลังสอนครบทุกคาบ', link: 'documents/02_lesson_plan/02_แผนการจัดการเรียนรู้_ส22107_ม2.html' },
  { id: 'rec-2', category: 'lesson_plan', title: 'แผนการจัดการเรียนรู้ รายวิชา ส23105 สังคมศึกษา ชั้น ม.3 (ภาคเรียนที่ 2/2569)', date: 'ภาคเรียนที่ 2/2569', subject: 'ส23105 ม.3/6 - ม.3/10', desc: 'บูรณาการทักษะการคิดวิเคราะห์เหตุการณ์ปัจจุบันและภูมิศาสตร์เศรษฐกิจ', link: 'documents/02_lesson_plan/02_แผนการจัดการเรียนรู้_ส23105_ม3.html' },
  { id: 'rec-5', category: 'media', title: 'ชุดสื่อ Interactive Presentation & แบบทดสอบออนไลน์ วิชา ส22107', date: '2569', subject: 'ส22107 สังคมศึกษา ม.2', desc: 'สื่อประกอบการสอนจัดทำด้วย Canva และ Google Forms สำหรับทบทวนบทเรียน', link: 'documents/03_media/03_ทะเบียนสื่อการเรียนรู้ดิจิทัล_2569.html' },
  { id: 'rec-3', category: 'supervision', title: 'บันทึกการนิเทศการสอนภายใน ภาคเรียนที่ 2 ปีการศึกษา 2569', date: 'พ.ย. 2569', subject: 'ส23105 ม.3/7 (ห้อง 231)', desc: 'รับการนิเทศการสอนจากหัวหน้ากลุ่มสาระฯ สังคมศึกษา และนำข้อเสนอแนะมาปรับปรุงกิจกรรมการเรียนรู้', link: 'documents/04_supervision/04_บันทึกการนิเทศการสอนภายใน_2_2569.html' },
  { id: 'rec-4', category: 'research', title: 'วิจัยในชั้นเรียน: การพัฒนาทักษะการคิดวิเคราะห์โดยใช้แผนผังมโนทัศน์ดิจิทัล', date: 'ภาคเรียนที่ 2/2569', subject: 'นักเรียนชั้น ม.3 โรงเรียนนครสวรรค์', desc: 'เปรียบเทียบผลสัมฤทธิ์ก่อนเรียนและหลังเรียน พบว่านักเรียนมีคะแนนพัฒนาการสูงขึ้นอย่างมีนัยสำคัญ', link: 'documents/05_research/05_วิจัยในชั้นเรียน_แผนผังมโนทัศน์ดิจิทัล.html' },
  { id: 'rec-10', category: 'competency', title: 'กิจกรรมชุมนุมและการจัดการเรียนรู้เสริมสร้างสมรรถนะสำคัญ 5 ด้าน', date: 'ทุกวันอังคาร คาบ 7', subject: 'กิจกรรมพัฒนาผู้เรียน', desc: 'ส่งเสริมสมรรถนะด้านการสื่อสาร การคิด การแก้ปัญหา การใช้ทักษะชีวิต และการใช้เทคโนโลยี', link: 'documents/06_competency/06_สรุปกิจกรรมชุมนุมและสมรรถนะ5ด้าน.html' },
  { id: 'rec-11', category: 'characteristics', title: 'กิจกรรมลูกเสือ-เนตรนารี ชั้น ม.2 และการประเมินคุณลักษณะอันพึงประสงค์ 8 ประการ', date: 'ทุกวันพุธ คาบ 8', subject: 'ลูกเสือ ม.2 โรงเรียนนครสวรรค์', desc: 'ปลูกฝังความมีวินัย จิตสาธารณะ ใฝ่เรียนรู้ และความรักชาติ ศาสน์ กษัตริย์', link: 'documents/07_characteristics/07_รายงานกิจกรรมลูกเสือและคุณลักษณะ8ประการ.html' },
  { id: 'rec-6', category: 'achievement', title: 'ผลงานโครงงานคุณธรรมและรางวัลการแข่งขันทักษะทางวิชาการสังคมศึกษา', date: '2569', subject: 'ตัวแทนนักเรียนโรงเรียนนครสวรรค์', desc: 'รวบรวมชิ้นงานดีเด่นของนักเรียนและเกียรติบัตรรางวัลระดับเขตพื้นที่การศึกษา', link: 'documents/08_achievement/08_ทำเนียบผลงานและเกียรติบัตรนักเรียน_2569.html' },
  { id: 'rec-8', category: 'student_care', title: 'รายงานการดำเนินงานระบบดูแลช่วยเหลือนักเรียนและการคัดกรอง SDQ', date: 'ภาคเรียนที่ 2/2569', subject: 'คาบโฮมรูม วันพฤหัสบดี (คาบ 0)', desc: 'รู้จักนักเรียนเป็นรายบุคคล ติดตามการมาเรียน เยี่ยมบ้าน และประสานงานผู้ปกครองครบ 100%', link: 'documents/09_student_care/09_รายงานระบบดูแลช่วยเหลือนักเรียน_SDQ.html' },
  { id: 'rec-12', category: 'plc', title: 'บันทึกกิจกรรมชุมชนแห่งการเรียนรู้ทางวิชาชีพ (PLC) กลุ่มสาระฯ สังคมศึกษา', date: 'ทุกวันศุกร์ คาบ 5', subject: 'กลุ่มสาระฯ สังคมศึกษา ศาสนา และวัฒนธรรม', desc: 'ร่วมแลกเปลี่ยนเรียนรู้เทคนิคการสอนและแก้ปัญหาผลสัมฤทธิ์ทางการเรียนร่วมกับคณะครูในกลุ่มสาระฯ', link: 'documents/10_plc/10_บันทึกการประชุม_PLC_กลุ่มสาระสังคมศึกษา.html' },
  { id: 'rec-7', category: 'pa', title: 'ข้อตกลงในการพัฒนางาน (PA) ประจำปีงบประมาณ 2569', date: 'ปีงบประมาณ 2569', subject: 'นางสาวพัชรา ทาเอื้อ', desc: 'ประกอบด้วยภาระงานตามมาตรฐานตำแหน่ง 3 ด้าน (17 คาบสอน/สัปดาห์) และประเด็นท้าทายการจัดการเรียนรู้เชิงรุก', link: 'documents/11_pa/11_ข้อตกลงในการพัฒนางาน_PA_2569.html' },
  { id: 'rec-9', category: 'tsar', title: 'รายงานการประเมินตนเองของครูผู้สอน (T-SAR) ประจำปีการศึกษา 2569', date: 'ปีการศึกษา 2569', subject: 'งานประกันคุณภาพภายในสถานศึกษา', desc: 'สรุปผลการจัดการเรียนการสอน ผลสัมฤทธิ์ทางการเรียน และการพัฒนาตนเองตามมาตรฐานการศึกษา', link: 'documents/12_tsar/12_รายงานการประเมินตนเอง_TSAR_2569.html' }
];

let kmsRecords = [];
const isAdminPage = document.documentElement.dataset.role === 'admin';
const basePrefix = isAdminPage ? '../' : '';

function checkGoogleSitesEmbedMode() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('embed') === '1' || window.self !== window.top) {
    // ถ้าเปิดใน iframe ของ Google Sites และมี ?embed=1 จะปรับ Layout ให้พอดีอัตโนมัติ
    if (params.get('embed') === '1') {
      document.body.classList.add('gsite-embed');
    }
  }
}

function getPageHref(file) {
  const params = new URLSearchParams(window.location.search);
  const suffix = params.get('embed') === '1' ? '?embed=1' : '';
  return basePrefix + file + suffix;
}

function getAssetHref(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return basePrefix + path;
}

async function loadKmsData() {
  // 1. โหลดจาก LocalStorage ก่อนเพื่อให้แสดงผลทันที
  try {
    const saved = localStorage.getItem(KMS_CONFIG.STORAGE_KEY);
    kmsRecords = saved ? JSON.parse(saved) : [...DEFAULT_RECORDS];
    if (!saved) localStorage.setItem(KMS_CONFIG.STORAGE_KEY, JSON.stringify(kmsRecords));
  } catch (e) {
    kmsRecords = [...DEFAULT_RECORDS];
  }

  // 2. หากตั้งค่า GOOGLE_SHEET_API_URL ไว้ ให้ดึงข้อมูลล่าสุดจาก Google Sheet มาซิงค์ทับ
  if (KMS_CONFIG.GOOGLE_SHEET_API_URL) {
    try {
      const res = await fetch(`${KMS_CONFIG.GOOGLE_SHEET_API_URL}?action=getAll`);
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
        kmsRecords = json.data;
        localStorage.setItem(KMS_CONFIG.STORAGE_KEY, JSON.stringify(kmsRecords));
      }
    } catch (err) {
      console.warn('ไม่สามารถเชื่อมต่อ Google Sheet API ชั่วคราว ใช้ข้อมูลแคชในเครื่องแทน:', err);
    }
  }
}

function renderCommonShell(activeId) {
  checkGoogleSitesEmbedMode();

  // Top Navigation Bar
  const topNav = document.getElementById('topNavBar');
  if (topNav) {
    topNav.innerHTML = `
      <div class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between py-2 overflow-x-auto gap-1 sm:gap-2 text-xs sm:text-sm font-semibold">
          ${MENU_PAGES.map((m, idx) => {
            const active = m.id === activeId;
            return `
              ${idx > 0 ? '<span class="text-purple-200 select-none">|</span>' : ''}
              <a href="${getPageHref(m.file)}" class="flex items-center gap-1.5 px-3.5 py-2 rounded-full shrink-0 transition ${active ? 'bg-kmsPurple-700 text-white shadow-kms-pill' : 'text-kmsPurple-900 hover:bg-purple-50'}">
                <i data-lucide="${m.icon}" class="w-4 h-4 ${active ? 'text-white' : 'text-kmsPurple-600'}"></i><span>${m.label}</span>
              </a>`;
          }).join('')}
          <span class="text-purple-200 select-none">|</span>
          <a href="${basePrefix}admin/index.html" class="flex items-center gap-1.5 px-3.5 py-2 rounded-full shrink-0 transition ${isAdminPage ? 'bg-amber-500 text-kmsPurple-950 font-bold shadow' : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'}">
            <i data-lucide="shield-check" class="w-4 h-4"></i><span>${isAdminPage ? 'โหมดผู้ดูแล (Admin)' : 'เข้าสู่ระบบ Admin'}</span>
          </a>
        </div>
      </div>`;
  }

  // Left Sidebar (12 Topics)
  const sidebar = document.getElementById('leftSidebarContainer');
  if (sidebar) {
    sidebar.innerHTML = `
      <div class="bg-white rounded-2xl shadow-kms-card border border-purple-200/80 overflow-hidden">
        <div class="section-header-gradient px-4 py-3 text-white flex items-center justify-between">
          <div class="flex items-center gap-2 font-bold text-sm sm:text-base">
            <i data-lucide="list" class="w-5 h-5 text-kmsGold-300"></i>
            <span>เมนูหลัก 12 ด้าน</span>
          </div>
          <a href="${getPageHref('index.html')}" title="กลับหน้าแรก" class="p-1.5 rounded-xl bg-white/15 hover:bg-white/30 text-white transition flex items-center justify-center">
            <i data-lucide="home" class="w-4 h-4"></i>
          </a>
        </div>
        <div class="p-2.5 space-y-1.5">
          <div class="pt-0.5 pb-0.5 px-2 text-[11px] font-bold text-kmsPurple-700 uppercase tracking-wider flex items-center justify-between">
            <span>หมวดหมู่ภาระงาน</span>
            <span class="text-[10px] font-normal text-slate-400">${isAdminPage ? 'โหมดแก้ไข' : 'โหมดดูข้อมูล'}</span>
          </div>
          ${TWELVE_TOPICS.map(t => {
            const count = kmsRecords.filter(r => r.category === t.id).length;
            const active = activeId === t.id;
            return `
              <a href="${getPageHref(t.file)}" class="flex w-full items-center gap-2.5 rounded-xl border-2 px-2.5 py-2 text-left transition-all ${active ? 'border-kmsPurple-700 bg-kmsPurple-700 text-white ring-2 ring-kmsPurple-300 shadow-md' : 'border-purple-100 bg-white text-slate-700 hover:border-purple-300 hover:bg-purple-50'}">
                <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg ${active ? 'bg-white/15' : 'bg-purple-100'}">${t.icon}</span>
                <span class="min-w-0 flex-1 text-[11px] font-semibold leading-snug sm:text-xs">${t.title}</span>
                <span class="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? 'bg-white/20 text-white' : 'bg-purple-100 text-kmsPurple-800'}">${count}</span>
              </a>`;
          }).join('')}
        </div>
      </div>

      <!-- Status Card: แสดงสถานะฐานข้อมูล Google Sheet และสิทธิ์การเข้าถึง -->
      <div class="bg-gradient-to-br from-kmsPurple-800 to-kmsPurple-950 rounded-2xl p-4 text-white shadow-md border border-purple-500/30">
        <div class="flex items-center justify-between">
          <span class="flex items-center gap-1.5 text-kmsGold-300 font-bold text-xs">
            <i data-lucide="database" class="w-4 h-4"></i> ฐานข้อมูล Google Sheet
          </span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${KMS_CONFIG.GOOGLE_SHEET_API_URL ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'}">
            ${KMS_CONFIG.GOOGLE_SHEET_API_URL ? 'เชื่อมต่อแล้ว' : 'โหมดข้อมูลจำลอง'}
          </span>
        </div>
        <p class="text-[11px] text-purple-200 mt-2 leading-relaxed">
          ${isAdminPage
            ? 'คุณกำลังอยู่ในหน้า <strong>Admin (ผู้ดูแลระบบ)</strong> สามารถเพิ่ม แก้ไข หรือลบข้อมูลลงฐานข้อมูลได้'
            : 'หน้านี้เป็น <strong>โหมดผู้เยี่ยมชม (ดูอย่างเดียว)</strong> หากต้องการแก้ไขข้อมูลกรุณาเข้าสู่หน้า Admin'}
        </p>
        <a href="${basePrefix}admin/index.html" class="mt-3 w-full py-2 px-3 bg-kmsGold-400 hover:bg-kmsGold-500 text-kmsPurple-950 font-bold text-xs rounded-xl shadow transition flex items-center justify-center gap-1.5">
          <i data-lucide="${isAdminPage ? 'settings' : 'lock'}" class="w-3.5 h-3.5"></i>
          <span>${isAdminPage ? 'จัดการข้อมูล & ตั้งค่า Sheet' : 'ไปที่หน้าจัดการ (Admin)'}</span>
        </a>
      </div>`;
  }

  // Footer
  const footer = document.getElementById('footerContainer');
  if (footer) {
    footer.innerHTML = `
      <div class="w-full overflow-hidden leading-none bg-[#F1E8F4]">
        <svg class="relative block w-full h-6 sm:h-9" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M0,0 C320,110 880,-20 1200,85 L1200,120 L0,120 Z" fill="#742B90"></path>
        </svg>
      </div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div class="flex flex-col md:flex-row items-center justify-between gap-6">
          <div class="text-center md:text-left">
            <p class="text-lg sm:text-2xl font-bold italic tracking-wide text-white drop-shadow">
              <span class="text-kmsGold-300">“</span> พัฒนาตน พัฒนางาน สู่การพัฒนาผู้เรียน <span class="text-kmsGold-300">”</span>
            </p>
            <p class="text-xs text-purple-200 mt-1">ระบบจัดการความรู้ครู (Teacher KMS) • นางสาวพัชรา ทาเอื้อ • โรงเรียนนครสวรรค์</p>
          </div>
          <div class="flex items-center gap-4 sm:gap-6">
            <a href="${getPageHref('topic-08-achievement.html')}" class="group flex flex-col items-center gap-1.5">
              <div class="w-12 h-12 rounded-full bg-white text-kmsPurple-800 shadow-lg flex items-center justify-center group-hover:scale-110 group-hover:bg-kmsGold-400 transition"><i data-lucide="book-open-check" class="w-5 h-5"></i></div>
              <span class="text-xs font-bold text-white">ผลงาน</span>
            </a>
            <a href="${getPageHref('topic-03-media.html')}" class="group flex flex-col items-center gap-1.5">
              <div class="w-12 h-12 rounded-full bg-white text-kmsPurple-800 shadow-lg flex items-center justify-center group-hover:scale-110 group-hover:bg-kmsGold-400 transition"><i data-lucide="folder-open" class="w-5 h-5"></i></div>
              <span class="text-xs font-bold text-white">คลังสื่อ</span>
            </a>
            <a href="${getPageHref('topic-12-tsar.html')}" class="group flex flex-col items-center gap-1.5">
              <div class="w-12 h-12 rounded-full bg-white text-kmsPurple-800 shadow-lg flex items-center justify-center group-hover:scale-110 group-hover:bg-kmsGold-400 transition"><i data-lucide="bar-chart-3" class="w-5 h-5"></i></div>
              <span class="text-xs font-bold text-white">รายงาน</span>
            </a>
            <a href="${getPageHref('dashboard.html')}" class="group flex flex-col items-center gap-1.5">
              <div class="w-12 h-12 rounded-full bg-white text-kmsPurple-800 shadow-lg flex items-center justify-center group-hover:scale-110 group-hover:bg-kmsGold-400 transition"><i data-lucide="layout-dashboard" class="w-5 h-5"></i></div>
              <span class="text-xs font-bold text-white">Dashboard</span>
            </a>
          </div>
        </div>
      </div>`;
  }
}

function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'fixed bottom-5 right-5 z-50 transform translate-y-20 opacity-0 transition-all duration-300 pointer-events-none';
    toast.innerHTML = `<div class="bg-kmsPurple-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-kmsGold-400/50 flex items-center gap-2 text-xs sm:text-sm font-semibold"><i data-lucide="check-circle" class="w-4 h-4 text-kmsGold-400"></i><span id="toastText"></span></div>`;
    document.body.appendChild(toast);
  }
  document.getElementById('toastText').textContent = msg;
  if (window.lucide) lucide.createIcons();
  toast.classList.remove('translate-y-20', 'opacity-0');
  setTimeout(() => toast.classList.add('translate-y-20', 'opacity-0'), 3000);
}
