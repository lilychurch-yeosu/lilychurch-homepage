/**
 * 백합교회 성도관리 (구글 앱스스크립트, 무료)
 * ------------------------------------------------------------
 * 교적부 · 목장 편성 · 출석 · 새가족 양육 · 심방/상담 기록.
 * 들어오는 길: 홈페이지(lilychurch.or.kr)에 카카오로 로그인 → '성도관리' 버튼.
 *   홈페이지 서버가 10분짜리 확인증을 주고, 이 스크립트가 그 확인증을 홈페이지 서버에 물어 본인을 확인합니다.
 *
 * 권한 (프로젝트 설정 → 스크립트 속성에 카카오 회원번호를 적음, 회원번호는 '홈페이지 회원' 시트 '회원' 탭에 있음)
 *   담임목사(전체)       : 홈페이지 관리자(ADMIN_KAKAO_IDS)면 자동. 심방·상담 기록은 담임만 봅니다.
 *   STAFF_KAKAO_IDS      : 교역자·장로. 성도·출석·새가족·목장을 보고 고침 (심방·상담 기록은 못 봄)
 *   LEADER_KAKAO_IDS     : 목자. '회원번호=목장이름' 을 쉼표로. 예) 1234=필리핀,5678=키르기스
 *                          자기 목장 명단과 출석만 보고 체크합니다.
 *   성도 본인            : 성도 카드의 '카카오' 칸에 회원번호를 넣어 두면, 예배 날 직접 '출석했어요'를 누를 수 있습니다.
 *
 * 설치 (한 번만): 설치 안내 페이지 참고
 *   setup ▶ 실행 → 배포 → 새 배포 → 웹 앱 / 실행: 나 / 액세스: '모든 사용자' → 주소를 홈페이지 관리자 버튼에 연결
 *   ('모든 사용자'여도 홈페이지 카카오 확인증 없이는 아무것도 보이지 않습니다.)
 *
 * 보안 원칙: 시트는 공유하지 않습니다. 성도 정보는 이 시트 밖으로 옮기지 않습니다.
 */

var HOME_API = 'https://script.google.com/macros/s/AKfycbzoL2z5KzB82BGDUBfsk7Uqj3avvmBE4rcd1bfPB_URALEr6yMhpBmdVLU3d4ubzfZC/exec'; // 홈페이지 로그인 서버
var APP_KEY = 'members';

var TABLES = {
  '성도':   ['ID','이름','성별','생년월일','음력','휴대폰','주소','가족','직분','목장','상태','등록일','세례','메모','카카오'],
  '목장':   ['목장','목자','목녀','모임','메모'],
  '출석':   ['날짜','예배','ID','이름','목장','체크'],
  '새가족': ['ID','이름','등록일','인도자','1주','2주','3주','4주','목장배정','메모'],
  '심방':   ['번호','날짜','ID','이름','구분','내용','기도제목','다음할일','완료']
};
var STATUS = ['출석','새가족','장기결석','이명','별세'];
var WORSHIP = ['주일연합예배','수요예배','목장모임'];
var ROLE_NAME = {admin:'담임목사', staff:'교역자·장로', leader:'목자', self:'성도'};

/* ---------- 처음 설정 ---------- */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(TABLES).forEach(function (name) {
    var sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    var head = TABLES[name];
    if (sh.getLastRow() === 0) sh.appendRow(head);
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#f3e6d8');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), head.length).setNumberFormat('@'); // 날짜·전화번호가 바뀌지 않게 '글자'로
  });
  var first = ss.getSheetByName('시트1') || ss.getSheetByName('Sheet1');
  if (first && first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
  return '설정 완료';
}

/* ---------- 들어오기: 홈페이지 확인증 → 이 화면의 출입증 ---------- */
function doGet(e) {
  var t = e && e.parameter && e.parameter.t;
  var who = t ? checkHome_(t) : null;
  var sess = who ? session_(who) : null;
  if (!sess) {
    return HtmlService.createHtmlOutput('<meta name="viewport" content="width=device-width,initial-scale=1"><div style="font:18px/1.7 sans-serif;padding:30px;max-width:520px">' +
      '<h2 style="color:#7a5236">백합교회 성도관리</h2><p>' + (who ? '이 화면을 열 권한이 없습니다. 담임목사님께 문의해 주세요.' :
      '홈페이지에서 카카오로 로그인한 뒤 <b>성도관리</b> 버튼으로 들어와 주세요.') +
      '</p><p><a href="https://lilychurch.or.kr/#admin" target="_top">홈페이지로 가기</a></p></div>').setTitle('백합교회 성도관리');
  }
  var tpl = HtmlService.createTemplateFromFile('Index');
  tpl.boot = JSON.stringify(sess).replace(/</g, '\\u003c');
  return tpl.evaluate().setTitle('백합교회 성도관리').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* 홈페이지 서버에 확인증이 진짜인지 묻기 */
function checkHome_(t) {
  try {
    var url = (props_().getProperty('HOME_API_URL') || HOME_API) + '?action=check&app=' + APP_KEY + '&t=' + encodeURIComponent(t);
    var r = JSON.parse(UrlFetchApp.fetch(url, {muteHttpExceptions: true}).getContentText());
    return r && r.ok ? {id: String(r.id), name: r.name || '', admin: !!r.admin} : null;
  } catch (err) { return null; }
}

/* 역할 정하기 → 서명된 출입증(12시간) */
function session_(who) {
  var role = '', groups = [], mid = '';
  if (who.admin || list_('ADMIN_KAKAO_IDS').indexOf(who.id) >= 0) role = 'admin';
  else if (list_('STAFF_KAKAO_IDS').indexOf(who.id) >= 0) role = 'staff';
  else {
    list_('LEADER_KAKAO_IDS').forEach(function (p) {
      var kv = p.split('='); if (kv[0].trim() === who.id && kv[1]) groups.push(kv[1].trim());
    });
    if (groups.length) role = 'leader';
  }
  var me = read_('성도').filter(function (m) { return m['카카오'] && m['카카오'] === who.id; })[0];
  if (me) mid = me.ID;
  if (!role && mid) role = 'self';
  if (!role) return null;
  var body = {id: who.id, name: who.name, role: role, groups: groups, mid: mid, exp: Date.now() + 12 * 3600 * 1000};
  var enc = Utilities.base64EncodeWebSafe(Utilities.newBlob(JSON.stringify(body)).getBytes());
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(enc, secret_()));
  return {token: enc + '.' + sig, name: who.name, role: role, roleName: ROLE_NAME[role], groups: groups, mid: mid};
}
function auth_(tok, roles) {
  if (!tok || String(tok).indexOf('.') < 0) throw new Error('다시 들어와 주세요 (홈페이지 → 성도관리).');
  var p = String(tok).split('.');
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(p[0], secret_()));
  if (sig !== p[1]) throw new Error('출입증이 맞지 않습니다.');
  var u = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString());
  if (u.exp < Date.now()) throw new Error('시간이 지났습니다. 홈페이지에서 다시 들어와 주세요.');
  if (roles && roles.indexOf(u.role) < 0) throw new Error('이 일을 할 권한이 없습니다.');
  return u;
}
function props_() { return PropertiesService.getScriptProperties(); }
function list_(k) { return (props_().getProperty(k) || '').split(',').map(function (s) { return s.trim(); }).filter(String); }
function secret_() {
  var s = props_().getProperty('SESSION_SECRET');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); props_().setProperty('SESSION_SECRET', s); }
  return s;
}

/* ---------- 시트 읽기·쓰기 도우미 ---------- */
function sheet_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) { setup(); sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name); }
  return sh;
}
function text_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Seoul', 'yyyy-MM-dd');
  return v === null || v === undefined ? '' : String(v).trim();
}
function read_(name) {
  var sh = sheet_(name), last = sh.getLastRow(), head = TABLES[name];
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, head.length).getValues().map(function (r, i) {
    var o = { _row: i + 2 };
    head.forEach(function (h, j) { o[h] = text_(r[j]); });
    return o;
  }).filter(function (o) { return head.some(function (h) { return o[h] !== ''; }); });
}
function rowOf_(name, o) { return TABLES[name].map(function (h) { return o[h] === undefined ? '' : String(o[h]); }); }
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function upsert_(name, key, o) {
  var sh = sheet_(name), rows = read_(name);
  var hit = rows.filter(function (r) { return r[key] === String(o[key]); })[0];
  var vals = [rowOf_(name, o)];
  if (hit) sh.getRange(hit._row, 1, 1, vals[0].length).setValues(vals);
  else sh.getRange(sh.getLastRow() + 1, 1, 1, vals[0].length).setNumberFormat('@').setValues(vals);
}
function writeAll_(name, rows) {
  var sh = sheet_(name), n = TABLES[name].length, last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, n).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, n).setNumberFormat('@')
    .setValues(rows.map(function (r) { return rowOf_(name, r); }));
}
function newId_(prefix) { return prefix + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyMMddHHmmss') + Math.floor(Math.random() * 9000 + 1000); }
function today_() { return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'); }
function strip_(o) { delete o._row; return o; }

/* 이 사람이 볼 수 있는 성도 */
function scope_(u, members) {
  if (u.role === 'admin' || u.role === 'staff') return members;
  if (u.role === 'leader') return members.filter(function (m) { return u.groups.indexOf(m['목장']) >= 0; });
  return members.filter(function (m) { return m.ID === u.mid; });
}

/* ---------- 화면에서 부르는 함수 (첫 인자는 항상 출입증) ---------- */
function loadAll(tok) {
  var u = auth_(tok);
  var all = read_('성도').map(strip_);
  var ms = scope_(u, all), ids = {};
  ms.forEach(function (m) { ids[m.ID] = 1; });
  if (u.role !== 'admin') ms = ms.map(function (m) { var c = Object.assign({}, m); delete c['카카오']; return c; });
  if (u.role === 'self') ms = ms.map(function (m) { return {ID: m.ID, 이름: m['이름'], 목장: m['목장'], 상태: m['상태']}; });
  var groups = read_('목장').map(strip_);
  if (u.role === 'leader' || u.role === 'self') groups = groups.filter(function (g) { return ms.some(function (m) { return m['목장'] === g['목장']; }); });
  return {
    me: {name: u.name, role: u.role, roleName: ROLE_NAME[u.role], groups: u.groups, mid: u.mid},
    members: ms,
    groups: groups,
    newcomers: (u.role === 'admin' || u.role === 'staff') ? read_('새가족').map(strip_) : [],
    visits: u.role === 'admin' ? read_('심방').map(strip_).reverse() : [],
    attendance: read_('출석').map(strip_).filter(function (a) { return ids[a.ID]; }),
    status: STATUS, worship: WORSHIP, today: today_()
  };
}

function saveMember(tok, m) {
  var u = auth_(tok, ['admin', 'staff']);
  if (!m || !String(m['이름'] || '').trim()) throw new Error('이름을 적어 주세요.');
  return withLock_(function () {
    m['이름'] = String(m['이름']).trim();
    var old = m.ID ? read_('성도').filter(function (x) { return x.ID === m.ID; })[0] : null;
    if (u.role !== 'admin') m['카카오'] = old ? old['카카오'] : '';   // 카카오 연결은 담임만
    if (!m.ID) m.ID = newId_('M');
    if (!m['상태']) m['상태'] = '출석';
    if (!m['등록일']) m['등록일'] = today_();
    upsert_('성도', 'ID', m);
    if (m['상태'] === '새가족' && !read_('새가족').some(function (n) { return n.ID === m.ID; })) {
      upsert_('새가족', 'ID', { ID: m.ID, 이름: m['이름'], 등록일: m['등록일'], 목장배정: m['목장'] });
    }
    return m.ID;
  });
}

function saveGroup(tok, g) {
  auth_(tok, ['admin', 'staff']);
  if (!g || !String(g['목장'] || '').trim()) throw new Error('목장 이름을 적어 주세요.');
  return withLock_(function () { upsert_('목장', '목장', g); return true; });
}

/** 출석 저장: 이 사람이 맡은 성도들의 그날·그 예배 기록만 바꿔 씀 (다른 목장 기록은 그대로) */
function saveAttendance(tok, date, kind, ids) {
  var u = auth_(tok, ['admin', 'staff', 'leader']);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('날짜 형식이 맞지 않습니다.');
  if (WORSHIP.indexOf(kind) < 0) throw new Error('예배 이름이 맞지 않습니다.');
  return withLock_(function () {
    var mine = scope_(u, read_('성도')), byId = {};
    mine.forEach(function (m) { byId[m.ID] = m; });
    var old = read_('출석');
    var prev = {};
    old.forEach(function (r) { if (r['날짜'] === date && r['예배'] === kind) prev[r.ID] = r['체크']; });
    var keep = old.filter(function (r) { return !(r['날짜'] === date && r['예배'] === kind && byId[r.ID]); });
    var by = ROLE_NAME[u.role] + ' ' + u.name;
    var n = 0;
    (ids || []).forEach(function (id) {
      var m = byId[id];
      if (m) { keep.push({ 날짜: date, 예배: kind, ID: id, 이름: m['이름'], 목장: m['목장'], 체크: prev[id] || by }); n++; }
    });
    keep.forEach(function (r) { delete r._row; });
    keep.sort(function (a, b) { return a['날짜'] < b['날짜'] ? -1 : a['날짜'] > b['날짜'] ? 1 : 0; });
    writeAll_('출석', keep);
    return n;
  });
}

/** 성도 본인 출석: 오늘 날짜만, 한 번만 */
function checkInSelf(tok, kind) {
  var u = auth_(tok, ['self', 'admin', 'staff', 'leader']);
  if (!u.mid) throw new Error('성도 카드에 카카오 연결이 되어 있지 않습니다. 담임목사님께 말씀해 주세요.');
  if (WORSHIP.indexOf(kind) < 0) throw new Error('예배 이름이 맞지 않습니다.');
  return withLock_(function () {
    var d = today_(), dow = Utilities.formatDate(new Date(), 'Asia/Seoul', 'u'); // 1=월 … 7=일
    if (kind === '주일연합예배' && dow !== '7') throw new Error('주일연합예배 출석은 주일에만 체크할 수 있습니다.');
    if (kind === '수요예배' && dow !== '3') throw new Error('수요예배 출석은 수요일에만 체크할 수 있습니다.');
    var m = read_('성도').filter(function (x) { return x.ID === u.mid; })[0];
    if (!m) throw new Error('성도 카드를 찾지 못했습니다.');
    if (read_('출석').some(function (r) { return r['날짜'] === d && r['예배'] === kind && r.ID === u.mid; })) return d;
    var sh = sheet_('출석'), row = [rowOf_('출석', { 날짜: d, 예배: kind, ID: m.ID, 이름: m['이름'], 목장: m['목장'], 체크: '본인' })];
    sh.getRange(sh.getLastRow() + 1, 1, 1, row[0].length).setNumberFormat('@').setValues(row);
    return d;
  });
}

function saveNewcomer(tok, n) {
  auth_(tok, ['admin', 'staff']);
  return withLock_(function () { upsert_('새가족', 'ID', n); return true; });
}

function saveVisit(tok, v) {
  auth_(tok, ['admin']);
  if (!v || !v.ID) throw new Error('성도를 골라 주세요.');
  return withLock_(function () {
    if (!v['번호']) v['번호'] = newId_('V');
    if (!v['날짜']) v['날짜'] = today_();
    upsert_('심방', '번호', v);
    return v['번호'];
  });
}
