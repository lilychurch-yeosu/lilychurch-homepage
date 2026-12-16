/* 카카오 로그인 공용 (홈페이지·필사 공통) */
(function(){
  var REDIRECT='https://lilychurch.or.kr/';
  var KEY='lily_auth';
  var A=window.LilyAuth={
    apps:function(){var u=A.user();return u?(u.apps||(u.admin?['finance','mokjang']:[])):[]},
    user:function(){try{var u=JSON.parse(localStorage.getItem(KEY));return u&&u.token?u:null}catch(e){return null}},
    ready:function(){return !!(window.API_URL&&window.KAKAO_JS_KEY)},
    logout:function(){localStorage.removeItem(KEY);location.reload()},
    api:function(body){
      return fetch(window.API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)})
        .then(function(r){return r.json()});
    },
    get:function(q){return fetch(window.API_URL+'?'+q).then(function(r){return r.json()})},
    login:function(back){
      if(!A.ready()){alert('카카오 로그인은 곧 열립니다. 조금만 기다려 주세요.');return}
      function go(){Kakao.Auth.authorize({redirectUri:REDIRECT,state:back||location.pathname+location.hash,prompt:'select_account'})}
      if(window.Kakao&&Kakao.isInitialized())return go();
      var s=document.createElement('script');s.src='https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';s.crossOrigin='anonymous';
      s.onload=function(){Kakao.init(window.KAKAO_JS_KEY);go()};
      s.onerror=function(){alert('카카오 연결에 실패했습니다. 잠시 뒤 다시 눌러 주세요.')};
      document.head.appendChild(s);
    }
  };
  /* 관리 화면(헌금관리 등) 열기: 로그인 서버에서 10분짜리 관리자 확인증을 받아 주소 뒤에 붙여 엽니다 */
  A.openAdmin=function(url,app){
    var u=A.user();
    if(!u||!A.ready()){A.login('/#admin');return}
    var w=window.open('about:blank','_blank');
    A.api({action:'ticket',token:u.token,app:app}).then(function(r){
      if(r.ok){var go=url+(url.indexOf('?')<0?'?':'&')+'t='+encodeURIComponent(r.ticket);if(w)w.location.href=go;else location.href=go}
      else{if(w)w.close();alert(r.error||'관리자만 들어갈 수 있습니다');if(/로그인/.test(r.error||''))A.logout()}
    }).catch(function(){if(w)w.close();alert('로그인 서버에 연결하지 못했습니다')});
  };
  /* 페이지를 열 때 관리자 여부를 서버에서 다시 확인 (관리자로 새로 등록돼도 다시 로그인할 필요 없음) */
  (function(){
    var u=A.user();if(!u||!A.ready()||new URLSearchParams(location.search).get('code'))return;
    A.api({action:'me',token:u.token}).then(function(r){
      if(!r.ok){if(/로그인/.test(r.error||''))localStorage.removeItem(KEY);return}
      var apps=r.apps||[],adm=apps.length>0;
      if(!!r.admin!==!!u.admin||r.name!==u.name||String(apps)!==String(u.apps||[])){u.admin=!!r.admin;u.name=r.name;u.apps=apps;localStorage.setItem(KEY,JSON.stringify(u))}
      function upd(){document.body.classList.toggle('isadm',adm);document.querySelectorAll('.unm,.dlog span').forEach(function(x){x.textContent=r.name+'님'});if(window.onAdminApps)window.onAdminApps(apps)}
      if(document.body)upd();else document.addEventListener('DOMContentLoaded',upd);
    }).catch(function(){});
  })();
  /* 카카오에서 돌아왔을 때 (?code=...&state=...) */
  var q=new URLSearchParams(location.search),code=q.get('code'),st=q.get('state')||'/';
  if(code&&window.API_URL&&sessionStorage.getItem('lily_code')!==code){
    sessionStorage.setItem('lily_code',code);
    /* 서버 확인(2~3초) 동안 '로그인 중' 표시 */
    (function show(){if(!document.body)return document.addEventListener('DOMContentLoaded',show);
      var o=document.createElement('div');o.id='lilyWait';o.setAttribute('role','status');
      o.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(255,255,255,.88);display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;color:#3a2a1e';
      o.textContent='카카오 로그인 중입니다… 잠시만 기다려 주세요';document.body.appendChild(o)})();
    history.replaceState(null,'',location.pathname+location.hash);
    if(!/^\/[A-Za-z0-9_\-\/#.]*$/.test(st))st='/';
    /* 같은 페이지(주소 # 뒤만 다름)로 돌아가면 브라우저가 새로 고치지 않으므로 직접 새로 고칩니다 */
    var go=function(t){var p=t.split('#')[0]||'/';location.replace(t);if(p===location.pathname)location.reload()};
    A.api({action:'login',code:code}).then(function(r){
      if(r.ok)localStorage.setItem(KEY,JSON.stringify({token:r.token,name:r.name,admin:!!r.admin,apps:r.apps||[]}));
      else alert(r.error||'로그인하지 못했습니다');
      go(st);
    }).catch(function(){alert('로그인 서버에 연결하지 못했습니다');go(st)});
  }
})();
