/**
 * 여수백합교회 홈페이지 서버 (구글 앱스스크립트)
 * - 카카오 로그인 확인, 성경 필사 진행률 저장, 게시판(자유게시판·신앙간증·공지 등) 글 저장
 * - 이 스크립트는 '홈페이지 회원' 구글 시트에 붙여서 씁니다 (확장 프로그램 → Apps Script).
 * - 카카오 REST API 키는 목사님이 직접 [프로젝트 설정 → 스크립트 속성]에 KAKAO_REST_KEY 로 넣습니다.
 * - 카카오 콘솔에서 '클라이언트 시크릿'이 켜져 있으면 그 코드도 KAKAO_CLIENT_SECRET 으로 넣습니다(꺼져 있으면 비워 둠).
 *   (코드나 대화에 키를 적지 않습니다.)
 */
var REDIRECT_URI = 'https://lilychurch.or.kr/';
var ADMIN_IDS_PROP = 'ADMIN_KAKAO_IDS'; // 관리자 카카오 회원번호(쉼표로 여러 명). 처음 로그인 후 '회원' 탭에서 확인해 넣습니다.
var FINANCE_IDS_PROP = 'FINANCE_KAKAO_IDS'; // 헌금관리만 여는 분(장로님 등) 카카오 회원번호(쉼표로 여러 명)
var MEMBERS_IDS_PROP = 'MEMBERS_KAKAO_IDS'; // 관리자 탭에서 '성도관리' 버튼을 볼 분(교역자·장로·목자) 카카오 회원번호(쉼표로). 실제 권한은 성도관리 스크립트가 정함
var APPS = {finance:'헌금관리', mokjang:'목장일지 관리', members:'성도관리'};
var BOARDS = ['notice','free','testimony','data','mokdata'];

function props_(){ return PropertiesService.getScriptProperties(); }
function secret_(){
  var p = props_(), s = p.getProperty('SESSION_SECRET');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('SESSION_SECRET', s); }
  return s;
}
function sheet_(name, header){
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); sh.setFrozenRows(1); }
  return sh;
}
function json_(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sign_(id, name){
  var exp = Date.now() + 1000*60*60*24*60; // 60일
  var body = Utilities.base64EncodeWebSafe(Utilities.newBlob(JSON.stringify({id:String(id), name:name, exp:exp})).getBytes());   // 한글 이름이 깨지지 않게 UTF-8로
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(body, secret_()));
  return body + '.' + sig;
}
function verify_(tok){
  if (!tok || tok.indexOf('.') < 0) return null;
  var parts = tok.split('.');
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(parts[0], secret_()));
  if (sig !== parts[1]) return null;
  var u = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString());
  if (u.exp < Date.now()) return null;
  return u;
}
function ids_(prop){ return (props_().getProperty(prop) || '').split(',').map(function(x){return x.trim();}).filter(String); }
function isAdmin_(u){ return !!u && ids_(ADMIN_IDS_PROP).indexOf(String(u.id)) >= 0; }
function isFinance_(u){ return !!u && ids_(FINANCE_IDS_PROP).indexOf(String(u.id)) >= 0; }
/* 이 사람이 열 수 있는 관리 화면: 관리자는 전부, 재정 담당은 헌금관리만 */
function apps_(u){ if (isAdmin_(u)) return Object.keys(APPS); var a = []; if (isFinance_(u)) a.push('finance'); if (!!u && ids_(MEMBERS_IDS_PROP).indexOf(String(u.id)) >= 0) a.push('members'); return a; }
/* 성도관리는 성도 본인 출석 체크도 받으므로 로그인한 누구에게나 확인증을 줌(무엇을 볼지는 성도관리 스크립트가 결정) */
function canTicket_(u, app){ return app === 'members' ? !!u : apps_(u).indexOf(app) >= 0; }

function doGet(e){
  var a = (e.parameter.action || '');
  if (a === 'posts') return json_(listPosts_(e.parameter.board));
  if (a === 'check') return json_(checkTicket_(e.parameter.t, e.parameter.app));   // 헌금관리·목장일지 관리 스크립트가 관리자 확인증을 검사할 때
  return json_({ok:true, msg:'백합교회 홈페이지 서버'});
}

function doPost(e){
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch(err) { return json_({ok:false, error:'요청 형식 오류'}); }
  try {
    if (d.action === 'login') return json_(loginOnce_(d.code));
    var u = verify_(d.token);
    if (!u) return json_({ok:false, error:'다시 로그인해 주세요'});
    if (/\?\?/.test(u.name || '')) u.name = nameOf_(u.id) || u.name;   // 예전 확인증의 깨진 이름 바로잡기
    if (d.action === 'me')           { u.name = nameOf_(u.id) || u.name; return json_({ok:true, name:u.name, admin:isAdmin_(u), apps:apps_(u)}); }
    if (d.action === 'ticket')       return json_(canTicket_(u, d.app) ? {ok:true, ticket:ticket_(u, d.app)} : {ok:false, error:'이 화면을 열 권한이 없습니다'});
    if (d.action === 'progress')     return json_(getProgress_(u));
    if (d.action === 'saveProgress') return json_(saveProgress_(u, d));
    if (d.action === 'addPost')      return json_(addPost_(u, d));
    if (d.action === 'deletePost')   return json_(deletePost_(u, d));
    if (d.action === 'adminStats')   return json_(isAdmin_(u) ? adminStats_() : {ok:false, error:'관리자만 볼 수 있습니다'});
    return json_({ok:false, error:'알 수 없는 요청'});
  } catch(err) {
    return json_({ok:false, error:String(err)});
  }
}

/* 같은 인가 코드가 두 번 들어와도(브라우저가 두 번 보내는 경우) 한 번만 카카오에 묻고 같은 결과를 돌려줍니다 */
function loginOnce_(code){
  code = String(code || '');
  if (!code) return {ok:false, error:'인가 코드가 없습니다'};
  var cache = CacheService.getScriptCache(), key = 'lg_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, code));
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var hit = cache.get(key);
    if (hit) return JSON.parse(hit);
    var r = login_(code);
    if (r.ok) cache.put(key, JSON.stringify(r), 600);
    return r;
  } finally { lock.releaseLock(); }
}
function login_(code){
  var key = props_().getProperty('KAKAO_REST_KEY');
  if (!key) return {ok:false, error:'서버에 카카오 키가 아직 없습니다'};
  var tr = UrlFetchApp.fetch('https://kauth.kakao.com/oauth/token', {
    method:'post', muteHttpExceptions:true,
    payload:(function(){
      var pl = {grant_type:'authorization_code', client_id:key, redirect_uri:REDIRECT_URI, code:code};
      var sec = props_().getProperty('KAKAO_CLIENT_SECRET');   // 카카오 '클라이언트 시크릿'을 켰을 때만 넣습니다
      if (sec) pl.client_secret = sec;
      return pl;
    })()
  });
  var t = JSON.parse(tr.getContentText());
  if (!t.access_token) return {ok:false, error:'카카오 로그인 실패: ' + (t.error_description || t.error || '')};
  var me = JSON.parse(UrlFetchApp.fetch('https://kapi.kakao.com/v2/user/me', {
    headers:{Authorization:'Bearer ' + t.access_token}, muteHttpExceptions:true
  }).getContentText());
  if (!me.id) return {ok:false, error:'회원 정보를 받지 못했습니다'};
  var name = (me.kakao_account && me.kakao_account.profile && me.kakao_account.profile.nickname) ||
             (me.properties && me.properties.nickname) || '성도';
  var sh = sheet_('회원', ['카카오회원번호','이름','처음 가입','마지막 접속']);
  var rows = sh.getDataRange().getValues(), now = new Date(), found = false;
  for (var i = 1; i < rows.length; i++) if (String(rows[i][0]) === String(me.id)) {
    sh.getRange(i+1, 2).setValue(name); sh.getRange(i+1, 4).setValue(now); found = true; break;
  }
  if (!found) sh.appendRow([String(me.id), name, now, now]);
  return {ok:true, token:sign_(me.id, name), name:name, admin:isAdmin_({id:me.id}), apps:apps_({id:me.id})};
}

function nameOf_(id){
  var rows = sheet_('회원', ['카카오회원번호','이름','처음 가입','마지막 접속']).getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) if (String(rows[i][0]) === String(id)) return String(rows[i][1] || '');
  return '';
}

function getProgress_(u){
  var sh = sheet_('필사', ['카카오회원번호','이름','번역','진행(JSON)','마지막 저장']);
  var rows = sh.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) if (String(rows[i][0]) === u.id) {
    return {ok:true, ver:rows[i][2], data:JSON.parse(rows[i][3] || '{}')};
  }
  return {ok:true, ver:'', data:{}};
}
function saveProgress_(u, d){
  var sh = sheet_('필사', ['카카오회원번호','이름','번역','진행(JSON)','마지막 저장']);
  var rows = sh.getDataRange().getValues(), val = JSON.stringify(d.data || {}).slice(0, 45000), now = new Date();
  for (var i = 1; i < rows.length; i++) if (String(rows[i][0]) === u.id) {
    sh.getRange(i+1, 2, 1, 4).setValues([[u.name, d.ver || '', val, now]]); return {ok:true};
  }
  sh.appendRow([u.id, u.name, d.ver || '', val, now]);
  return {ok:true};
}
function adminStats_(){
  var sh = sheet_('필사', ['카카오회원번호','이름','번역','진행(JSON)','마지막 저장']);
  var rows = sh.getDataRange().getValues().slice(1);
  return {ok:true, list:rows.map(function(r){
    var p = {}; try { p = JSON.parse(r[3] || '{}'); } catch(e) {}
    return {name:r[1], ver:r[2], n:p.n || 0, last:r[4]};
  })};
}

function listPosts_(board){
  if (BOARDS.indexOf(board) < 0) return {ok:false, error:'게시판 이름 오류'};
  var sh = sheet_('게시판', ['번호','게시판','이름','카카오회원번호','제목','내용','작성일','숨김']);
  var rows = sh.getDataRange().getValues().slice(1);
  var list = rows.filter(function(r){ return r[1] === board && r[7] !== '예'; })
                 .map(function(r){ return {no:r[0], name:r[2], title:r[4], body:r[5], date:Utilities.formatDate(new Date(r[6]), 'Asia/Seoul', 'yyyy.MM.dd')}; })
                 .reverse();
  return {ok:true, list:list};
}
function addPost_(u, d){
  if (BOARDS.indexOf(d.board) < 0) return {ok:false, error:'게시판 이름 오류'};
  if ((d.board === 'notice' || d.board === 'data' || d.board === 'mokdata') && !isAdmin_(u)) return {ok:false, error:'이 게시판은 목사님만 쓸 수 있습니다'};
  var title = String(d.title || '').trim().slice(0, 100), body = String(d.body || '').trim().slice(0, 5000);
  if (!title || !body) return {ok:false, error:'제목과 내용을 적어 주세요'};
  var sh = sheet_('게시판', ['번호','게시판','이름','카카오회원번호','제목','내용','작성일','숨김']);
  var no = sh.getLastRow();
  sh.appendRow([no, d.board, u.name, u.id, title, body, new Date(), '']);
  return {ok:true};
}
function deletePost_(u, d){
  var sh = sheet_('게시판', ['번호','게시판','이름','카카오회원번호','제목','내용','작성일','숨김']);
  var rows = sh.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) if (String(rows[i][0]) === String(d.no)) {
    if (String(rows[i][3]) !== u.id && !isAdmin_(u)) return {ok:false, error:'본인 글만 지울 수 있습니다'};
    sh.getRange(i+1, 8).setValue('예'); return {ok:true};
  }
  return {ok:false, error:'글을 찾지 못했습니다'};
}

/* ---- 관리자 확인증: 홈페이지 '관리자' 버튼을 누르면 10분짜리 확인증을 주고, 헌금관리 등 다른 스크립트가 ?action=check 로 검사합니다 ---- */
function ticket_(u, app){
  var exp = Date.now() + 1000*60*10;
  var body = Utilities.base64EncodeWebSafe(Utilities.newBlob(JSON.stringify({id:String(u.id), name:u.name, exp:exp, k:'adm', app:app})).getBytes());
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(body, secret_()));
  return body + '.' + sig;
}
function checkTicket_(t, app){
  var u = verify_(t);
  if (!u || u.k !== 'adm') return {ok:false, error:'확인증이 없거나 시간이 지났습니다'};
  if (!app || u.app !== app || !canTicket_(u, app)) return {ok:false, error:'이 화면을 열 권한이 없습니다'};
  return {ok:true, id:u.id, name:u.name, admin:isAdmin_(u), finance:isFinance_(u)};
}
