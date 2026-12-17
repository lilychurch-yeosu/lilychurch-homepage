/**
 * 교회도구 키트 - 성도관리 (구글 시트 + 앱스스크립트, 무료)
 * ------------------------------------------------------------
 * 교적부 · 목장 편성 · 출석 · 새가족 양육 · 심방/상담 기록을 시트 한 개로 합니다.
 * (목장일지와 헌금정리는 키트의 다른 프로그램입니다)
 * 성도 정보는 이 시트(내 구글 계정) 안에만 있습니다. 시트를 다른 사람과 공유하지 마세요.
 *
 * 처음 한 번만
 *   1) 시트 위 메뉴 [교회 도구] → [처음 설정] (권한 허용 창이 뜨면 '허용')
 *   2) '설정' 탭에 교회 이름과 비밀번호를 적습니다.
 *   3) 확장 프로그램 → Apps Script → 배포 → 새 배포 → 웹 앱
 *        실행: 나 / 액세스 권한: 모든 사용자  → 배포 → 나온 주소(…/exec)가 우리 교회 도구 주소입니다.
 *      ('모든 사용자'여도 비밀번호 없이는 아무것도 보이지 않습니다.)
 *
 * 누가 무엇을 보나 (비밀번호로 구분)
 *   담임 비밀번호   : 전부 (심방·상담 기록 포함)
 *   교역자 비밀번호 : 성도·출석·새가족·목장 (심방·상담 기록은 못 봄)
 *   목장 비밀번호   : '목장' 탭의 비밀번호 칸(담임이 정함). 그 목장 명단과 출석만
 */

var VERSION = '2027-01';
var TABLES = {
  '성도':    ['ID','이름','성별','생년월일','음력','휴대폰','주소','가족','직분','목장','상태','등록일','세례','메모'],
  '목장':    ['목장','목자','목녀','모임','비밀번호','메모'],
  '출석':    ['날짜','예배','ID','이름','목장','체크'],
  '새가족':  ['ID','이름','등록일','인도자','1주','2주','3주','4주','목장배정','메모'],
  '심방':    ['번호','날짜','ID','이름','구분','내용','기도제목','다음할일','완료'],
  '설정':    ['항목','값','설명']
};
var DEFAULT_SETTINGS = [
  ['교회 이름', '우리교회', '화면 맨 위에 나오는 이름'],
  ['담임 비밀번호', '', '6자 이상. 전부 볼 수 있습니다. 꼭 바꿔서 적으세요.'],
  ['교역자 비밀번호', '', '6자 이상. 비워 두면 이 역할은 쓰지 않습니다.'],
  ['예배', '주일예배,수요예배', '쉼표로 구분. 목장모임은 자동으로 들어갑니다.'],
  ['직분', '성도,집사,안수집사,권사,장로,목자,목녀,전도사,목사', '쉼표로 구분']
];
var STATUS = ['출석','새가족','장기결석','이명','별세'];
var ROLE_NAME = {admin:'담임', staff:'교역자', leader:'목자'};

/* ---------- 시트 메뉴 ---------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('교회 도구')
    .addItem('처음 설정', 'setupMenu')
    .addItem('웹 앱 주소 보기', 'showUrl')
    .addItem('모두 로그아웃 시키기', 'resetSessions')
    .addToUi();
}
function setupMenu() {
  setup();
  SpreadsheetApp.getUi().alert('설정을 마쳤습니다.\n\n1) 설정 탭에 교회 이름과 비밀번호를 적으세요.\n2) 확장 프로그램 → Apps Script → 배포 → 새 배포 → 웹 앱 (실행: 나, 액세스: 모든 사용자)');
}
function showUrl() {
  var url = '';
  try { url = ScriptApp.getService().getUrl() || ''; } catch (e) {}
  SpreadsheetApp.getUi().alert(url ? '우리 교회 도구 주소:\n\n' + url + '\n\n(새 배포를 할 때마다 주소가 바뀔 수 있습니다. 같은 주소를 쓰려면 "배포 관리 → 연필 → 새 버전"으로 고치세요.)'
    : '아직 웹 앱으로 배포하지 않았습니다. 확장 프로그램 → Apps Script → 배포 → 새 배포 → 웹 앱');
}
function resetSessions() {
  props_().deleteProperty('SESSION_SECRET');
  SpreadsheetApp.getUi().alert('모든 사람이 로그아웃되었습니다. 다시 비밀번호로 들어와야 합니다.');
}

/* ---------- 처음 설정: 탭 만들기 ---------- */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(TABLES).forEach(function (name) {
    var sh = ss.getSheetByName(name);
    var fresh = !sh;
    if (!sh) sh = ss.insertSheet(name);
    var head = TABLES[name];
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#f3e6d8');
    sh.setFrozenRows(1);
    if (fresh) sh.getRange(1, 1, sh.getMaxRows(), head.length).setNumberFormat('@'); // 날짜·전화번호가 바뀌지 않게
    if (name === '설정' && sh.getLastRow() < 2) {
      sh.getRange(2, 1, DEFAULT_SETTINGS.length, 3).setValues(DEFAULT_SETTINGS);
      sh.setColumnWidth(1, 140); sh.setColumnWidth(2, 260); sh.setColumnWidth(3, 380);
    }
  });
  ['시트1', 'Sheet1'].forEach(function (n) {
    var first = ss.getSheetByName(n);
    if (first && first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
  });
  var set = ss.getSheetByName('설정');
  ss.setActiveSheet(set); ss.moveActiveSheet(1);
  return '설정 완료';
}

/* ---------- 설정 읽기 ---------- */
function settings_() {
  var o = {};
  read_('설정').forEach(function (r) { o[r['항목']] = r['값']; });
  return o;
}
function csv_(s) { return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(String); }
function worship_(st) { var w = csv_(st['예배']); if (!w.length) w = ['주일예배']; if (w.indexOf('목장모임') < 0) w.push('목장모임'); return w; }

/* ---------- 들어오기 ---------- */
function doGet() {
  var st = {};
  try { st = settings_(); } catch (e) {}
  var name = st['교회 이름'] || '우리교회';
  var tpl = HtmlService.createTemplateFromFile('Index');
  tpl.church = JSON.stringify(name).replace(/</g, '\\u003c');
  return tpl.evaluate().setTitle(name + ' 성도관리').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function hash_(s) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8)).slice(0, 12);
}
/* 비밀번호 → 역할 찾기 */
function whoIs_(pw) {
  pw = String(pw || '').trim();
  if (pw.length < 4) return null;
  var st = settings_();
  if (st['담임 비밀번호'] && pw === String(st['담임 비밀번호']).trim()) return {role: 'admin', groups: []};
  if (st['교역자 비밀번호'] && pw === String(st['교역자 비밀번호']).trim()) return {role: 'staff', groups: []};
  var gs = read_('목장').filter(function (g) { return g['비밀번호'] && String(g['비밀번호']).trim() === pw; })
    .map(function (g) { return g['목장']; });
  return gs.length ? {role: 'leader', groups: gs} : null;
}

/** 화면의 로그인 버튼 */
function login(pw) {
  var cache = CacheService.getScriptCache();
  var fails = +(cache.get('fails') || 0);
  if (fails >= 15) throw new Error('비밀번호가 여러 번 틀려 15분 동안 잠겼습니다. 잠시 뒤에 다시 해 주세요.');
  var st = settings_();
  if (!st['담임 비밀번호']) throw new Error('아직 비밀번호가 없습니다. 시트의 설정 탭에 담임 비밀번호를 먼저 적어 주세요.');
  var who = whoIs_(pw);
  if (!who) { cache.put('fails', String(fails + 1), 900); throw new Error('비밀번호가 맞지 않습니다.'); }
  var body = {role: who.role, groups: who.groups, pv: hash_(String(pw).trim()), exp: Date.now() + 12 * 3600 * 1000};
  var enc = Utilities.base64EncodeWebSafe(Utilities.newBlob(JSON.stringify(body)).getBytes());
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(enc, secret_()));
  return enc + '.' + sig;
}

/* 출입증 확인 (비밀번호를 바꾸면 그 비밀번호로 받은 출입증은 바로 무효) */
function auth_(tok, roles) {
  if (!tok || String(tok).indexOf('.') < 0) throw new Error('다시 로그인해 주세요.');
  var p = String(tok).split('.');
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(p[0], secret_()));
  if (sig !== p[1]) throw new Error('다시 로그인해 주세요.');
  var u = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p[0])).getDataAsString());
  if (u.exp < Date.now()) throw new Error('시간이 지났습니다. 다시 로그인해 주세요.');
  var st = settings_(), ok = false;
  if (u.role === 'admin') ok = hash_(String(st['담임 비밀번호'] || '').trim()) === u.pv;
  else if (u.role === 'staff') ok = hash_(String(st['교역자 비밀번호'] || '').trim()) === u.pv;
  else if (u.role === 'leader') {
    u.groups = read_('목장').filter(function (g) { return g['비밀번호'] && hash_(String(g['비밀번호']).trim()) === u.pv; })
      .map(function (g) { return g['목장']; });
    ok = u.groups.length > 0;
  }
  if (!ok) throw new Error('비밀번호가 바뀌었습니다. 다시 로그인해 주세요.');
  if (roles && roles.indexOf(u.role) < 0) throw new Error('이 일을 할 권한이 없습니다.');
  return u;
}
function props_() { return PropertiesService.getScriptProperties(); }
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
function rowOf_(name, o) {
  return TABLES[name].map(function (h) {
    return o[h] === undefined || o[h] === null ? '' : String(o[h]);
  });
}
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
  else sh.getRange(sh.getLastRow() + 1, 1, 1, vals[0].length).setValues(vals);
}
function writeAll_(name, rows) {
  var sh = sheet_(name), n = TABLES[name].length, last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, n).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, n).setValues(rows.map(function (r) { return rowOf_(name, r); }));
}
function newId_(prefix) { return prefix + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyMMddHHmmss') + Math.floor(Math.random() * 9000 + 1000); }
function today_() { return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'); }
function now_() { return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm'); }
function strip_(o) { delete o._row; return o; }
function isDate_(d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')); }

/* 이 사람이 볼 수 있는 성도 */
function scope_(u, members) {
  if (u.role === 'admin' || u.role === 'staff') return members;
  return members.filter(function (m) { return u.groups.indexOf(m['목장']) >= 0; });
}

/* ---------- 화면에서 부르는 함수 (첫 인자는 항상 출입증) ---------- */
function loadAll(tok) {
  var u = auth_(tok);
  var st = settings_();
  var all = read_('성도').map(strip_);
  var ms = scope_(u, all), ids = {};
  ms.forEach(function (m) { ids[m.ID] = 1; });
  if (u.role === 'leader') {
    ms = ms.map(function (m) { return {ID: m.ID, 이름: m['이름'], 목장: m['목장'], 상태: m['상태'], 직분: m['직분'], 가족: m['가족']}; });
  }
  var groups = read_('목장').map(function (g) { g = strip_(g); delete g['비밀번호']; return g; });
  if (u.role === 'leader') groups = groups.filter(function (g) { return u.groups.indexOf(g['목장']) >= 0; });
  return {
    me: {role: u.role, roleName: ROLE_NAME[u.role], groups: u.groups},
    church: st['교회 이름'] || '우리교회',
    members: ms,
    groups: groups,
    newcomers: (u.role === 'admin' || u.role === 'staff') ? read_('새가족').map(strip_) : [],
    visits: u.role === 'admin' ? read_('심방').map(strip_).reverse() : [],
    attendance: read_('출석').map(strip_).filter(function (a) { return ids[a.ID]; }),
    roles: csv_(st['직분']),
    status: STATUS, worship: worship_(st), today: today_()
  };
}

function saveMember(tok, m) {
  auth_(tok, ['admin', 'staff']);
  if (!m || !String(m['이름'] || '').trim()) throw new Error('이름을 적어 주세요.');
  return withLock_(function () {
    m['이름'] = String(m['이름']).trim();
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
  var u = auth_(tok, ['admin', 'staff']);
  if (!g || !String(g['목장'] || '').trim()) throw new Error('목장 이름을 적어 주세요.');
  return withLock_(function () {
    var old = read_('목장').filter(function (x) { return x['목장'] === g['목장']; })[0];
    var pw = String(g['비밀번호'] || '').trim();
    if (u.role !== 'admin' || !pw) g['비밀번호'] = old ? old['비밀번호'] : ''; // 비밀번호는 담임만, 비우면 그대로
    else if (pw.length < 4) throw new Error('목장 비밀번호는 4자 이상으로 해 주세요.');
    upsert_('목장', '목장', g);
    return true;
  });
}

/** 출석 저장: 이 사람이 맡은 성도들의 그날·그 예배 기록만 바꿔 씀 */
function saveAttendance(tok, date, kind, ids) {
  var u = auth_(tok, ['admin', 'staff', 'leader']);
  if (!isDate_(date)) throw new Error('날짜 형식이 맞지 않습니다.');
  if (worship_(settings_()).indexOf(kind) < 0) throw new Error('예배 이름이 맞지 않습니다.');
  return withLock_(function () { return writeAttendance_(u, date, kind, ids); });
}
function writeAttendance_(u, date, kind, ids) {
  var mine = scope_(u, read_('성도')), byId = {};
  mine.forEach(function (m) { byId[m.ID] = m; });
  var old = read_('출석'), prev = {};
  old.forEach(function (r) { if (r['날짜'] === date && r['예배'] === kind) prev[r.ID] = r['체크']; });
  var keep = old.filter(function (r) { return !(r['날짜'] === date && r['예배'] === kind && byId[r.ID]); });
  var by = ROLE_NAME[u.role] + (u.role === 'leader' ? '(' + u.groups.join(',') + ')' : '');
  var n = 0;
  (ids || []).forEach(function (id) {
    var m = byId[id];
    if (m) { keep.push({ 날짜: date, 예배: kind, ID: id, 이름: m['이름'], 목장: m['목장'], 체크: prev[id] || by }); n++; }
  });
  keep.forEach(function (r) { delete r._row; });
  keep.sort(function (a, b) { return a['날짜'] < b['날짜'] ? -1 : a['날짜'] > b['날짜'] ? 1 : 0; });
  writeAll_('출석', keep);
  return n;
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
