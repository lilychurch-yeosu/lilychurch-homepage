// ---------------------------------------------------------------- 기부금영수증 한글(.hwpx)·PDF 파일
/**
 * 정부 서식(소득세법 시행규칙 별지 제45호의2, 개정 2026. 1. 2.) 한글 파일을 틀로 칸만 채운다.
 * 틀: [파일이름, gzip+base64] 목록. section0.xml에 {{NAME}} 같은 채울 자리가 있다.
 */
function crc32_(bytes) {
  var table = crc32_.table;
  if (!table) {
    table = crc32_.table = [];
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
  }
  var crc = 0xFFFFFFFF;
  for (var i = 0; i < bytes.length; i++) crc = table[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

/** 압축 없이(STORE) zip을 만든다. 한글은 mimetype이 맨 앞·무압축이어야 연다. files: [{name, bytes(0~255)}] */
function zipStore_(files) {
  var out = [], central = [], offset = 0;
  var u16 = function (a, v) { a.push(v & 0xFF, (v >>> 8) & 0xFF); };
  var u32 = function (a, v) { a.push(v & 0xFF, (v >>> 8) & 0xFF, (v >>> 16) & 0xFF, (v >>> 24) & 0xFF); };
  files.forEach(function (f) {
    var name = Utilities.newBlob(f.name).getBytes().map(function (b) { return b & 0xFF; });
    var crc = crc32_(f.bytes), size = f.bytes.length, h = [];
    u32(h, 0x04034b50); u16(h, 10); u16(h, 0); u16(h, 0); u16(h, 0); u16(h, 0x21);
    u32(h, crc); u32(h, size); u32(h, size); u16(h, name.length); u16(h, 0);
    var c = [];
    u32(c, 0x02014b50); u16(c, 20); u16(c, 10); u16(c, 0); u16(c, 0); u16(c, 0); u16(c, 0x21);
    u32(c, crc); u32(c, size); u32(c, size); u16(c, name.length); u16(c, 0); u16(c, 0); u16(c, 0); u16(c, 0); u32(c, 0); u32(c, offset);
    Array.prototype.push.apply(central, c.concat(name));
    var part = h.concat(name);
    for (var i = 0; i < part.length; i++) out.push(part[i]);
    for (var j = 0; j < f.bytes.length; j++) out.push(f.bytes[j]);
    offset += part.length + size;
  });
  var e = [];
  u32(e, 0x06054b50); u16(e, 0); u16(e, 0); u16(e, files.length); u16(e, files.length); u32(e, central.length); u32(e, offset); u16(e, 0);
  var all = out.concat(central, e);
  return all.map(function (b) { return b > 127 ? b - 256 : b; });
}

function xmlEsc_(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function wonStr_(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

/** 영수증 한 장을 한글 파일 바이트(부호 있는 byte 배열)로. */
function receiptHwpx_(d) {
  var s = settings_();
  var iss = (d.issuedAt || todayStr_()).split('-');
  var v = {
    SERIAL: d.serial, NAME: d.donor.name, RRN: '', ADDR: d.donor.addr,
    CHURCH: s['단체명'], REGNO: s['고유번호'], CADDR: s['소재지'], LAW: s['근거법령'],
    TOTAL: '총 액  ' + wonStr_(d.total) + '원',
    DATE: iss[0] + '년     ' + (+iss[1]) + '월     ' + (+iss[2]) + '일',
    DONOR: d.donor.name, RECEIVER: s['수령인']
  };
  d.rows.filter(function (r) { return r.amount > 0; }).slice(0, 6).forEach(function (r, i) {
    v['R' + i + 'C'] = '41'; v['R' + i + 'G'] = '금전';
    v['R' + i + 'D'] = d.year + '.1.1~' + d.year + '.12.31';
    v['R' + i + 'N'] = r.group === '십일조' ? '십일조' : r.group + '헌금';
    v['R' + i + 'A'] = wonStr_(r.amount);
  });
  var files = RECEIPT_HWPX_TPL.map(function (f) {
    var blob = Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(f[1]), 'application/x-gzip', 'x.gz'));
    var bytes = blob.getBytes();
    if (f[0] === 'Contents/section0.xml') {
      var xml = blob.getDataAsString('UTF-8').replace(/\{\{([A-Z0-9]+)\}\}/g, function (m, k) { return xmlEsc_(v[k] || ''); });
      bytes = Utilities.newBlob(xml).getBytes();
    }
    return { name: f[0], bytes: bytes.map(function (b) { return b & 0xFF; }) };
  });
  return zipStore_(files);
}

function receiptFolder_(year) {
  var root = DriveApp.getFolderById(settings_()['ROOT_FOLDER_ID']);
  var sub = function (parent, name) { var it = parent.getFoldersByName(name); return it.hasNext() ? it.next() : parent.createFolder(name); };
  return sub(sub(root, '기부금영수증'), String(year) + '년');
}

/** 발급한 영수증을 한글·PDF로 만들어 드라이브 '헌금 자료/기부금영수증/연도' 폴더에 넣고, 내려받을 수 있게 돌려준다. */
function apiSaveReceiptFiles(donorId, year, html) {
  requireFinance_();
  year = String(year);
  var d = receiptData_(donorId, year);
  if (!d.serial) throw new Error('먼저 영수증을 발급해 주세요.');
  var base = year + ' 기부금영수증 ' + d.serial + ' ' + String(d.donor.name || '').replace(/[\\\/:*?"<>|]/g, '');
  var hwpx = Utilities.newBlob(receiptHwpx_(d), 'application/hwp+zip', base + '.hwpx');
  var pdf = Utilities.newBlob(String(html || ''), 'text/html', base + '.html').getAs('application/pdf').setName(base + '.pdf');
  var folder = receiptFolder_(year);
  [base + '.hwpx', base + '.pdf'].forEach(function (n) { var it = folder.getFilesByName(n); while (it.hasNext()) it.next().setTrashed(true); });
  folder.createFile(hwpx); folder.createFile(pdf);
  return { folderUrl: folder.getUrl(),
    files: [{ name: base + '.hwpx', mime: 'application/hwp+zip', base64: Utilities.base64Encode(hwpx.getBytes()) },
            { name: base + '.pdf', mime: 'application/pdf', base64: Utilities.base64Encode(pdf.getBytes()) }] };
}
