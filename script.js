// ====== COMPANY CONFIG ======
const COMPANY = {
  nameTH: 'บริษัท อินโนเวชั่น ลิ้งก์ จำกัด',
  nameEN: 'INNOVATION LINK COMPANY LIMITED',
  address: '123 ถนนสุขุมวิท แขวงคลองตัน เขตคลองเตย กรุงเทพฯ 10110',
  tel: '02-123-4567',
  fax: '02-123-4568',
  email: 'info@innovationlink.co.th',
  taxId: '0105560000000',
};

// ====== PRODUCT CATALOG (แก้รายการสินค้าที่นี่) ======
const PRODUCTS = [
  { id: 1, name: 'ซองม้วน A4 (แพ็ค 100)',  unit: 'แพ็ค', price: 250 },
  { id: 2, name: 'ซองม้วน A3 (แพ็ค 100)',  unit: 'แพ็ค', price: 380 },
  { id: 3, name: 'ซองม้วน F4 (แพ็ค 100)',  unit: 'แพ็ค', price: 290 },
  { id: 4, name: 'ซองม้วนใส A4 (แพ็ค 100)', unit: 'แพ็ค', price: 320 },
  { id: 5, name: 'ซองม้วนใส A3 (แพ็ค 100)', unit: 'แพ็ค', price: 450 },
  { id: 6, name: 'ซองม้วนกันน้ำ A4',        unit: 'แพ็ค', price: 480 },
  { id: 7, name: 'บรรจุภัณฑ์พิเศษ',         unit: 'ชิ้น', price: 150 },

];

const FIXED_TERMS = `1. ราคานี้ยังไม่รวมภาษีมูลค่าเพิ่ม (ถ้ามี)
2. ชำระเงินภายใน 30 วันนับจากวันที่ในเอกสาร
3. บริษัทขอสงวนสิทธิ์เปลี่ยนแปลงราคาโดยไม่แจ้งล่วงหน้า`;

// ====== STATE ======
let items = [];
let itemCounter = 0;
let currentDocType = 'quotation';
let currentPreviewData = null;

// ====== INIT ======
window.onload = async () => {
  if (typeof liff !== 'undefined') {
    try { await liff.init({ liffId: '2009494770-WmMe004d' }); } catch(e) {}
  }
  document.getElementById('docDate').value = todayISO();
  document.getElementById('docNumber').value = genDocNumber('QUO');
  addItem();
};

// ====== TAB ======
function switchTab(tab) {
  ['Products','Documents'].forEach(t => {
    document.getElementById('tab'+t).classList.toggle('active', t.toLowerCase() === tab);
  });
  document.getElementById('navProducts').classList.toggle('active', tab === 'products');
  document.getElementById('navDocuments').classList.toggle('active', tab === 'documents');
  if (tab === 'documents') renderDocumentTab();
}

// ====== FORM CHANGE ======
function onFormChange() {
  document.getElementById('summaryCard').style.display = 'none';
}

// ====== ADD / REMOVE ITEMS ======
function addItem() {
  const id = ++itemCounter;
  items.unshift({ id, productId: null, name: '', unit: 'ชิ้น', qty: 1, unitPrice: 0, total: 0 });
  renderItems();
  onFormChange();
}

function removeItem(id) {
  items = items.filter(i => i.id !== id);
  renderItems();
  onFormChange();
}

function selectProduct(itemId, productId) {
  const item = items.find(i => i.id === itemId);
  if (!item) return;
  const prod = PRODUCTS.find(p => p.id === parseInt(productId));
  if (prod) {
    item.productId = prod.id;
    item.name = prod.name;
    item.unit = prod.unit;
    item.unitPrice = prod.price;
  } else {
    item.productId = null; item.name = ''; item.unit = 'ชิ้น'; item.unitPrice = 0;
  }
  item.total = item.qty * item.unitPrice;
  renderItems();
  onFormChange();
}

function updateQty(itemId, val) {
  const item = items.find(i => i.id === itemId);
  if (!item) return;
  item.qty = Math.max(1, parseFloat(val) || 1);
  item.total = item.qty * item.unitPrice;
  const el = document.getElementById('itotal_' + itemId);
  if (el) el.innerHTML = `รวม: <strong>${fmt(item.total)} บาท</strong>`;
  onFormChange();
}

function renderItems() {
  const container = document.getElementById('itemList');
  if (items.length === 0) {
    container.innerHTML = `<div style="text-align:center;padding:20px;color:#7A6860;font-size:13px;border:2px dashed #E2D8D0;border-radius:10px;"><div style="font-size:28px;margin-bottom:6px;">🛒</div>กด "เพิ่มรายการ" เพื่อเริ่มต้น</div>`;
    return;
  }
  const opts = PRODUCTS.map(p =>
    `<option value="${p.id}">🏷 ${p.name} — ${fmt(p.price)} บาท/${p.unit}</option>`
  ).join('');

  container.innerHTML = items.map((item, idx) => `
    <div class="item-card" id="icard_${item.id}">
      <div class="item-head">
        <span class="item-num">รายการที่ ${idx + 1}</span>
        ${items.length > 1
          ? `<button class="btn-remove-item" onclick="removeItem(${item.id})">×</button>`
          : `<div></div>`}
      </div>
      <div class="item-field" style="margin-bottom:8px;">
        <label style="font-size:11px;">เลือกสินค้า / บริการ</label>
        <select onchange="selectProduct(${item.id}, this.value)">
          <option value="">— กรุณาเลือกสินค้า —</option>
          ${opts.replace(
            `value="${item.productId}"`,
            `value="${item.productId}" selected`
          )}
        </select>
      </div>
      <div class="item-row3">
        <div class="item-field">
          <label>จำนวน</label>
          <input type="number" value="${item.qty}" min="1" inputmode="decimal"
            onchange="updateQty(${item.id}, this.value)">
        </div>
        <div class="item-field">
          <label>หน่วย</label>
          <input type="text" value="${escHtml(item.unit)}" readonly
            style="background:#fafafa;color:#7A6860;">
        </div>
        <div class="item-field">
          <label>ราคา/หน่วย</label>
          <input type="text" value="${item.unitPrice > 0 ? fmt(item.unitPrice) : '-'}" readonly
            style="background:#fafafa;color:#7A6860;">
        </div>
      </div>
      <div class="item-total-line" id="itotal_${item.id}">
        รวม: <strong>${item.total > 0 ? fmt(item.total) + ' บาท' : '-'}</strong>
      </div>
    </div>`).join('');
}

// ====== CALCULATE ======
function calculateOrder() {
  const custName = document.getElementById('custName').value.trim();
  if (!custName) { showToast('⚠️ กรุณากรอกชื่อลูกค้า'); return; }
  const validItems = items.filter(i => i.name && i.total > 0);
  if (validItems.length === 0) { showToast('⚠️ กรุณาเลือกสินค้าอย่างน้อย 1 รายการ'); return; }

  const subtotal = validItems.reduce((s, i) => s + i.total, 0);

  // Render summary
  document.getElementById('sumCustName').textContent = custName;
  document.getElementById('sumSubtotal').textContent = '฿ ' + fmt(subtotal);
  document.getElementById('sumGrand').textContent = '฿ ' + fmt(subtotal);
  document.getElementById('sumItemsList').innerHTML = validItems.map(i => `
    <div class="sum-item-row">
      <div>
        <div class="sum-item-name">${escHtml(i.name)}</div>
        <div class="sum-item-detail">${i.qty} ${escHtml(i.unit)} × ${fmt(i.unitPrice)} บาท</div>
      </div>
      <div class="sum-item-price">${fmt(i.total)} บาท</div>
    </div>`).join('');

  const card = document.getElementById('summaryCard');
  card.style.display = 'block';
  setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
}

// ====== GENERATE AND SEND ======
function generateAndSend(docType) {
  currentDocType = docType;
  const data = buildOrderData(docType);
  if (!data) return;
  openPreview(data);
}

function buildOrderData(docType) {
  const custName = document.getElementById('custName').value.trim();
  if (!custName) { showToast('⚠️ กรุณากรอกชื่อลูกค้า'); return null; }
  const validItems = items.filter(i => i.name && i.total > 0);
  if (validItems.length === 0) { showToast('⚠️ กรุณาเลือกสินค้าอย่างน้อย 1 รายการ'); return null; }

  const subtotal = validItems.reduce((s, i) => s + i.total, 0);
  const prefix = docType === 'quotation' ? 'QUO' : 'REC';
  const docNumber = document.getElementById('docNumber').value || genDocNumber(prefix);

  return {
    type: docType,
    docNumber,
    docDate: document.getElementById('docDate').value || todayISO(),
    docValidity: document.getElementById('docValidity').value || '30',
    docRef: document.getElementById('docRef').value.trim(),
    custName,
    custAddress: document.getElementById('custAddress').value.trim(),
    custTaxId: document.getElementById('custTaxId').value.trim(),
    custPhone: document.getElementById('custPhone').value.trim(),
    custContact: document.getElementById('custContact').value.trim(),
    items: validItems,
    subtotal, grand: subtotal,
    notes: document.getElementById('docNotes').value.trim(),
    terms: FIXED_TERMS,
    createdAt: Date.now(),
  };
}

// ====== OPEN PREVIEW ======
function openPreview(data) {
  currentPreviewData = data;
  const html = buildDocHTML(data);
  const holder = document.getElementById('previewDocHolder');
  holder.innerHTML = html;
  const scale = Math.min(1, (window.innerWidth - 24) / 760);
  holder.style.transform = `scale(${scale})`;
  holder.style.transformOrigin = 'top left';
  holder.parentElement.style.minHeight = `${760 * scale * 1.5}px`;
  const cfg = DOC_CFG[data.type];
  document.getElementById('previewTitle').textContent = cfg.th;
  document.getElementById('previewOverlay').style.display = 'flex';

  // Save to history
  saveToHistory(data);
}

function closePreview() {
  document.getElementById('previewOverlay').style.display = 'none';
}

// ====== SAVE TO HISTORY ======
function saveToHistory(data) {
  try {
    const key = 'il_orders';
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    const existing = list.findIndex(o => o.docNumber === data.docNumber);
    if (existing >= 0) list[existing] = data;
    else list.unshift(data);
    localStorage.setItem(key, JSON.stringify(list.slice(0, 50)));
  } catch(e) {}
}

function getHistory() {
  try { return JSON.parse(localStorage.getItem('il_orders') || '[]'); } catch(e) { return []; }
}

// ====== TAB 2: DOCUMENT TAB ======
let activeDocListType = null;

function renderDocumentTab() {
  hideDocList();
}

function showDocList(type) {
  activeDocListType = type;
  document.getElementById('docListSection').style.display = 'block';
  const cfg = DOC_CFG[type];
  document.getElementById('docListTitle').textContent = `📋 รายการสำหรับ${cfg.th}`;

  const history = getHistory();
  const container = document.getElementById('docOrderList');
  if (history.length === 0) {
    container.innerHTML = `<div class="empty-orders"><div class="e-icon">📂</div>ยังไม่มีรายการ<br>ไปที่แท็บ "รายการสินค้า" เพื่อสร้างรายการ</div>`;
    return;
  }
  container.innerHTML = history.map((order, idx) => {
    const d = new Date(order.createdAt || 0);
    const dateStr = `${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()+543}`;
    return `
    <div class="doc-order-card">
      <div class="doc-order-info">
        <div class="doc-order-num">${escHtml(order.docNumber)}</div>
        <div class="doc-order-cust">${escHtml(order.custName)}</div>
        <div class="doc-order-date">บันทึก ${dateStr} · ${order.items.length} รายการ</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
        <div class="doc-order-price">${fmt(order.grand)} ฿</div>
        <button class="btn-gen-doc" onclick="generateFromHistory(${idx}, '${type}')">ออกเอกสาร</button>
      </div>
    </div>`;
  }).join('');
}

function generateFromHistory(idx, type) {
  const history = getHistory();
  const order = history[idx];
  if (!order) return;
  const data = { ...order, type, docNumber: genDocNumber(type === 'quotation' ? 'QUO' : 'REC') };
  openPreview(data);
}

function hideDocList() {
  document.getElementById('docListSection').style.display = 'none';
  activeDocListType = null;
}

// ====== SEND DOCUMENT IMAGE ======
async function sendDocumentImage() {
  const data = currentPreviewData;
  if (!data) return;

  showToast('⏳ กำลังสร้างรูปเอกสาร...');

  // ── สร้างรูป PNG ──
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'position:fixed;left:-9999px;top:0;width:760px;background:#fff;';
  wrapper.innerHTML = buildDocHTML(data);
  document.body.appendChild(wrapper);

  let canvas;
  try {
    canvas = await html2canvas(wrapper, {
      scale: 2, useCORS: true, backgroundColor: '#fff', logging: false, width: 760
    });
  } finally {
    document.body.removeChild(wrapper);
  }

  const cfg = DOC_CFG[data.type];
  const filename = `${data.docNumber}.png`;
  const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
  const file = new File([blob], filename, { type: 'image/png' });

  // ── ส่ง Flex Message (เฉพาะใน LIFF) ──
  const inLiff = typeof liff !== 'undefined' && liff.isInClient();
  if (inLiff) {
    try {
      await liff.sendMessages([buildFlexMsg(data)]);
      showToast(`✅ ส่ง Flex ${cfg.th} แล้ว กำลังแนบรูป...`);
    } catch(e) {
      console.error('Flex error:', e);
      showToast('⚠️ Flex ส่งไม่ได้ กำลังส่งรูปแทน...');
    }
  }

  // ── ส่งรูปผ่าน Web Share API (ทั้ง LIFF และ Browser) ──
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: `${cfg.th} ${data.docNumber}`,
        text: `${cfg.th} เลขที่ ${data.docNumber} | ลูกค้า: ${data.custName} | ยอด ${fmt(data.grand)} บาท`,
      });
      showToast('✅ ส่งรูปเอกสารเรียบร้อยแล้ว!');
    } catch(e) {
      if (e.name !== 'AbortError') fallbackDownload(canvas, filename);
    }
  } else {
    // Browser ไม่รองรับ Share → download แทน
    fallbackDownload(canvas, filename);
  }
}

// ====== BUILD DOCUMENT HTML ======
const DOC_CFG = {
  quotation: { th: 'ใบเสนอราคา',      en: 'QUOTATION', prefix: 'QUO' },
  receipt:   { th: 'ใบเสร็จรับเงิน', en: 'RECEIPT',    prefix: 'REC' },
};

function buildDocHTML(data) {
  const cfg = DOC_CFG[data.type];
  const logoSVG = `<svg width="56" height="56" viewBox="0 0 60 60">
    <polygon points="30,2 58,30 30,58 2,30" fill="#7B1A1A"/>
    <polygon points="30,2 58,30 44,44 16,16" fill="#C4973B" opacity="0.85"/>
    <polygon points="22,22 38,22 38,38 22,38" fill="#fff" opacity="0.12"/>
  </svg>`;

  const totalRows = Math.max(data.items.length, 6);
  let rows = '';
  for (let i = 0; i < totalRows; i++) {
    const item = data.items[i];
    const bg = i % 2 === 0 ? '#fff' : '#fdfafa';
    rows += item
      ? `<tr style="background:${bg}">
           <td style="padding:9px 10px;text-align:center;font-size:12px;color:#7B1A1A;font-weight:600;border-bottom:1px solid #EEE;">${i+1}</td>
           <td style="padding:9px 10px;font-size:12px;color:#2C1810;border-bottom:1px solid #EEE;">${escHtml(item.name)}</td>
           <td style="padding:9px 10px;text-align:center;font-size:12px;border-bottom:1px solid #EEE;">${item.qty}</td>
           <td style="padding:9px 10px;text-align:center;font-size:12px;color:#7A6860;border-bottom:1px solid #EEE;">${escHtml(item.unit)}</td>
           <td style="padding:9px 10px;text-align:right;font-size:12px;border-bottom:1px solid #EEE;">${fmt(item.unitPrice)}</td>
           <td style="padding:9px 10px;text-align:right;font-size:12px;font-weight:600;border-bottom:1px solid #EEE;">${fmt(item.total)}</td>
         </tr>`
      : `<tr style="background:${bg}">
           <td style="padding:9px 10px;text-align:center;font-size:12px;color:#DDD;border-bottom:1px solid #EEE;">${i+1}</td>
           <td style="border-bottom:1px solid #EEE;padding:9px 10px;">&nbsp;</td>
           <td style="border-bottom:1px solid #EEE;"></td><td style="border-bottom:1px solid #EEE;"></td>
           <td style="border-bottom:1px solid #EEE;"></td><td style="border-bottom:1px solid #EEE;"></td>
         </tr>`;
  }

  const docDetailRow = data.type === 'quotation'
    ? `<tr><td style="color:#7A6860;padding:4px 0;font-size:12px;width:110px;">อายุเอกสาร:</td><td style="font-size:12px;">${escHtml(data.docValidity)} วัน</td></tr>
       <tr><td style="color:#7A6860;padding:4px 0;font-size:12px;">วันหมดอายุ:</td><td style="font-size:12px;">${thaiDateDue(data.docDate, data.docValidity)}</td></tr>`
    : '';

  return `
  <div style="width:760px;background:#fff;font-family:'Sarabun',sans-serif;color:#2C1810;border:1px solid #E2D8D0;">
    <table style="width:100%;border-collapse:collapse;">
      <tr>
        <td style="padding:16px 20px 14px;vertical-align:top;width:320px;border-bottom:2px solid #C4973B;">
          <div style="display:flex;align-items:flex-start;gap:10px;">
            ${logoSVG}
            <div>
              <div style="font-size:12px;font-weight:700;color:#7B1A1A;">${escHtml(COMPANY.nameEN)}</div>
              <div style="font-size:11px;color:#7B1A1A;margin-bottom:4px;">${escHtml(COMPANY.nameTH)}</div>
              <div style="font-size:10px;color:#7A6860;line-height:1.6;">${escHtml(COMPANY.address)}</div>
              <div style="font-size:10px;color:#7A6860;">โทร: ${escHtml(COMPANY.tel)} | แฟกซ์: ${escHtml(COMPANY.fax)}</div>
              <div style="font-size:10px;color:#7A6860;">เลขประจำตัวผู้เสียภาษี: ${escHtml(COMPANY.taxId)}</div>
            </div>
          </div>
        </td>
        <td style="padding:16px 20px 14px;text-align:right;vertical-align:top;border-bottom:2px solid #C4973B;">
          <div style="font-size:30px;font-weight:700;color:#7B1A1A;line-height:1;">${cfg.th}</div>
          <div style="font-size:13px;color:#C4973B;letter-spacing:2px;margin-top:4px;">${cfg.en}</div>
        </td>
      </tr>
    </table>
    <table style="width:100%;border-collapse:collapse;border-bottom:1px solid #E2D8D0;">
      <tr>
        <td style="width:50%;padding:14px 20px;vertical-align:top;border-right:1px solid #E2D8D0;">
          <div style="font-size:10px;font-weight:700;color:#7B1A1A;letter-spacing:1px;margin-bottom:8px;">ลูกค้า / CUSTOMER</div>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="color:#7A6860;font-size:12px;width:100px;padding:4px 0;">ลูกค้า:</td><td style="font-size:12px;font-weight:700;">${escHtml(data.custName)}</td></tr>
            <tr><td style="color:#7A6860;font-size:12px;padding:4px 0;">ที่อยู่:</td><td style="font-size:12px;">${(data.custAddress||'').replace(/\n/g,'<br>')}</td></tr>
            <tr><td style="color:#7A6860;font-size:12px;padding:4px 0;">เลขผู้เสียภาษี:</td><td style="font-size:12px;">${escHtml(data.custTaxId)}</td></tr>
            <tr><td style="color:#7A6860;font-size:12px;padding:4px 0;">โทรศัพท์:</td><td style="font-size:12px;">${escHtml(data.custPhone)}</td></tr>
            <tr><td style="color:#7A6860;font-size:12px;padding:4px 0;">ผู้ติดต่อ:</td><td style="font-size:12px;">${escHtml(data.custContact)}</td></tr>
          </table>
        </td>
        <td style="width:50%;padding:14px 20px;vertical-align:top;">
          <div style="font-size:10px;font-weight:700;color:#7B1A1A;letter-spacing:1px;margin-bottom:8px;">รายละเอียดเอกสาร / DOCUMENT DETAILS</div>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="color:#7A6860;font-size:12px;width:110px;padding:4px 0;">เลขที่เอกสาร:</td><td style="font-size:12px;font-weight:700;color:#7B1A1A;">${escHtml(data.docNumber)}</td></tr>
            <tr><td style="color:#7A6860;font-size:12px;padding:4px 0;">วันที่:</td><td style="font-size:12px;">${thaiDate(data.docDate)}</td></tr>
            ${docDetailRow}
            <tr><td style="color:#7A6860;font-size:12px;padding:4px 0;">อ้างอิง:</td><td style="font-size:12px;">${escHtml(data.docRef) || '-'}</td></tr>
          </table>
        </td>
      </tr>
    </table>
    <table style="width:100%;border-collapse:collapse;">
      <thead>
        <tr style="background:#7B1A1A;">
          <th style="padding:10px;text-align:center;color:#fff;font-size:12px;width:42px;">ลำดับ</th>
          <th style="padding:10px;text-align:left;color:#fff;font-size:12px;">รายการสินค้า / บริการ</th>
          <th style="padding:10px;text-align:center;color:#fff;font-size:12px;width:58px;">จำนวน</th>
          <th style="padding:10px;text-align:center;color:#fff;font-size:12px;width:58px;">หน่วย</th>
          <th style="padding:10px;text-align:right;color:#fff;font-size:12px;width:100px;">ราคา/หน่วย</th>
          <th style="padding:10px;text-align:right;color:#fff;font-size:12px;width:100px;">จำนวนเงิน</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
        <tr><td colspan="4" style="border:none;background:#fff;"></td>
          <td style="padding:7px 10px;font-size:12px;color:#7A6860;border-bottom:1px solid #EEE;text-align:right;">ราคารวม (Subtotal)</td>
          <td style="padding:7px 10px;font-size:12px;border-bottom:1px solid #EEE;text-align:right;">${fmt(data.subtotal)}</td></tr>
        <tr style="background:#7B1A1A;">
          <td colspan="4" style="border:none;"></td>
          <td style="padding:11px 10px;font-size:13px;font-weight:700;color:#fff;text-align:right;">รวมทั้งสิ้น (Total)</td>
          <td style="padding:11px 10px;font-size:13px;font-weight:700;color:#fff;text-align:right;">${fmt(data.grand)}</td>
        </tr>
      </tbody>
    </table>
    <table style="width:100%;border-collapse:collapse;border-top:1px solid #E2D8D0;">
      <tr>
        <td style="padding:14px 20px;vertical-align:top;width:55%;border-right:1px solid #E2D8D0;">
          ${data.notes ? `<div style="margin-bottom:10px;"><div style="font-size:10px;font-weight:700;color:#7B1A1A;letter-spacing:0.8px;margin-bottom:4px;">หมายเหตุ / REMARKS</div><div style="font-size:11px;color:#2C1810;line-height:1.6;">${escHtml(data.notes)}</div></div>` : ''}
          <div style="font-size:10px;font-weight:700;color:#7B1A1A;letter-spacing:0.8px;margin-bottom:6px;">เงื่อนไขและข้อตกลง / TERMS &amp; CONDITIONS</div>
          <div style="font-size:11px;color:#7A6860;line-height:1.7;">${escHtml(data.terms).replace(/\n/g,'<br>')}</div>
        </td>
        <td style="padding:14px 20px;vertical-align:top;">
          <div style="font-size:10px;font-weight:700;color:#7B1A1A;letter-spacing:0.8px;margin-bottom:8px;">ข้อมูลการชำระเงิน / PAYMENT INFO</div>
          <div style="font-size:11px;color:#2C1810;line-height:1.8;">ธนาคาร: ......................................<br>ชื่อบัญชี: ...................................<br>เลขที่บัญชี: ...............................<br>&nbsp;</div>
        </td>
      </tr>
    </table>
    <table style="width:100%;border-collapse:collapse;border-top:1px solid #E2D8D0;">
      <tr>
        <td style="width:50%;padding:16px 40px 20px;text-align:center;">
          <div style="border-bottom:1px solid #AAA;margin:0 10px 8px;height:40px;"></div>
          <div style="font-size:12px;font-weight:700;">ผู้เสนอราคา / Authorized by</div>
          <div style="font-size:11px;color:#7A6860;margin-top:4px;">วันที่ ............................................</div>
        </td>
        <td style="width:50%;padding:16px 40px 20px;text-align:center;border-left:1px solid #E2D8D0;">
          <div style="border-bottom:1px solid #AAA;margin:0 10px 8px;height:40px;"></div>
          <div style="font-size:12px;font-weight:700;">ผู้อนุมัติ / Approved by</div>
          <div style="font-size:11px;color:#7A6860;margin-top:4px;">วันที่ ............................................</div>
        </td>
      </tr>
    </table>
    <div style="background:#7B1A1A;padding:8px 20px;text-align:center;font-size:10px;color:#F0C8C8;">
      ${escHtml(COMPANY.nameEN)} | ${escHtml(COMPANY.address)} | Tel: ${escHtml(COMPANY.tel)} | ${escHtml(COMPANY.email)}
    </div>
  </div>`;
}

// ====== FLEX MESSAGE ======
function buildFlexMsg(data) {
  const cfg = DOC_CFG[data.type];
  // LINE Flex: color ต้องเป็น hex 6 หลักเท่านั้น, paddingAll ต้องเป็น string px
  return {
    type: 'flex',
    altText: `${cfg.th} ${data.docNumber} - ${data.custName} (${fmt(data.grand)} บาท)`,
    contents: {
      type: 'bubble',
      body: {
        type: 'box',
        layout: 'vertical',
        paddingAll: '0px',
        contents: [
          // Header แดงเข้ม
          {
            type: 'box',
            layout: 'vertical',
            paddingAll: '16px',
            backgroundColor: '#7B1A1A',
            contents: [
              {
                type: 'text',
                text: cfg.th,
                weight: 'bold',
                size: 'xl',
                color: '#ffffff',
                wrap: true
              },
              {
                type: 'text',
                text: `เลขที่: ${data.docNumber}`,
                size: 'sm',
                color: '#f0c8c8',
                margin: 'xs',
                wrap: true
              },
              {
                type: 'text',
                text: `ลูกค้า: ${data.custName}`,
                size: 'sm',
                color: '#f0d8c0',
                margin: 'xs',
                wrap: true
              }
            ]
          },
          // Item list
          {
            type: 'box',
            layout: 'vertical',
            paddingAll: '16px',
            spacing: 'sm',
            contents: [
              ...data.items.map(item => ({
                type: 'box',
                layout: 'horizontal',
                contents: [
                  {
                    type: 'text',
                    text: `${item.name} \u00d7${item.qty}`,
                    size: 'sm',
                    color: '#333333',
                    flex: 3,
                    wrap: true
                  },
                  {
                    type: 'text',
                    text: `${fmt(item.total)} \u0e3f`,
                    size: 'sm',
                    color: '#7b1a1a',
                    align: 'end',
                    flex: 2,
                    weight: 'bold'
                  }
                ]
              })),
              { type: 'separator', margin: 'md' },
              {
                type: 'box',
                layout: 'horizontal',
                margin: 'md',
                contents: [
                  {
                    type: 'text',
                    text: 'รวมทั้งสิ้น',
                    weight: 'bold',
                    size: 'md',
                    flex: 3,
                    color: '#2c1810'
                  },
                  {
                    type: 'text',
                    text: `${fmt(data.grand)} บาท`,
                    weight: 'bold',
                    size: 'md',
                    color: '#7b1a1a',
                    align: 'end',
                    flex: 2
                  }
                ]
              }
            ]
          }
        ]
      }
    }
  };
}

// ====== HELPERS ======
function genDocNumber(prefix) {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth()+1).padStart(2,'0');
  const d = String(now.getDate()).padStart(2,'0');
  const key = `${prefix}_seq_${y}${m}${d}`;
  let seq = parseInt(localStorage.getItem(key)||'0') + 1;
  localStorage.setItem(key, seq);
  return `${prefix}-${y}${m}${d}-${String(seq).padStart(3,'0')}`;
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

const THAI_MONTHS = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];

function thaiDate(str) {
  const d = new Date(str);
  return `${d.getDate()} ${THAI_MONTHS[d.getMonth()]} ${d.getFullYear()+543}`;
}

function thaiDateDue(str, days) {
  const d = new Date(str);
  d.setDate(d.getDate() + parseInt(days||30));
  return `${d.getDate()} ${THAI_MONTHS[d.getMonth()]} ${d.getFullYear()+543}`;
}

function fmt(n) {
  return (Math.round((n||0)*100)/100).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2});
}

function escHtml(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function fallbackDownload(canvas, filename) {
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = filename;
  a.click();
  showToast('💾 บันทึกไฟล์แล้ว — แนบส่งใน LINE ได้เลย!');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}