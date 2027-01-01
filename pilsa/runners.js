/* 달리는 꼬마 여덟 (2027-01). 필사 순위판(race.js)과 홈페이지 첫 화면 맨 아래에서 함께 쓴다. */
window.LilyRunners = (() => {
"use strict";
  const NS = "http://www.w3.org/2000/svg";
  const ink = "#1F424D";
  const skin = "#F0BA93";
  const blush = "#E58E79";
  const cream = "#FFF1D6";
  const stride = 176.8;
  const tau = Math.PI * 2;

  const types = [
    "me","youth","uncle","aunt",
    "elder","grandma","child","girl"
  ];

  const palettes = [
    {hair:"#694536",light:"#865A42",shirt:"#60958D",trim:"#C6DBCA",pants:"#526D70",shoe:"#B96B50",acc:"#BF6049"},
    {hair:"#884936",light:"#A66045",shirt:"#C47960",trim:"#F2C6A0",pants:"#606E72",shoe:"#588983",acc:"#D3A04E"},
    {hair:"#58463C",light:"#755543",shirt:"#D3A354",trim:"#F8DCA3",pants:"#557578",shoe:"#B8674E",acc:"#568C85"},
    {hair:"#7A4B38",light:"#9A6248",shirt:"#70A49A",trim:"#D2E2CA",pants:"#6B6960",shoe:"#C1874C",acc:"#E0A458"},
    {hair:"#80583D",light:"#A5724B",shirt:"#C77559",trim:"#F9CBA6",pants:"#586F73",shoe:"#B87944",acc:"#D5A353"},
    {hair:"#9B543B",light:"#B46949",shirt:"#D1A05B",trim:"#F8DBA4",pants:"#65746E",shoe:"#558B83",acc:"#65968B"},
    {hair:"#664839",light:"#855B3D",shirt:"#699C93",trim:"#D3E3C9",pants:"#586F72",shoe:"#C57955",acc:"#D6A34C"},
    {hair:"#784435",light:"#96543C",shirt:"#C97C62",trim:"#F7CCAB",pants:"#65736D",shoe:"#5C9187",acc:"#D6A451"}
  ];

  function add(parent,tag,attrs){
    const e = document.createElementNS(NS,tag);
    for(const k in attrs)e.setAttribute(k,attrs[k]);
    parent.appendChild(e);
    return e;
  }

  function group(parent){
    return add(parent,"g",{});
  }

  function shape(parent,d,fill){
    return add(parent,"path",{d,fill});
  }

  function line(parent,d,color,width){
    return add(parent,"path",{
      d,fill:"none",stroke:color,
      "stroke-width":width,
      "stroke-linecap":"round",
      "stroke-linejoin":"round"
    });
  }

  function tint(hex,amount){
    const n = parseInt(hex.slice(1),16);
    const rgb = [n>>16,(n>>8)&255,n&255];
    const bg = [247,245,240];
    return "#"+rgb.map((v,i)=>
      Math.round(v+(bg[i]-v)*amount).toString(16).padStart(2,"0")
    ).join("");
  }

  function move(e,v){
    e.setAttribute("transform",v);
  }

  function path(e,v){
    e.setAttribute("d",v);
  }

  function makeLeg(root,p,far){
    const color = far ? tint(p.pants,.27) : p.pants;
    const leg = line(root,"M0 0",color,10.4);
    const shoe = group(root);
    const shoeColor = far ? tint(p.shoe,.23) : p.shoe;
    shape(shoe,
      "M-7 0Q-7-5-3-6L1-6Q3-6 4-3L8-3Q12-3 12 0A4 4 0 0 1 8 4H-3A4 4 0 0 1-7 0Z",
      shoeColor);
    shape(shoe,
      "M-6.96 .6Q-2 1.6 3 1.2Q9 1 11.94 .65A4 4 0 0 1 8 4H-3A4 4 0 0 1-6.96 .6Z",
      far ? "#E9D9BD" : cream);
    return {leg,shoe};
  }

  function shade(hex,amount){
    const n = parseInt(hex.slice(1),16);
    return "#"+[n>>16,(n>>8)&255,n&255].map(v=>
      Math.round(v*(1-amount)).toString(16).padStart(2,"0")
    ).join("");
  }

  function makeArm(root,shirt,far){
    const tone = far ? tint(shirt,.24) : shirt===ink ? "#3A626D" : shade(shirt,.13);
    const arm = line(root,"M0 0",far?tint(skin,.24):skin,8);
    const sleeve = line(root,"M0 0",tone,9.6);
    const hand = add(root,"circle",{r:4.7,fill:far?tint(skin,.24):skin});
    return {arm,sleeve,hand};
  }

  function makeCharacter(type,parentSVG,mine=false){
    let i = typeof type === "number" && Number.isFinite(type)
      ? ((Math.trunc(type)%8)+8)%8
      : types.indexOf(type);
    if(i<0)i=0;

    type = types[i];
    const p = palettes[i];
    const shirt = mine ? ink : p.shirt;
    const trim = mine ? "#ABC8C2" : p.trim;
    const root = group(parentSVG);
    const c = {root,type,mine:!!mine,index:i};

    c.farArm = makeArm(root,shirt,true);
    c.farLeg = makeLeg(root,p,true);
    c.nearLeg = makeLeg(root,p,false);

    c.body = group(root);
    const wide = i===2;
    shape(c.body,wide
      ? "M-9-12C-20-8-23 6-20 13Q-14 19 0 18Q15 18 19 12C20 1 15-10 7-13Z"
      : "M-8-13C-16-10-19 3-17 13Q-12 18 0 18Q11 18 16 12C17 3 13-9 7-13Z",
      shirt);
    shape(c.body,wide
      ? "M-20 9Q-2 15 19 8L19 12Q3 19-20 13Z"
      : "M-17 9Q0 14 16 8L16 12Q1 18-17 13Z",
      trim);
    shape(c.body,
      "M-7-12Q-5-5 2-5Q9-5 10-12L6-14Q2-9-3-14Z",
      trim);

    c.nearArm = makeArm(root,shirt,false);
    c.head = group(root);
    c.follow = group(c.head);

    const hair = p.hair;
    const light = p.light;
    const acc = p.acc;

    switch(i){
      case 0:
        shape(c.follow,
          "M-18-10Q-28-15-38-10L-33-6Q-39-5-43-1Q-30 1-20-4Z",
          acc);
        shape(c.follow,
          "M-19-8Q-30-5-36 5L-30 4L-28 9Q-21 3-17-5Z",
          "#D77B5D");
        break;
      case 1:
        shape(c.follow,
          "M-14-13C-24-23-34-19-37-9C-40-2-35 5-43 11Q-35 15-29 11Q-30 15-34 17C-20 17-15 6-18-3Q-19-8-14-13Z",
          hair);
        shape(c.follow,
          "M-28-18Q-22-19-20-12L-23-6Q-30-8-31-14Z",
          acc);
        break;
      case 2:
        shape(c.follow,
          "M-21-10Q-28-9-28-3Q-27 2-21 0Z",
          hair);
        break;
      case 3:
        shape(c.follow,
          "M-14-22C-21-29-15-37-6-37C4-37 9-29 3-22Q-5-17-14-22Z",
          hair);
        shape(c.follow,
          "M-15-29Q-6-25 4-29L5-22Q-6-18-15-22Z",
          acc);
        break;
      case 4:
        shape(c.follow,
          "M-19-17C-29-18-31-27-25-30C-24-35-17-36-14-32C-7-33-5-26-9-22Q-10-17-19-17Z",
          acc);
        break;
      case 5:
        shape(c.follow,
          "M-18-12C-27-15-32-7-27-1C-34 3-30 12-24 12C-24 19-14 21-11 15Z",
          hair);
        break;
      case 6:
        shape(c.follow,
          "M-13-17Q-19-24-17-31Q-10-29-6-24Q-7-30-3-35Q3-31 3-24Q7-30 13-29Q13-22 8-17Z",
          hair);
        break;
      case 7:
        shape(c.follow,
          "M-19-9C-29-15-37-10-37-1Q-37 6-42 8Q-35 15-27 10Q-23 8-20 2Z M16-10C24-16 32-12 32-4Q32 2 36 5Q30 12 23 7Q19 5 16-1Z",
          hair);
        shape(c.follow,
          "M-29-10Q-25-14-21-10L-22-3Q-28-2-30-6Z M22-11Q27-14 29-9L28-4L23-4Z",
          acc);
        break;
    }

    if(i===5){
      shape(c.head,
        "M-21 10C-29 6-29-2-26-6C-31-13-25-20-19-20C-18-28-8-29-4-25C1-31 11-28 13-23C21-25 27-18 24-12C30-7 26 1 22 3L17 12Z",
        hair);
    }else{
      shape(c.head,
        "M-20 13Q-27 8-26-4C-27-18-16-25-3-25C12-26 24-20 25-7Q27 5 19 11L-9 19Z",
        hair);
    }

    shape(c.head,
      "M-17-10Q-10-19 5-18C17-18 24-12 24-1L24 3Q28 6 25 8L23 9C22 19 14 24 4 24C-7 25-16 21-18 14C-24 15-27 10-25 6Q-23 3-19 5Z",
      skin);

    switch(i){
      case 0:
        shape(c.head,
          "M-21 6Q-28-1-25-13L-34-14Q-30-20-21-20L-29-24Q-19-29-10-25Q-2-30 8-24Q22-23 25-9L24-3Q16-4 13-10Q7-3-2-5Q-8 1-15-2L-17 7Z",
          hair);
        c.extra = group(c.head);
        shape(c.extra,
          "M-25-12Q-5-18 23-13L25-8Q1-12-24-6Z",
          acc);
        shape(c.extra,
          "M-27-12Q-22-15-20-10L-21-6Q-27-4-29-8Z",
          acc);
        break;
      case 1:
        shape(c.head,
          "M-20 7Q-26-6-22-14Q-15-26 2-25Q22-25 25-7L24-3Q14-4 8-13Q1-3-13 0L-16 9Z",
          hair);
        shape(c.head,
          "M-14-18Q-6-24 4-21Q-5-20-12-15Z",
          light);
        break;
      case 2:
        shape(c.head,
          "M-22 6L-25-6Q-17-19-2-18Q17-19 24-6L23-2Q16-1 12-7Q4-1-4-5Q-9 0-15-1L-17 7Z",
          hair);
        c.extra = group(c.head);
        shape(c.extra,
          "M-27-5Q-29-20-16-25Q-5-30 6-26Q19-24 23-12Q1-13-27-5Z",
          acc);
        shape(c.extra,
          "M-4-27Q3-26 8-15L11-14Q8-25 2-27Z M-7-27A3 2.4 0 1 1-1-27Z",
          "#8CB6A4");
        shape(c.extra,
          "M-16-10Q5-17 23-14Q34-13 36-8Q35-5 29-5Q10-9-16-6Z",
          "#41776F");
        break;
      case 3:
        shape(c.head,
          "M-20 6Q-29-8-20-18Q-12-24.5 2-24Q23-23 25-5L24-2Q17 0 12-4Q5 1-2-3Q-8 1-15-1L-17 7Z",
          hair);
        shape(c.head,
          "M-15-14Q-11-21-2-21Q-9-18-12-13Z",
          light);
        break;
      case 4:
        shape(c.head,
          "M-21 6L-25-6Q-16-14-2-11L23-9L24-2Q17 0 12-5Q6 1-1-4Q-8 2-15-1L-17 7Z",
          hair);
        c.extra = group(c.head);
        shape(c.extra,
          "M-27-7C-33-12-29-21-23-22C-23-29-14-31-9-28C-4-33 5-31 8-27C16-30 23-25 23-19C30-17 30-9 25-5Z",
          acc);
        shape(c.extra,
          "M-28-10Q-8-17 24-12Q29-11 28-5L26-2Q-1-6-26 0Q-31-1-28-10Z",
          "#E8B96D");
        shape(c.extra,
          "M-21-10L-20-3L-18-4L-19-11Z M-12-12L-11-5L-9-5L-10-12Z M-3-13L-2-6H0L-1-13Z M6-13L7-6L9-5L8-13Z M15-12L16-5L18-5L17-12Z",
          "#CB9650");
        break;
      case 5:
        shape(c.head,
          "M-21 6C-28 3-27-5-23-8C-29-14-22-21-16-19C-15-27-6-27-2-22C3-28 12-25 13-19C21-23 27-16 24-10C30-3 22 3 17-2Q13 2 8-3C4 3-4 1-5-4C-8 2-14 1-15-2L-17 7Z",
          hair);
        shape(c.head,
          "M-19-15Q-16-21-10-18Q-16-18-17-13Z M-5-19Q0-24 5-19Q0-21-3-17Z M11-15Q16-20 20-14Q16-17 13-13Z",
          light);
        break;
      case 6:
        shape(c.head,
          "M-21 7Q-27-1-25-12L-30-15Q-24-20-18-19Q-11-25-2-24Q22-25 25-6L24-2L16-7L11-2L5-7L-2-2L-8-6L-15 0L-17 8Z",
          hair);
        break;
      case 7:
        shape(c.head,
          "M-21 7Q-29-7-21-17Q-13-26 1-25Q22-25 25-6L24-2Q16-2 12-9Q8-3 2-3L-1-8Q-5-2-14-1L-17 8Z",
          hair);
        shape(c.head,
          "M-16-16Q-9-23-1-21Q-9-19-14-13Z",
          light);
        break;
    }

    shape(c.head,
      "M-11 12A4.6 2.8 0 1 0-1.8 12A4.6 2.8 0 1 0-11 12 M18.2 11A3.2 2.3 0 1 0 24.6 11A3.2 2.3 0 1 0 18.2 11",
      blush);
    shape(c.head,
      "M-2.5 6.5A1.85 2.35 0 1 0 1.2 6.5A1.85 2.35 0 1 0-2.5 6.5 M14.3 5.8A1.75 2.25 0 1 0 17.8 5.8A1.75 2.25 0 1 0 14.3 5.8",
      ink);
    line(c.head,"M6 12Q8.4 14.7 11 11.8","#8C4B3E",1.65);

    drawCharacter(c,0,100,100,0);
    return c;
  }

  /* 왕관. 0은 지금 1위(금색), 1~12는 그달의 우승자(달마다 다른 색, 가운데에 달 숫자). 밑변 가운데가 0,0 */
  const gold = ["#E5A823","#F8D271","#C98A12"];
  const months = ["#3F7FC1","#8A5BB5","#5E9A34","#E0718F","#22805A","#3FA3B5","#35509C","#E0603F","#94643F","#96305F","#4A5560","#C42F3A"];
  const crownAt = [[-1,-22],[0,-22],[-3,-24],[3,-21],[-3,-26],[-3,-24],[0,-24],[0,-22]];   /* 머리 모양마다 얹는 자리 */
  function drawCrown(parent,month,plain){   /* plain: 촘촘히 포갤 때 테두리를 뺀다 */
    const g = group(parent), base = month ? months[month-1] : gold[0];
    const body = month
      ? "M-15 0L-18-14Q-18-16-16-15L-9.5-10.5L-1.3-19Q0-20.5 1.3-19L9.5-10.5L16-15Q18-16 18-14L15 0Q0 3.4-15 0Z"
      : "M-15 0L-18-14Q-18-16-16-15L-8.5-8.5L-1.3-19Q0-20.5 1.3-19L8.5-8.5L16-15Q18-16 18-14L15 0Q0 3.4-15 0Z";
    if(!plain)add(g,"path",{d:body,fill:cream,stroke:cream,"stroke-width":3.4,"stroke-linejoin":"round"});
    shape(g,body,base);
    for(const [x,y] of [[-17,-15.4],[0,-20],[17,-15.4]])add(g,"circle",{cx:x,cy:y,r:2.5,fill:base});
    if(month){
      const t = add(g,"text",{x:0,y:-.6,"text-anchor":"middle",fill:"#fff",
        style:"font:800 12.5px 'Noto Sans KR',sans-serif;letter-spacing:-.04em;fill:#fff"});
      t.textContent = month;
    }else{
      shape(g,"M-15.6-10.6L-8-4.2L0-15.4L2.4-11.9L-6.6-.6Q-11-.9-14.2-1.6Z",gold[1]);
      shape(g,"M-15.9-4.2Q0-.8 15.9-4.2L15 0Q0 3.4-15 0Z",gold[2]);
      for(const [x,y] of [[-8,-1.4],[0,-.9],[8,-1.4]])add(g,"circle",{cx:x,cy:y,r:1.35,fill:cream});
    }
    return g;
  }
  /* list: 머리에 쌓을 왕관들(아래부터 위로). 앞의 것 위에 뒤의 것이 얹혀 달릴 때 탑처럼 흔들린다.
     low면 낮게 포개어 쌓는다(작게 보이는 길 위에서 윗길을 가리지 않게). c.tower는 머리 위로 솟은 높이 */
  function setCrown(c,list,low){
    const key = list.join();
    if((c.crown||"")===key)return;
    if(c.crownShape){c.crownShape.remove();c.crownShape=null;}
    c.crown = key;
    c.tower = 0;
    const n = list.length;
    if(!n)return;
    const [x,y] = crownAt[c.index], size = Math.max(.74,1-.035*(n-1)), step = low ? Math.min(16,46/n) : 16;
    c.crownShape = group(c.head);
    move(c.crownShape,`translate(${x} ${y}) rotate(${-5/n}) scale(${size})`);
    c.crownStep = step;
    c.levels = [];
    let on = c.crownShape;
    list.forEach(m=>{ on = group(on); drawCrown(on,m,low&&n>3); c.levels.push(on); });
    c.tower = ((n-1)*step+15)*size;
  }

  function mix(a,b,t){
    return a+(b-a)*t;
  }

  function cubic(a,b,c,d,t){
    const s=1-t;
    return s*s*s*a+3*s*s*t*b+3*s*t*t*c+t*t*t*d;
  }

  function footPose(t){
    const contact=.22;
    if(t<contact){
      return [12-136*t,100,0];
    }
    if(t<.40){
      const u=(t-contact)/.18;
      return [
        cubic(-17.92,-26.08,-32,-30,u),
        cubic(100,100,86,84,u),
        cubic(0,0,48,58,u)
      ];
    }
    if(t<.62){
      const u=(t-.40)/.22;
      return [
        cubic(-30,-27.56,-18,-8,u),
        cubic(84,81.56,88.5,90,u),
        cubic(58,70.22,45,23,u)
      ];
    }
    if(t<.83){
      const u=(t-.62)/.21;
      return [
        cubic(-8,1.55,20,22,u),
        cubic(90,91.43,90.5,92,u),
        cubic(23,2,-22,-18,u)
      ];
    }
    const u=(t-.83)/.17;
    return [
      cubic(22,23.62,19.7066667,12,u),
      cubic(92,93.21,100,100,u),
      cubic(-18,-14.76,0,0,u)
    ];
  }

  function drawLeg(part,t,hx,hy){
    const f = footPose(t);
    const angle=f[2];
    const rad=angle*Math.PI/180;
    const sn=Math.sin(rad);
    const cs=Math.cos(rad);
    const x=f[0];
    const y=f[1]-4-Math.max(8*sn,-3*sn);
    const ax=x-1.4*cs+2.3*sn;
    const ay=y-1.4*sn-2.3*cs;
    const dx=ax-hx;
    const dy=ay-hy;
    const length=Math.sqrt(dx*dx+dy*dy)||1;
    const bend=3.2+9.4*(.5-.5*Math.cos(tau*(t-.07)));
    const kx=(hx+ax)*.5+dy/length*bend;
    const ky=(hy+ay)*.5-dx/length*bend;
    path(part.leg,`M${hx} ${hy}L${kx} ${ky}L${ax} ${ay}`);
    move(part.shoe,`translate(${x} ${y}) rotate(${angle})`);
  }

  function drawArm(part,t,sx,sy){
    const swing=-Math.cos(tau*(t+.035));
    const upper=(-14+62*swing)*Math.PI/180;
    const lower=upper+(76-14*swing)*Math.PI/180;
    const ex=sx+Math.sin(upper)*11.5;
    const ey=sy+Math.cos(upper)*11.5;
    const fx=ex+Math.sin(lower)*11;
    const fy=ey+Math.cos(lower)*11;
    path(part.arm,`M${sx} ${sy}L${ex} ${ey}L${fx} ${fy}`);
    path(part.sleeve,`M${sx} ${sy}L${ex} ${ey}L${mix(ex,fx,.32)} ${mix(ey,fy,.32)}`);
    part.hand.setAttribute("cx",fx);
    part.hand.setAttribute("cy",fy);
  }

  function drawCharacter(c,x,groundY,height,phase,direction=1){
    const t=phase-Math.floor(phase);
    const opposite=(t+.5)%1;
    const a=tau*t;
    const bounce=.5-.5*Math.cos(2*a-1.13);
    const lag=.5-.5*Math.cos(2*a-2.03);
    const sway=Math.sin(a-.38);
    const scale=height/100;

    move(c.root,`translate(${x} ${groundY}) scale(${direction===-1?-scale:scale} ${scale}) translate(0 -100)`);

    const hipX=-5.2+.9*sway;
    const hipY=74.4-7.4*bounce;
    const bodyX=-2.9+.9*sway;
    const bodyY=60.8-7.9*bounce;
    const bodyScaleY=.925+.115*bounce;
    const bodyScaleX=1.045-.05*bounce;
    const shoulderY=bodyY-5.2*bodyScaleY;

    drawLeg(c.farLeg,opposite,hipX+2,hipY-1);
    drawLeg(c.nearLeg,t,hipX-1.5,hipY);
    drawArm(c.farArm,opposite,bodyX+6.5,shoulderY+2.5);
    drawArm(c.nearArm,t,bodyX-5.5,shoulderY+3);

    move(c.body,`translate(${bodyX} ${bodyY}) rotate(${10+2.4*sway}) scale(${bodyScaleX} ${bodyScaleY})`);

    const headX=5.5+.85*sway;
    const headY=29.6-7.7*bounce-.8*lag;
    const nod=2.3*Math.sin(2*a-1.1)+1.3*sway;
    const headScale=.977+.027*bounce;

    move(c.head,`translate(${headX} ${headY}) rotate(${nod}) scale(${1.017-.017*bounce} ${headScale})`);

    const followAngle=Math.sin(2*a-2.4);
    const slow=Math.sin(a-1.15);
    switch(c.index){
      case 0:
        move(c.follow,`rotate(${14*followAngle+4*slow} -19 -8)`);
        break;
      case 1:
        move(c.follow,`rotate(${21*followAngle+5*slow} -18 -11)`);
        break;
      case 2:
        move(c.follow,`rotate(${2*followAngle} -20 -5)`);
        break;
      case 3:
        move(c.follow,`translate(0 ${1.8*followAngle}) rotate(${5*slow} -7 -19)`);
        break;
      case 4:
        move(c.follow,`rotate(${12*followAngle} -13 -19)`);
        break;
      case 5:
        move(c.follow,`translate(0 ${1.9*followAngle}) rotate(${3*slow} -18 -4)`);
        break;
      case 6:
        move(c.follow,`rotate(${11*followAngle} -3 -19)`);
        break;
      case 7:
        move(c.follow,`translate(0 ${3.4*followAngle}) rotate(${5*slow})`);
        break;
    }
    if(c.crownShape&&c.levels.length>1)c.levels.forEach((e,i)=>{
      if(i)move(e,`translate(0 ${-c.crownStep}) rotate(${(1.5*Math.sin(a-.9-i*.34)+.9*Math.sin(2*a-1.6-i*.5))*Math.min(1,8/c.levels.length)})`);
    });
    if(c.extra){
      const motion=c.index===2?2.4:c.index===4?1.8:.7;
      move(c.extra,`rotate(${motion*followAngle} 0 -7)`);
    }
  }

  return {makeCharacter,drawCharacter,setCrown,drawCrown,stride};
})();
