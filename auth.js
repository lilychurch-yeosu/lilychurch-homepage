/* 카카오 로그인 공용 (홈페이지·필사 공통) */
(function(){
  var REDIRECT='https://lilychurch.or.kr/';
  var KEY='lily_auth';
  var A=window.LilyAuth={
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
      function go(){Kakao.Auth.authorize({redirectUri:REDIRECT,state:back||location.pathname+location.hash})}
      if(window.Kakao&&Kakao.isInitialized())return go();
      var s=document.createElement('script');s.src='https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';s.crossOrigin='anonymous';
      s.onload=function(){Kakao.init(window.KAKAO_JS_KEY);go()};
      s.onerror=function(){alert('카카오 연결에 실패했습니다. 잠시 뒤 다시 눌러 주세요.')};
      document.head.appendChild(s);
    }
  };
  /* 카카오에서 돌아왔을 때 (?code=...&state=...) */
  var q=new URLSearchParams(location.search),code=q.get('code'),st=q.get('state')||'/';
  if(code&&window.API_URL){
    if(!/^\/[A-Za-z0-9_\-\/#.]*$/.test(st))st='/';
    A.api({action:'login',code:code}).then(function(r){
      if(r.ok)localStorage.setItem(KEY,JSON.stringify({token:r.token,name:r.name,admin:!!r.admin}));
      else alert(r.error||'로그인하지 못했습니다');
      location.replace(st);
    }).catch(function(){alert('로그인 서버에 연결하지 못했습니다');location.replace(st)});
  }
})();
