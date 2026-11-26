/**
 * ============================================================================
 * ระบบจัดการความรู้ครู (Teacher KMS) - Google Apps Script Backend API
 * เชื่อมต่อ Google Sheet เป็นฐานข้อมูล + ตรวจสอบสิทธิ์ Admin / User
 * ผู้พัฒนา: ระบบ Teacher KMS นางสาวพัชรา ทาเอื้อ โรงเรียนนครสวรรค์
 * ============================================================================
 */

const SHEET_RECORDS = 'KMS_Records';
const SHEET_SETTINGS = 'KMS_Settings';

// รหัสผ่านเริ่มต้นสำหรับ Admin (สามารถแก้ไขในชีต KMS_Settings ได้โดยตรง)
const DEFAULT_ADMIN_PIN = 'admin2569';

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'getAll';
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  initSheetsIfNeeded(ss);

  if (action === 'getAll') {
    const sheet = ss.getSheetByName(SHEET_RECORDS);
    const rows = sheet.getDataRange().getValues();
    const headers = rows[0];
    const data = rows.slice(1).filter(r => r[0]).map(r => {
      let obj = {};
      headers.forEach((h, i) => obj[h] = r[i]);
      return obj;
    });
    return jsonResponse({ status: 'success', data: data });
  }

  return jsonResponse({ status: 'error', message: 'Unknown GET action' });
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const action = payload.action;
    const pin = payload.adminPin || '';
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    initSheetsIfNeeded(ss);

    // ตรวจสอบสิทธิ์ Admin ทุกครั้งที่มีการเขียน/แก้ไข/ลบข้อมูล
    const validPin = getAdminPin(ss);
    if (action === 'verifyAdmin') {
      if (pin === validPin) {
        return jsonResponse({ status: 'success', message: 'ยืนยันสิทธิ์ผู้ดูแลระบบสำเร็จ' });
      } else {
        return jsonResponse({ status: 'error', message: 'รหัสผ่านผู้ดูแลระบบไม่ถูกต้อง' });
      }
    }

    if (pin !== validPin) {
      return jsonResponse({ status: 'error', message: 'ไม่มีสิทธิ์เข้าถึง (ต้องเข้าสู่ระบบ Admin เท่านั้น)' });
    }

    const sheet = ss.getSheetByName(SHEET_RECORDS);

    if (action === 'add') {
      const rec = payload.record;
      const newId = rec.id || ('kms-' + new Date().getTime());
      sheet.appendRow([
        newId,
        rec.category || '',
        rec.title || '',
        rec.date || '',
        rec.subject || '',
        rec.desc || '',
        rec.link || '',
        rec.imageUrl || '',
        new Date().toISOString()
      ]);
      return jsonResponse({ status: 'success', id: newId });
    }

    if (action === 'update') {
      const rec = payload.record;
      const data = sheet.getDataRange().getValues();
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][0]) === String(rec.id)) {
          sheet.getRange(i + 1, 2, 1, 8).setValues([[
            rec.category || data[i][1],
            rec.title || '',
            rec.date || '',
            rec.subject || '',
            rec.desc || '',
            rec.link || '',
            rec.imageUrl || '',
            new Date().toISOString()
          ]]);
          return jsonResponse({ status: 'success' });
        }
      }
      return jsonResponse({ status: 'error', message: 'ไม่พบข้อมูลที่ต้องการแก้ไข' });
    }

    if (action === 'delete') {
      const id = payload.id;
      const data = sheet.getDataRange().getValues();
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][0]) === String(id)) {
          sheet.deleteRow(i + 1);
          return jsonResponse({ status: 'success' });
        }
      }
      return jsonResponse({ status: 'error', message: 'ไม่พบข้อมูลที่ต้องการลบ' });
    }

    return jsonResponse({ status: 'error', message: 'Unknown POST action' });
  } catch (err) {
    return jsonResponse({ status: 'error', message: err.toString() });
  }
}

function getAdminPin(ss) {
  const s = ss.getSheetByName(SHEET_SETTINGS);
  const val = s.getRange('B2').getValue();
  return val ? String(val).trim() : DEFAULT_ADMIN_PIN;
}

function initSheetsIfNeeded(ss) {
  let recSheet = ss.getSheetByName(SHEET_RECORDS);
  if (!recSheet) {
    recSheet = ss.insertSheet(SHEET_RECORDS);
    recSheet.appendRow(['id', 'category', 'title', 'date', 'subject', 'desc', 'link', 'imageUrl', 'updatedAt']);
    recSheet.getRange('A1:I1').setFontWeight('bold').setBackground('#742B90').setFontColor('#FFFFFF');
    recSheet.setFrozenRows(1);
  }
  let setSheet = ss.getSheetByName(SHEET_SETTINGS);
  if (!setSheet) {
    setSheet = ss.insertSheet(SHEET_SETTINGS);
    setSheet.appendRow(['Setting_Key', 'Setting_Value', 'Description']);
    setSheet.appendRow(['ADMIN_PIN', DEFAULT_ADMIN_PIN, 'รหัสผ่านสำหรับหน้าแก้ไขข้อมูล (Admin)']);
    setSheet.getRange('A1:C1').setFontWeight('bold').setBackground('#431853').setFontColor('#FFFFFF');
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
