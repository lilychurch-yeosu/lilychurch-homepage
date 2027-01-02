/* 카카오·네이버 로그인 공용 (홈페이지·필사 공통) */
(function(){
  var REDIRECT='https://lilychurch.or.kr/';
  var KEY='lily_auth';
  /* 로그인 정보 저장: '로그인 유지'를 고른 일반 성도만 기기에 오래(60일) 저장.
     관리자이거나 유지하지 않으면 브라우저를 닫을 때 지워지는 임시 저장(세션 쿠키).
     관리자가 '로그인 유지'를 고르면 성경 필사만 열리는 확인증(PK)을 따로 오래 둡니다. 관리 화면은 이것으로 열리지 않습니다 */
  var PK='lily_pilsa';
  function getCk(){var m=document.cookie.match(/(?:^|; )lily_s=([^;]*)/);return m?decodeURIComponent(m[1]):null}
  function setCk(v){document.cookie='lily_s='+(v?encodeURIComponent(v):'')+'; path=/; SameSite=Lax; Secure'+(v?'':'; max-age=0')}
  function save(u,keep){
    var v=JSON.stringify(u);
    if(keep&&!(u.apps&&u.apps.length)&&!u.admin){localStorage.setItem(KEY,v);setCk(null)}
    else{setCk(v);localStorage.removeItem(KEY)}
  }
  function clear(){localStorage.removeItem(KEY);localStorage.removeItem(PK);setCk(null)}
  var A=window.LilyAuth={
    apps:function(){var u=A.user();return u?(u.apps||(u.admin?['finance','mokjang']:[])):[]},
    /* 참여 번호로 들어온 분(only:'pilsa')은 성경 필사 화면에서만 로그인한 것으로 봅니다 */
    user:function(){try{var u=JSON.parse(getCk()||localStorage.getItem(KEY)||localStorage.getItem(PK));return u&&u.token&&(!u.only||location.pathname.indexOf('/'+u.only)===0)?u:null}catch(e){return null}},
    /* 카카오톡이 없는 분: 이름과 참여 번호로 들어오기 */
    codeLogin:function(name,code,keep){return A.api({action:'codeLogin',name:name,code:code}).then(function(r){
      if(r.ok)save({token:r.token,name:r.name,uid:r.uid,only:'pilsa',admin:false,apps:[]},keep);return r})},
    ready:function(){return !!(window.API_URL&&window.KAKAO_JS_KEY)},
    logout:function(){clear();location.reload()},
    api:function(body){
      return fetch(window.API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)})
        .then(function(r){return r.json()});
    },
    get:function(q){return fetch(window.API_URL+'?'+q).then(function(r){return r.json()})},
    /* 네이버 단추를 보일지: 검수가 끝나 열었거나, 시험을 켠 기기 */
    naver:function(){try{return !!(window.NAVER_CLIENT_ID&&(window.NAVER_OPEN||localStorage.getItem('lily_nv')==='1'))}catch(e){return false}},
    /* '로그인 유지'를 안 고르셨으면(공용 컴퓨터) 브라우저에 남은 네이버 계정으로 그냥 들어가지 않게 다시 확인받음 */
    naverGo:function(state){location.href='https://nid.naver.com/oauth2.0/authorize?response_type=code&client_id='+encodeURIComponent(window.NAVER_CLIENT_ID)+'&redirect_uri='+encodeURIComponent(REDIRECT)+'&state='+encodeURIComponent(state)+(state.charAt(0)==='n'&&state.charAt(1)!=='1'?'&auth_type=reauthenticate':'')},
    /* 로그인한 분의 네이버 연결. 이 기기에서 누른 것이 맞는지 돌아왔을 때 확인할 표시를 남김(남이 만든 링크로 연결되지 않게) */
    naverLink:function(){var a=new Uint32Array(4);crypto.getRandomValues(a);var n=Array.from(a,function(x){return x.toString(36)}).join('');
      localStorage.setItem('lily_nlink',n+'.'+Date.now());A.naverGo('L'+n)},
    /* via: 'kakao'·'naver' 는 그 단추만, 없으면 쓸 수 있는 단추 모두 */
    login:function(back,via){
      if(!A.ready()){alert('카카오 로그인은 곧 열립니다. 조금만 기다려 주세요.');return}
      /* 먼저 '이 기기에서 로그인 유지' 선택 창 (휴대폰은 기본 체크, 컴퓨터는 기본 해제) */
      if(!A._asked){if(document.getElementById('lilyAsk'))return;
        var mob=window.matchMedia&&matchMedia('(max-width:760px),(pointer:coarse)').matches;
        var o=document.createElement('div');o.id='lilyAsk';
        o.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px';
        o.innerHTML='<div style="background:#fff;border-radius:14px;max-width:360px;width:100%;padding:24px 22px;color:#3a2a1e;font-size:16px;line-height:1.6;box-shadow:0 10px 30px rgba(0,0,0,.25)">'+
          '<div style="font-size:19px;font-weight:700;margin-bottom:12px">'+(via==='naver'?'네이버로 로그인':A.naver()&&via!=='kakao'?'로그인':'카카오로 로그인')+'</div>'+
          '<label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="lilyKeep" style="appearance:auto;-webkit-appearance:checkbox;display:inline-block;flex:none;width:20px;height:20px;margin-top:3px;accent-color:#5a3e2b"'+(mob?' checked':'')+'>'+
          '<span><b>이 기기에서 로그인 유지</b><br><span style="font-size:14px;color:#7a6a5e">내 휴대폰·내 컴퓨터일 때만 체크하세요. 교회 공용 컴퓨터는 체크하지 마세요. 체크하지 않으면 창을 닫을 때 로그아웃됩니다. 관리자는 성경필사만 유지되고, 관리 화면은 창을 닫으면 로그아웃됩니다.</span></span></label>'+
          '<button id="lilyGo" style="'+(via==='naver'?'display:none;':'')+'margin-top:18px;width:100%;padding:13px;border:0;border-radius:10px;background:#FEE500;color:#191919;font-size:17px;font-weight:700;cursor:pointer">카카오로 로그인</button>'+
          (A.naver()&&via!=='kakao'?'<button id="lilyNv" style="margin-top:'+(via==='naver'?18:10)+'px;width:100%;padding:13px;border:0;border-radius:10px;background:#03C75A;color:#fff;font-size:17px;font-weight:700;cursor:pointer"><span aria-hidden="true" style="font-weight:900;margin-right:8px">N</span>네이버로 로그인</button>':'')+
          '<button id="lilyNo" style="margin-top:8px;width:100%;padding:10px;border:0;background:none;color:#7a6a5e;font-size:15px;cursor:pointer">취소</button></div>';
        document.body.appendChild(o);
        document.getElementById('lilyNo').onclick=function(){o.remove()};
        o.onclick=function(e){if(e.target===o)o.remove()};
        var nv=document.getElementById('lilyNv');
        if(nv)nv.onclick=function(){A.naverGo('n'+(document.getElementById('lilyKeep').checked?'1':'0')+(back||location.pathname+location.search+location.hash))};
        document.getElementById('lilyGo').onclick=function(){
          A._keep=document.getElementById('lilyKeep').checked?'1':'0';o.remove();A._asked=1;A.login(back)};
        return;
      }
      function go(){Kakao.Auth.authorize({redirectUri:REDIRECT,state:'k'+(A._keep||'0')+(back||location.pathname+location.search+location.hash),prompt:'select_account'})}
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
    var u=A.user();if(!u||u.kp||!A.ready()||new URLSearchParams(location.search).get('code'))return;
    A.api({action:'me',token:u.token}).then(function(r){
      if((A.user()||{}).token!==u.token)return; /* 답을 기다리는 사이 로그아웃하셨으면 다시 저장하지 않음 */
      if(!r.ok){if(/로그인/.test(r.error||''))clear();return}
      var apps=r.apps||[],adm=apps.length>0;
      if(!!r.admin!==!!u.admin||r.name!==u.name||String(apps)!==String(u.apps||[])){u.admin=!!r.admin;u.name=r.name;u.apps=apps}
      save(u,!!localStorage.getItem(KEY)); /* 관리자가 되면 자동으로 임시 저장으로 옮김 */
      function upd(){document.body.classList.toggle('isadm',adm);document.querySelectorAll('.unm,.dlog span').forEach(function(x){x.textContent=r.name+'님'});if(window.onAdminApps)window.onAdminApps(apps)}
      if(document.body)upd();else document.addEventListener('DOMContentLoaded',upd);
    }).catch(function(){});
  })();
  /* 카카오·네이버에서 돌아왔을 때 (?code=...&state=...) */
  var q=new URLSearchParams(location.search),code=q.get('code'),st=q.get('state')||'/';
  /* '로그인 유지' 선택은 주소(state)에 실어 옵니다. 카카오톡에 다녀오며 창이 바뀌어도 잊지 않게 */
  var raw=st,km=/^([kn])([01])(\/.*)$/.exec(st),keep=!!km&&km[2]==='1',nv=!!km&&km[1]==='n',ln=/^L[0-9a-z]+$/.test(st);if(km)st=km[3];
  /* 네이버 동의 화면에서 취소하신 경우: 있던 곳으로 */
  if(!code&&q.get('error')&&(nv||ln)){location.replace(ln?'/naver/':/^\/[A-Za-z0-9_\-\/#.]*$/.test(st)&&!/^\/\//.test(st)?st:'/');return}
  /* 네이버 연결하고 돌아오셨을 때 */
  if(code&&ln&&window.API_URL){
    var mk=(localStorage.getItem('lily_nlink')||'').split('.'),me=A.user();localStorage.removeItem('lily_nlink');history.replaceState(null,'',location.pathname);
    var fin=function(e){try{sessionStorage.setItem('lily_nmsg',e||'ok')}catch(x){}location.replace('/naver/')};
    if('L'+mk[0]!==raw||!(Date.now()-mk[1]<6e5))return fin('연결할 때 쓰신 창이 바뀌었거나 시간이 지났습니다. 다시 한 번 눌러 주세요');
    if(!me)return fin('로그인이 끝나 있습니다. 카카오로 로그인하신 뒤 다시 눌러 주세요');
    A.api({action:'naver',op:'link',token:me.token,code:code,state:raw}).then(function(r){fin(r.ok&&r.on?'':r.error||'연결하지 못했습니다')}).catch(function(){fin('로그인 서버에 연결하지 못했습니다')});
    return;
  }
  if(code&&window.API_URL&&sessionStorage.getItem('lily_code')!==code){
    sessionStorage.setItem('lily_code',code);
    /* 서버 확인(2~3초) 동안 '로그인 중' 표시 */
    (function show(){if(!document.body)return document.addEventListener('DOMContentLoaded',show);
      var o=document.createElement('div');o.id='lilyWait';o.setAttribute('role','status');
      o.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(255,255,255,.88);display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;color:#3a2a1e';
      o.textContent=(nv?'네이버':'카카오')+' 로그인 중입니다… 잠시만 기다려 주세요';document.body.appendChild(o)})();
    history.replaceState(null,'',location.pathname+location.hash);
    if(!/^\/[A-Za-z0-9_\-\/#.]*$/.test(st)||/^\/\//.test(st))st='/';
    /* 같은 페이지(주소 # 뒤만 다름)로 돌아가면 브라우저가 새로 고치지 않으므로 직접 새로 고칩니다 */
    var go=function(t){var p=t.split('#')[0]||'/';location.replace(t);if(p===location.pathname)location.reload()};
    A.api(nv?{action:'login',via:'naver',code:code,state:raw}:{action:'login',code:code}).then(function(r){
      /* 처음 오신 분·승인 전인 분은 가입 신청 화면으로. 신청 확인증으로는 로그인되지 않습니다 */
      if(r.wait&&r.join){clear();localStorage.setItem('lily_join',r.join);return location.replace('/join/')}
      if(r.ok){localStorage.removeItem('lily_join');save({token:r.token,name:r.name,admin:!!r.admin,apps:r.apps||[]},keep);
        if(keep&&r.pilsa)localStorage.setItem(PK,JSON.stringify({token:r.pilsa,name:r.name,only:'pilsa',kp:1,admin:false,apps:[]}));else localStorage.removeItem(PK)}
      else alert(r.error||'로그인하지 못했습니다');
      go(st);
    }).catch(function(){alert('로그인 서버에 연결하지 못했습니다');go(st)});
  }
})();
