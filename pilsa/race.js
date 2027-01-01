/* 성경 필사 '함께 달리기' 순위판 (2027-01)
   pilsa/index.html 맨 아래에서 불러온다. 진행 기록(D)과 성경 구절 수(P)는 index.html의 것을 쓴다.
   한 절이 한 걸음. 본문마다 쓴 절과 읽은 절 중 큰 값을 센다.
   D.run = {raw: 지금 기록의 걸음, x: '처음부터 다시'로 지워진 걸음, rs: 그때 시각, m: 달, b: 달 첫날의 걸음, k: 고른 캐릭터, n: 지은 이름}
   서버(홈페이지 회원 앱스스크립트)에 action 'race'가 없으면 아무것도 보이지 않는다. */
(() => {
"use strict";

/* ---------- 걸음 세기 ---------- */
const memo = {};
function versesOf(key) {
  if (memo[key] != null) return memo[key];
  const one = s => vcount({s});
  let m = /^f(\d+)-(\d+)$/.exec(key);
  if (m) return memo[key] = one([[+m[1],+m[2],0,0]]);
  m = /^(6m|1y|2y|3y)(\d+)-(\d+)$/.exec(key);
  if (!m) return 0;
  const c = m[1], i = +m[2], k = +m[3];
  if (c === "1y" || c === "2y") {
    const r = (P.mcc[i%365]||[])[k];
    return memo[key] = r ? one(r[1]) : 0;
  }
  const S = seq(), N = LEN[c];
  return memo[key] = one(S.slice(Math.floor(i*S.length/N),Math.floor((i+1)*S.length/N)).map(x => [x[0],x[1],0,0]));
}
function countSteps(d) {
  let sum = 0;
  new Set([d.r,d.f,d.vt,d.rt].flatMap(o => Object.keys(o||{}))).forEach(key => {
    const all = versesOf(key);
    const bit = (key[0] === "f" ? d.f : d.r)[key] || 0;
    sum += bit ? all : Math.min(all,Math.max((d.vt||{})[key]||0,(d.rt||{})[key]||0));
  });
  return sum;
}
const thisMonth = () => ymd(new Date()).slice(0,7);
function tally() {
  const raw = countSteps(D), old = D.run, rs = D.rs||0;
  const run = Object.assign({raw,x:0,rs,m:thisMonth(),b:raw,k:"",n:""},old);
  if (run.rs !== rs) { run.x += Math.max(0,run.raw-raw); run.rs = rs; }   /* 처음부터 다시 해도 달려온 걸음은 남는다 */
  if (run.m !== thisMonth()) { run.b = run.raw+run.x; run.m = thisMonth(); }
  run.raw = raw;
  D.run = run;
  const t = raw+run.x;
  return {t,m:run.m,s:Math.max(0,t-run.b),k:run.k,n:run.n};
}

/* ---------- 화면 ---------- */
const host = document.createElement("section");
host.id = "race";
host.className = "hide";
document.querySelector("main.wrap").after(host);
const root = host.attachShadow({mode:"open"});
root.innerHTML = `<style>
[hidden] { display: none !important; }
:host {
  display: block;
  background: #F7F5F0;
  color-scheme: light;
  --paper: #F7F5F0;
  --ink: #1F424D;
  --quiet: #4D6870;
  --line: rgba(31,66,77,.18);
  --soft: rgba(31,66,77,.065);
  --serif: "Noto Serif KR", "Batang", serif;
  --sans: "Noto Sans KR", "Malgun Gothic", sans-serif;
}
* {
  box-sizing: border-box;
}
.page, dialog {
  color: var(--ink);
  font-family: var(--sans);
  font-size: 1rem;
  line-height: 1.6;
  letter-spacing: -.035em;
  font-synthesis: none;
  -webkit-font-smoothing: antialiased;
  word-break: keep-all;
  overflow-wrap: break-word;
}
button {
  font: inherit;
  letter-spacing: inherit;
  color: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}
button:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 4px;
}
h1,h2,p,figure {
  margin: 0;
}
.page {
  width: min(100% - 48px, 1040px);
  margin-inline: auto;
  padding-block: clamp(28px, 4vw, 52px) 40px;
}
.heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px 12px;
  padding-bottom: 22px;
  border-bottom: 1px solid rgba(31,66,77,.45);
}
h1 {
  font-family: var(--serif);
  font-size: clamp(1.65rem, 3.2vw, 2.375rem);
  font-weight: 700;
  letter-spacing: -.065em;
  line-height: 1.45;
}
.period {
  display: inline-flex;
  align-items: stretch;
  padding: 3px;
  border: 1px solid rgba(31,66,77,.31);
  border-radius: 999px;
}
.period button {
  display: grid;
  place-items: center;
  min-height: 42px;
  min-width: 70px;
  padding: 6px 16px;
  border: 0;
  border-radius: 999px;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.35;
  white-space: nowrap;
  background: transparent;
  transition: background-color .2s ease,color .2s ease;
}
.period button[aria-pressed="true"] {
  background: var(--ink);
  color: var(--paper);
  font-weight: 600;
}
@media (hover:hover) {
  .period button[aria-pressed="false"]:hover {
    background: var(--soft);
  }
}
.board {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(44px, 6.5vw, 90px);
  padding-block: 46px 48px;
}
.journey, .records {
  min-width: 0;
}
.summary {
  text-align: center;
}
.ranking {
  scroll-margin-top: 24px;
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: .65rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  line-height: 1.2;
}
.population {
  font-size: clamp(1.35rem, 2.3vw, 1.75rem);
  font-weight: 500;
  letter-spacing: -.055em;
}
.place {
  display: inline-flex;
  align-items: baseline;
  font-weight: 700;
  font-size: clamp(3.5rem, 6.2vw, 4.75rem);
  letter-spacing: -.07em;
}
.place-unit {
  font-size: .72em;
  margin-left: .07em;
  letter-spacing: -.06em;
}
#rank {
  display: inline-block;
}
.state {
  padding: 72px 0;
  text-align: center;
  font-size: 1.125rem;
}
.encouragement {
  margin-top: 13px;
  font-size: 1.125rem;
  font-weight: 400;
  line-height: 1.65;
}
.encouragement strong {
  font-weight: 700;
}
.near {
  position: relative;
  margin-top: 22px;
}
#near {
  display: block;
  width: 100%;
  height: 236px;
  overflow: hidden;
  color: var(--ink);
}
#near text {
  font-family: var(--sans);
  letter-spacing: -.04em;
  text-anchor: middle;
  fill: var(--quiet);
  font-size: 15px;
}
#near text.who { font-size: 16px; font-weight: 600; fill: var(--ink); }
#pause { right: 0; }
#choose { left: 0; }
#pause, #choose {
  position: absolute;
  top: 0;
  min-height: 44px;
  padding: 6px 2px;
  border: 0;
  background: transparent;
  color: var(--quiet);
  font-size: .9375rem;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.course {
  margin-top: 18px;
}
#track {
  width: 100%;
  display: block;
  overflow: visible;
  color: var(--ink);
}
#track text {
  font-family: var(--sans);
  letter-spacing: -.04em;
}
.road {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.35;
  stroke-opacity: .34;
  stroke-linecap: round;
}
.road-detail {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-opacity: .68;
}
.runner {
  fill: currentColor;
}
.road-word {
  fill: var(--quiet);
  font-size: 15px;
  font-weight: 500;
}
.mine-label {
  fill: var(--ink);
}
.mine-text {
  fill: var(--paper);
  font-size: 16px;
  font-weight: 600;
}
.records {
  align-self: center;
}
.record-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 2px 17px;
}
.record-top h2 {
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -.055em;
}
.my-count {
  display: inline-flex;
  align-items: baseline;
  gap: 0;
  white-space: nowrap;
  font-weight: 500;
  font-size: 1.125rem;
}
#myScore {
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  font-size: 1.8rem;
  line-height: 1.25;
  letter-spacing: -.045em;
}
table {
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
  width: 100%;
  font-size: 1.125rem;
  font-variant-numeric: tabular-nums;
  text-align: left;
  border-top: 1px solid rgba(31,66,77,.45);
}
col:first-child {
  width: 19%;
}
col:last-child {
  width: 37%;
}
th,td {
  padding: 0;
  border-bottom: 1px solid var(--line);
  vertical-align: middle;
}
thead th {
  height: 46px;
  color: var(--quiet);
  font-weight: 400;
  font-size: 1rem;
}
th:first-child,td:first-child {
  text-align: center;
}
th:nth-child(2),td:nth-child(2) {
  padding-left: 6px;
}
th:last-child,td:last-child {
  text-align: right;
  padding-right: 15px;
}
tbody td {
  height: 58px;
  font-weight: 500;
}
tbody td:first-child {
  font-weight: 400;
}
tbody td:last-child {
  white-space: nowrap;
  letter-spacing: -.025em;
}
.person {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 9px;
  padding-block: 9px;
}
.person-name {
  white-space: nowrap;
}
.real-name {
  color: var(--quiet);
  font-size: .9375rem;
  font-weight: 400;
  white-space: nowrap;
}
.me td {
  background: var(--soft);
  font-weight: 700 !important;
}
.me td:first-child {
  box-shadow: inset 3px 0 var(--ink);
}
.me.separate td {
  border-top: 6px solid var(--paper);
}
.me-tag {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  color: var(--paper);
  background: var(--ink);
  border-radius: 50%;
  width: 1.65em;
  height: 1.65em;
  font-size: 1rem;
  line-height: 1;
  font-weight: 500;
}
.unit {
  font-size: 1em;
  margin-left: 0;
}
.notes {
  border-top: 1px solid rgba(31,66,77,.3);
  padding-top: 24px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px 36px;
  color: var(--quiet);
  font-size: 1rem;
  line-height: 1.85;
}
.note-copy p:first-child {
  color: var(--ink);
  font-weight: 500;
  margin-bottom: 4px;
}
.refresh {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  white-space: nowrap;
}
.refresh svg {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
}
#picker {
  width: min(100% - 24px, 520px);
  max-height: calc(100dvh - 24px);
  padding: 24px 20px 20px;
  border: 0;
  border-radius: 20px;
  background: var(--paper);
  color: var(--ink);
}
#picker::backdrop { background: rgba(31,66,77,.45); }
#picker h2 {
  font-family: var(--serif);
  font-size: 1.5rem;
  letter-spacing: -.06em;
  text-align: center;
}
#picker p { margin: 4px 0 16px; text-align: center; color: var(--quiet); }
#choices {
  display: grid;
  grid-template-columns: repeat(4, minmax(0,1fr));
  gap: 8px;
}
#choices button {
  padding: 8px 0 9px;
  border: 1.5px solid var(--line);
  border-radius: 14px;
  background: transparent;
  font-size: 1rem;
  font-weight: 500;
  white-space: nowrap;
}
#choices button[aria-checked="true"] {
  border: 2.5px solid var(--ink);
  background: var(--soft);
  font-weight: 700;
}
#choices svg { display: block; width: 100%; height: 104px; overflow: visible; }
.naming {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
}
.naming label { flex-shrink: 0; font-weight: 600; }
#nick {
  flex: 1;
  min-width: 0;
  height: 50px;
  padding: 0 16px;
  border: 1.5px solid rgba(31,66,77,.45);
  border-radius: 14px;
  background: #fff;
  color: var(--ink);
  font: inherit;
  font-size: 1.125rem;
  font-weight: 600;
}
#nick:focus { outline: 2px solid var(--ink); outline-offset: 1px; }
#picker .hint { margin: 8px 0 0; font-size: .9375rem; }
#done {
  display: block;
  width: 100%;
  min-height: 52px;
  margin-top: 16px;
  border: 0;
  border-radius: 999px;
  background: var(--ink);
  color: var(--paper);
  font-size: 1.125rem;
  font-weight: 600;
}
.sr-only {
  position: absolute;
  padding: 0;
  margin: -1px;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}
@media (min-width: 801px) {
  .summary { text-align: left; }
  .ranking { justify-content: flex-start; }
  .journey {
    padding: 8px 0 4px;
  }
  .course {
    margin-top: 34px;
  }
  .period button {
    min-width: 92px;
    min-height: 44px;
    font-size: 1.0625rem;
  }
}
@media (max-width: 800px) {
  .page {
    max-width: 560px;
    padding-top: 32px;
  }
  .heading {
    padding-bottom: 18px;
  }
  .board {
    display: block;
    padding: 30px 0 0;
  }
  .course {
    margin: 23px 0 27px;
  }
  .record-top {
    padding: 0 3px 14px;
  }
  .record-top h2 {
    font-size: 1.125rem;
  }
  #myScore {
    font-size: 1.625rem;
  }
  .encouragement {
    font-size: 1.0625rem;
    margin-top: 10px;
  }
  tbody td {
    height: 54px;
  }
  thead th {
    height: 43px;
  }
  .notes {
    border-top: none;
    flex-direction: column;
    padding-top: 22px;
    gap: 12px;
    line-height: 1.75;
  }
  .note-copy p:first-child {
    margin-bottom: 7px;
  }
}
@media (max-width: 430px) {
  .period button {
    min-width: 62px;
    padding-inline: 13px;
    min-height: 40px;
  }
  .period {
    padding: 3px;
  }
  .place {
    font-size: 3.5rem;
  }
  table {
    font-size: 1.0625rem;
  }
  .ranking {
    gap: .55rem;
  }
  th:last-child,td:last-child {
    padding-right: 12px;
  }
}
@media (max-width: 365px) {
  .page {
    width: calc(100% - 32px);
  }
  h1 {
    font-size: 1.5rem;
  }
  .period button {
    min-width: 56px;
    padding-inline: 10px;
  }
  .person {
    gap: 5px;
  }
  th:nth-child(2),td:nth-child(2) {
    padding-left: 2px;
  }
  th:last-child,td:last-child {
    padding-right: 8px;
  }
  .population {
    font-size: 1.25rem;
  }
  .place {
    font-size: 3.125rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
</style>
<main class="page">
  <header class="heading">
    <h1>함께 달리기</h1>
    <div class="period" role="group" aria-label="순위 집계 기간">
      <button type="button" data-period="month" aria-pressed="true">이번 달</button>
      <button type="button" data-period="all" aria-pressed="false">전체</button>
    </div>
  </header>

  <p class="state" id="state">달리기를 준비하고 있어요.</p>

  <div class="board" id="board" hidden>
    <section class="journey" aria-label="나의 순위와 함께 달리는 모습">
      <div class="summary" aria-live="polite" aria-atomic="true">
        <div class="ranking">
          <span class="population"><span id="population"></span>명 중</span>
          <strong class="place"><span id="rank"></span><span class="place-unit">위</span></strong>
        </div>
        <p class="encouragement" id="message"></p>
      </div>
      <figure class="near">
        <svg id="near" role="img" aria-label="나와 바로 앞뒤 사람이 함께 달리는 모습"><g id="nearGround"></g><g id="nearPeople"></g></svg>
        <button type="button" id="choose" aria-haspopup="dialog">내 캐릭터 고르기</button>
        <button type="button" id="pause" aria-pressed="false">멈추기</button>
      </figure>
      <figure class="course">
        <svg id="track" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="trackTitle trackDescription">
          <title id="trackTitle">함께 달리는 말씀의 길</title>
          <desc id="trackDescription"></desc>
          <g id="roadLayer" aria-hidden="true"></g>
          <g id="peopleLayer" aria-hidden="true"></g>
          <g id="labelLayer" aria-hidden="true"></g>
        </svg>
      </figure>
    </section>

    <section class="records" aria-labelledby="recordTitle">
      <div class="record-top">
        <h2 id="recordTitle">나의 이번 달 걸음</h2>
        <div class="my-count"><span id="myScore"></span><span>절</span></div>
      </div>
      <table>
        <caption class="sr-only" id="caption">이번 달 앞선 다섯 분과 나의 걸음</caption>
        <colgroup><col><col><col></colgroup>
        <thead>
          <tr>
            <th scope="col">순위</th>
            <th scope="col">이름</th>
            <th scope="col">걸음</th>
          </tr>
        </thead>
        <tbody id="standings"></tbody>
      </table>
    </section>
  </div>

  <footer class="notes">
    <div class="note-copy">
      <p id="periodNote">매달 1일, 다 함께 새로 출발해요.</p>
      <p>한 절을 쓰거나 소리 내어 읽으면 한 걸음이 됩니다.<br>같은 본문을 쓰고 읽어도 한 번만 세어요.</p>
    </div>
    <p class="refresh">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M20 10a8.2 8.2 0 0 0-14.1-4L3.5 8.5M3.5 3.5v5h5"/>
        <path d="M4 14a8.2 8.2 0 0 0 14.1 4l2.4-2.5m0 5v-5h-5"/>
      </svg>
      30초마다 자동 갱신
    </p>
  </footer>
</main>
<dialog id="picker" aria-labelledby="pickTitle">
  <h2 id="pickTitle">내 캐릭터 고르기</h2>
  <p>고르고, 이름도 지어 주세요.</p>
  <div id="choices" role="radiogroup" aria-labelledby="pickTitle"></div>
  <div class="naming">
    <label for="nick">이름</label>
    <input id="nick" type="text" maxlength="6" autocomplete="off" enterkeyhint="done" aria-describedby="nickHint">
  </div>
  <p class="hint" id="nickHint">여섯 글자까지 쓸 수 있어요. 언제든 바꿀 수 있어요.</p>
  <button type="button" id="done">이 모습으로 달리기</button>
</dialog>`;

const board = (hooks => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const svgNS = "http://www.w3.org/2000/svg";
  const $ = id => root.getElementById(id);
  const track = $("track");
  const peopleLayer = $("peopleLayer");
  const roadLayer = $("roadLayer");
  const labelLayer = $("labelLayer");
  const fmt = value => value.toLocaleString("ko-KR");
  const CHOICES = [["me","씽씽이"],["youth","찰랑이"],["uncle","든든이"],["aunt","동글이"],
    ["elder","구름이"],["grandma","몽실이"],["child","쫑긋이"],["girl","깡충이"]];
  let SELF = 0;
  let count = 0;
  const source = { month: [], all: [] };

  let period = "month";
  let current = [];
  let geometry;
  let frame = 0;
  let inMotion = false;
  let resizeFrame = 0;
  let visualWidth = 0;
  let clock = 0;
  let myKind = "me";

  function readRanking(key) {
    const sorted = source[key].map(p => ({...p}))
      .sort((a,b) => b.score - a.score || (b.id===SELF) - (a.id===SELF) || a.id - b.id);
    sorted.forEach((person,index) => {
      person.rank = index && sorted[index-1].score === person.score
        ? sorted[index-1].rank : index+1;
      person.position = index;
    });
    return sorted;
  }

  function svg(tag, attrs = {}, parent) {
    const el = document.createElementNS(svgNS,tag);
    Object.entries(attrs).forEach(([key,value]) => el.setAttribute(key,String(value)));
    if (parent) parent.appendChild(el);
    return el;
  }

  function path(parent,d,attrs = {}) {
    return svg("path",{d,...attrs},parent);
  }

  function updateText(data,animate = false) {
    const me = data.find(p => p.id === SELF);
    const before = data[me.position-1];
    const tied = data.some(p => p.id !== SELF && p.score === me.score);
    const oldRank = $("rank").textContent;

    $("population").textContent = data.length;
    $("rank").textContent = me.rank;
    $("myScore").textContent = fmt(me.score);

    let message;
    if (!me.score) {
      message = period==="month" ? "오늘 <strong>한 절</strong>이면 이번 달 첫걸음이에요." : "<strong>한 절</strong>이면 첫걸음이에요.";
    } else if (tied) {
      message = "같은 걸음으로 함께 달리고 있어요.";
    } else if (!before) {
      message = "오늘도 앞에서 함께 달리고 계세요.";
    } else {
      const remaining = before.score - me.score;
      message = remaining === 1
        ? "<strong>한 절</strong>이면 나란히 달려요."
        : `<strong>${fmt(remaining)}절</strong>만 더 가면 앞선 분과 나란히 달려요.`;
    }

    if ($("message").innerHTML !== message) {
      $("message").innerHTML = message;
    }

    $("trackDescription").textContent =
      `${data.length}명이 한 길을 달리고 있습니다. 나의 순위는 ${me.rank}위이며, ${fmt(me.score)}절을 걸었습니다. 오른쪽 위에 가까울수록 앞선 순위입니다.`;

    $("caption").textContent =
      `${period === "month" ? "이번 달" : "전체"} 앞선 ${Math.min(5,data.length)}명과 나의 걸음`;

    $("recordTitle").textContent = period === "month" ? "나의 이번 달 걸음" : "나의 전체 걸음";

    $("periodNote").textContent = period === "month"
      ? "매달 1일, 다 함께 새로 출발해요."
      : "첫걸음부터 지금까지 쌓아 온 기록이에요.";

    const shown = data.slice(0,5);
    if (!shown.some(p => p.id === SELF)) shown.push(me);

    const body = $("standings");
    const oldPositions = new Map();
    if (animate && !reduceMotion.matches) {
      for (const row of body.rows) {
        oldPositions.set(row.dataset.id,row.getBoundingClientRect().top);
      }
    }

    const fragment = document.createDocumentFragment();

    shown.forEach((p,index) => {
      const row = document.createElement("tr");
      row.dataset.id = p.id;
      const mine = p.id === SELF;
      if (mine) {
        row.className = "me" + (p.position > 5 ? " separate" : "");
        row.setAttribute("aria-current","true");
      }

      const rank = document.createElement("td");
      rank.textContent = p.rank;

      const name = document.createElement("td");
      const person = document.createElement("div");
      person.className = "person";
      const text = document.createElement("span");
      text.className = "person-name";
      text.textContent = p.nick || p.name || "성도";
      person.appendChild(text);

      if (mine) {
        const badge = document.createElement("span");
        badge.className = "me-tag";
        badge.textContent = "나";
        person.appendChild(badge);
      }
      if (p.nick && p.name && p.nick!==p.name) {
        const real = document.createElement("span");
        real.className = "real-name";
        real.textContent = p.name;
        person.appendChild(real);
      }
      name.appendChild(person);

      const score = document.createElement("td");
      score.append(document.createTextNode(fmt(p.score)));
      const unit = document.createElement("span");
      unit.className = "unit";
      unit.textContent = "절";
      score.appendChild(unit);

      row.append(rank,name,score);
      fragment.appendChild(row);
    });

    body.replaceChildren(fragment);

    if (animate && !reduceMotion.matches && typeof $("rank").animate === "function") {
      if (oldRank !== String(me.rank)) {
        $("rank").animate([
          { opacity:.4, transform:"translateY(5px)" },
          { opacity:1, transform:"translateY(0)" }
        ],{duration:280,easing:"ease-out"});
      }
      for (const row of body.rows) {
        const oldTop = oldPositions.get(row.dataset.id);
        if (oldTop === undefined) continue;
        const delta = oldTop - row.getBoundingClientRect().top;
        if (Math.abs(delta) > 2 && Math.abs(delta) < 130) {
          row.animate([
            { transform:`translateY(${delta}px)`,opacity:.6 },
            { transform:"translateY(0)",opacity:1 }
          ],{duration:430,easing:"cubic-bezier(.22,.65,.32,1)"});
        }
      }
    }
  }

  /*
    각 구간의 곡선과 주자의 발 위치가 같은 좌표식을 사용합니다.
    맨 위 오른쪽이 선두이며, 아래쪽에서부터 한 길로 연결됩니다.
  */
  function makeGeometry(width) {
    const broad = width >= 430;
    const single = count<=4;
    const crowded = count>15;
    const perRow = single ? 4 : crowded ? (count>32 ? 10 : 8) : 5;
    const lines = Math.ceil(count/perRow);
    const layout = Array.from({length:lines},(_,i) => Math.floor(count/lines)+(i<count%lines ? 1 : 0));

    const radius = crowded
      ? Math.min(24,width*.062)
      : Math.min(31,width*.077);

    const left = radius + 3;
    const right = width-radius-3;
    const span = right-left;
    const size = single ? (broad ? 54 : 45) :
      !crowded ? (broad ? 40 : 34) :
      Math.min(broad ? 32 : 27,(span-20)/(perRow-1)*.78);

    const rowGap = crowded
      ? (broad ? 84 : 76)
      : (broad ? 96 : 94);

    const wave = single ? 31 : broad ? 10 : 8;
    const firstY = size*1.45+42+wave;
    const height = Math.ceil(firstY+(layout.length-1)*rowGap+30);
    const slots = [];
    const rows = [];

    layout.forEach((amount,i) => {
      const direction = i%2 === 0 ? 1 : -1;
      const baseline = firstY+i*rowGap;
      const row = {amount,direction,baseline};
      rows.push(row);

      const widePadding = single ? .16 :
        !crowded ? (amount<=3 ? .17 : .075) : .035;

      for (let k=0;k<amount;k++) {
        let t = amount===1 ? .5 : k/(amount-1);
        if (!crowded) {
          const offsets = [
            [0,.014,-.014,.013,0],
            [0,-.022,.019,0],
            [0,.018,0]
          ];
          if (k>0 && k<amount-1) t += offsets[i%3][k] || 0;
        } else if (crowded && k>0 && k<amount-1) {
          t += Math.sin((k+i*3)*2.1)*.006;
        }
        const fraction = widePadding+(1-2*widePadding)*t;
        const x = direction===1
          ? right-span*fraction : left+span*fraction;
        slots.push({x,row:i,direction});
      }
    });

    function yAt(rowIndex,x) {
      const row = rows[rowIndex];
      const u = Math.max(0,Math.min(1,(x-left)/span));
      const smooth = u*u*(3-2*u);
      if (single) return row.baseline-wave*smooth;
      return row.baseline-wave*(row.direction===1 ? smooth : 1-smooth);
    }

    slots.forEach(slot => slot.y = yAt(slot.row,slot.x));

    const segments = [];
    const startRow = rows.length-1;
    const startDir = rows[startRow].direction;
    const startX = startDir===1 ? left : right;
    const startY = yAt(startRow,startX);
    const endY = yAt(0,right);
    const lineStart = single ? 4 :
      startDir===1 ? 5 : width-5;

    segments.push(`M ${lineStart} ${startY} L ${startX} ${startY}`);

    for (let i=rows.length-1;i>=0;i--) {
      const direction = rows[i].direction;
      const a = direction===1 ? left : right;
      const b = direction===1 ? right : left;
      const y1 = yAt(i,a);
      const y2 = yAt(i,b);

      segments.push(
        `C ${a+(b-a)/3} ${y1} ${a+(b-a)*2/3} ${y2} ${b} ${y2}`
      );

      if (i>0) {
        const nextY = yAt(i-1,b);
        const bend = direction*radius*1.32;
        segments.push(
          `C ${b+bend} ${y2} ${b+bend} ${nextY} ${b} ${nextY}`
        );
      }
    }

    const finishX = width-12;
    segments.push(`L ${finishX} ${endY}`);

    return {
      width,height,size,slots,rows,left,right,span,wave,radius,
      yAt,d:segments.join(" "),startX:lineStart,startY,finishX,endY
    };
  }

  function drawRoad() {
    const g = geometry;
    track.setAttribute("viewBox",`0 0 ${g.width} ${g.height}`);
    track.style.height = `${g.height}px`;
    roadLayer.replaceChildren();

    path(roadLayer,g.d,{class:"road"});
    svg("circle",{
      cx:g.startX,cy:g.startY,r:3.2,
      fill:"#F7F5F0",stroke:"currentColor",
      "stroke-width":1.35,"stroke-opacity":.6
    },roadLayer);

    svg("circle",{cx:g.finishX,cy:g.endY,r:3.2,fill:"currentColor"},roadLayer);
    const end = svg("text",{x:g.width-1,y:g.endY+22,"text-anchor":"end",class:"road-word"},roadLayer);
    end.textContent = "선두";
    const atLeft = g.startX<g.width/2;
    const begin = svg("text",{x:atLeft ? 1 : g.width-1,y:g.startY+22,
      "text-anchor":atLeft ? "start" : "end",class:"road-word"},roadLayer);
    begin.textContent = "출발";
  }

  const cute = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const PAPER = "#F7F5F0";
  const INK = "#1F424D";
  const SKIN = "#EAC5A8";
  const WHITE = "#FCFBF7";
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;

  const profiles = {
    elder: {
      hair: "#FCFBF7", edge: "#58737A",
      shirt: "#C9AE80", pants: "#49656B",
      shoe: "#49656B", hairStyle: "silver",
      glasses: true, width: 1.02, head: 1.015,
      torso: .98, leg: .98, trim: "collar"
    },
    aunt: {
      hair: "#49656B", edge: "#49656B",
      shirt: "#C79A86", pants: "#4D696F",
      shoe: "#49656B", hairStyle: "bun",
      width: 1.07, head: 1.01,
      torso: 1, leg: .98, trim: "band"
    },
    me: {
      hair: INK, edge: INK,
      shirt: INK, pants: INK,
      shoe: INK, hairStyle: "swoop",
      width: 1, head: 1,
      torso: 1, leg: 1, trim: "double"
    },
    uncle: {
      hair: "#546D73", edge: "#49656B",
      shirt: "#8FA9A4", pants: "#49656B",
      shoe: "#49656B", hairStyle: "crop",
      width: 1.13, head: 1.015,
      torso: 1.04, leg: 1, trim: "pocket"
    },
    youth: {
      hair: "#49656B", edge: "#49656B",
      shirt: "#799795", pants: "#49656B",
      shoe: "#49656B", hairStyle: "pony",
      width: .94, head: .99,
      torso: 1.03, leg: 1.04, trim: "collar"
    },
    child: {
      hair: "#49656B", edge: "#49656B",
      shirt: "#C9AE80", pants: "#49656B",
      shoe: "#49656B", hairStyle: "tuft",
      width: .96, head: 1.075,
      torso: .91, leg: .91, trim: "band"
    },
    girl: {
      hair: "#49656B", edge: "#49656B",
      shirt: "#C79A86", pants: "#49656B",
      shoe: "#49656B", hairStyle: "pony",
      width: .96, head: 1.075,
      torso: .91, leg: .91, trim: "band"
    },
    grandma: {
      hair: "#D2D8D5", edge: "#58737A",
      shirt: "#C79A86", pants: "#49656B",
      shoe: "#49656B", hairStyle: "curl",
      glasses: true, width: 1.04, head: 1.035,
      torso: .96, leg: .96, trim: "collar"
    }
  };

  function node(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      n.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(n);
    return n;
  }

  function group(parent, attrs = {}) {
    return node("g", attrs, parent);
  }

  function path(parent, d, fill, attrs = {}) {
    return node("path", { d, fill, ...attrs }, parent);
  }

  function ellipse(parent, cx, cy, rx, ry, fill, attrs = {}) {
    return node("ellipse", { cx, cy, rx, ry, fill, ...attrs }, parent);
  }

  function circle(parent, cx, cy, r, fill, attrs = {}) {
    return node("circle", { cx, cy, r, fill, ...attrs }, parent);
  }

  function line(parent, d, color, width) {
    return path(parent, d, "none", {
      stroke: color,
      "stroke-width": width,
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    });
  }

  function transform(n, value) {
    n.setAttribute("transform", value);
  }

  function farTone(hex) {
    const far = hex === INK ? .34 : .3;
    return "#"+[1,3,5].map(i => Math.round(parseInt(hex.slice(i,i+2),16)*(1-far)+247*far)
      .toString(16).padStart(2,"0")).join("");
  }
  const wrap = p => ((p % 1) + 1) % 1;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /*
    각 마디는 양 끝이 둥근 닫힌 도형이다.
    큰 쪽과 작은 쪽 반지름을 다르게 하여 부드러운 형태를 만든다.
  */
  function capsule(parent, length, a, b, fill) {
    return path(parent,
      `M ${-a} 0
       A ${a} ${a} 0 0 1 ${a} 0
       L ${b} ${length}
       A ${b} ${b} 0 0 1 ${-b} ${length}
       Z`, fill);
  }

  function segment(parent, a, b, fill) {
    const g = group(parent);
    const shape = capsule(g, 1, a, b, fill);
    return { g, shape, a, b, length: -1 };
  }

  function placeSegment(s, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const angle = Math.atan2(-dx, dy) / DEG;
    transform(s.g, `translate(${x1} ${y1}) rotate(${angle})`);

    if (Math.abs(len - s.length) > .001) {
      const a = s.a, b = s.b;
      s.shape.setAttribute("d",
        `M ${-a} 0
         A ${a} ${a} 0 0 1 ${a} 0
         L ${b} ${len}
         A ${b} ${b} 0 0 1 ${-b} ${len}
         Z`);
      s.length = len;
    }
  }

  function makeShoe(parent, cfg) {
    const g = group(parent);

    path(g,
      "M-5.8-4.6 Q-4.6-6.2-1.8-5.3 L2-4.4" +
      " Q4.1-2 7.4-1.4 L10.3-.8" +
      " Q13.5-.3 13.6 2.7 Q13.8 5.2 10.5 5.8" +
      " Q3.1 6.4-4.5 5.7 Q-7 5.5-7 2.4 Z",
      cfg.shoe);

    path(g,
      "M-6.9 2.4 Q1.6 3.5 13.5 2.1" +
      " Q14 5.5 10.4 6.1 Q2.4 6.8-4.7 6" +
      " Q-7.3 5.6-6.9 2.4Z",
      PAPER);

    line(g, "M-5.9 5.6 Q1.4 6.7 10.7 5.9 Q13.2 5.5 13.4 3.9",
      cfg.shoe, 1.15);
    line(g, "M3.2-2.1 L1.2.2", PAPER, 1.4);
    return g;
  }

  function makeLeg(parent, cfg, back) {
    const g = group(parent);
    const pants = back ? farTone(cfg.pants) : cfg.pants;

    const thigh = segment(g, 7.4 * cfg.width, 5.8 * cfg.width, pants);
    const calf = segment(g, 5.85 * cfg.width, 4.05, pants);
    const sock = segment(g, 4.22, 4.18, PAPER);
    const shoe = makeShoe(g, { ...cfg, shoe: back ? pants : cfg.shoe });

    return { g, thigh, calf, sock, shoe };
  }

  function makeArm(parent, cfg, back) {
    const g = group(parent);
    const sleeveColor = back ? farTone(cfg.shirt) : cfg.shirt;

    const upper = segment(g, 5.35 * cfg.width, 4.55, SKIN);
    const lower = segment(g, 4.65, 3.75, SKIN);
    const hand = group(g);

    ellipse(hand, 0, 0, 4.7, 5.1, SKIN);
    ellipse(hand, 2.8, -1.4, 2.2, 2.7, SKIN);

    const sleeve = segment(g, 6.9 * cfg.width, 5.8 * cfg.width, sleeveColor);

    return { g, upper, lower, hand, sleeve };
  }

  function makeBody(parent, cfg) {
    const g = group(parent);
    const inner = group(g, {
      transform: `scale(${cfg.width} ${cfg.torso})`
    });

    path(inner,
      "M-10.9-4.8 Q-13.1 1.7-8.2 5.4" +
      " Q-.8 9.3 8.9 5 Q12.2 2 11.1-4.7 Z",
      cfg.pants);

    path(inner,
      "M-9.3-28.4 Q-6.6-33.6.7-33.8" +
      " Q9-33.5 11.2-26.8 Q13.1-18.8 12.1-11.6" +
      " L13.4-3 Q4.8.3-5.7-.9 L-13.1-2.5" +
      " Q-11.1-12.6-11.8-19.8 Q-12-24.8-9.3-28.4Z",
      cfg.shirt);

    if (cfg.trim === "double") {
      path(inner,
        "M-11.8-16.8 Q-.1-14.9 12.2-17.2 L12.1-13.8" +
        " Q-.3-11.2-11.6-13.5Z", PAPER);
      path(inner,
        "M-11.6-11.3 Q-.5-9.2 12.2-11.7 L12.5-10.1" +
        " Q-.5-7.6-11.6-9.7Z", PAPER);
    } else if (cfg.trim === "band") {
      path(inner,
        "M-11.8-17.1 Q-.3-15.1 12.2-17.3 L12.2-11.3" +
        " Q-.3-9.1-11.6-11.2Z", PAPER);
    } else if (cfg.trim === "pocket") {
      path(inner,
        "M3-22 L10-22 L10-16.2 Q6.8-13.3 3-16.2Z",
        PAPER);
    } else {
      line(inner, "M-11.9-5.8 Q-.5-3.2 12.8-6.1", PAPER, 1.9);
    }

    path(inner,
      "M-4.1-38.5 L5.4-38.5 L5.8-30.9" +
      " Q1.5-26.4-4-30.7Z", SKIN);
    line(inner, "M-5.5-31.5 Q.2-25.7 6.8-31.6", PAPER, 2.6);

    return g;
  }

  function makeHead(parent, cfg) {
    const g = group(parent);
    const rear = group(g);
    const hairMotion = group(rear);

    const hair = cfg.hair;
    const outline = cfg.edge;
    const style = cfg.hairStyle;
    const silver = style === "silver" || style === "curl";
    const hairAttrs = silver ? {
      stroke: outline,
      "stroke-width": 1.55,
      "stroke-linejoin": "round"
    } : {};

    if (style === "pony") {
      path(hairMotion,
        "M-15-11 Q-22-23-30-16 Q-37-10-35-3" +
        " Q-34 3-42 5 Q-28 12-23 2" +
        " Q-20-4-15-5Z", hair);
      path(hairMotion,
        "M-18-13 Q-23-12-22-5 L-17-4Z", cfg.shirt);
    }

    if (style === "bun") {
      ellipse(hairMotion, -17.3, -16.8, 10, 9.1, hair);
      path(hairMotion,
        "M-25-20 Q-20-25-14-22 Q-11-20-11-17" +
        " Q-15-19-18-16 Q-21-15-25-20Z", hair);
      line(hairMotion, "M-20.8-10.3 Q-17-14-12-14.6", PAPER, 1.8);
    }

    if (style === "curl") {
      circle(hairMotion, -17.7, -12.5, 8.9, hair, hairAttrs);
      circle(hairMotion, -20, -3.5, 7.3, hair, hairAttrs);
    }

    path(rear,
      "M-13 14 Q-23.3 10-23.2-2.8" +
      " Q-23.2-18-9.3-22.3 Q6.6-26.6 16.7-16.5" +
      " Q24.1-10.5 20 2.3 L14 13.4Z",
      hair, hairAttrs);

    if (style === "bun" || style === "pony") {
      path(rear,
        "M-20-4 Q-25 7-19.4 14 Q-15 17.8-8.2 15.7" +
        " L-3.9 6.4Z", hair);
    }

    path(g,
      "M-16.7-3.6 Q-16-17.3-2.5-18.5" +
      " Q12.2-20.1 18.2-9.7 Q20.8-5 20.2-.2" +
      " Q20.4 1.8 22 3.6 Q23.3 5.2 20.4 6.4" +
      " Q19.4 15.4 12.2 18.3 Q4 21.6-5.7 18.2" +
      " Q-15.9 14.6-16.7-3.6Z",
      SKIN);

    ellipse(g, -14.8, 4.7, 5.3, 5.8, SKIN);
    line(g, "M-16.1 3.7 Q-13.2 2.6-13.2 6.4",
      outline, 1.1);

    const fringe = group(g);

    switch (style) {
      case "silver":
        path(fringe,
          "M-20.5 1 Q-24.9-7.7-18.1-16.4" +
          " Q-14.1-22.2-5.7-21.9" +
          " Q1.2-26.6 9.1-21.4" +
          " Q17.7-20.5 21-12.1" +
          " Q15.8-8.6 9.8-11.8" +
          " Q6.5-8.5.7-10.4 Q-3.7-6.6-10.8-7.4" +
          " L-12.4.8 Q-16.5-1.9-20.5 1Z",
          hair, hairAttrs);
        line(fringe, "M-6-17.2 Q.3-20.1 6.7-16.9", "#A4B3B5", 1.45);
        break;

      case "curl":
        path(fringe,
          "M-20 1 Q-26-5-21-12.8" +
          " Q-23.4-19.8-15.6-21.9" +
          " Q-12.2-29-3.8-24.6" +
          " Q2.7-29.5 8.5-23.7" +
          " Q16.9-25.1 18.1-17.3" +
          " Q24.1-13.7 19.2-8.5" +
          " Q13.6-5.9 9.5-10.4" +
          " Q4.7-5.6-.7-10.1" +
          " Q-6.9-5.9-10.9-8.7 L-12.7.6Z",
          hair, hairAttrs);
        break;

      case "bun":
        path(fringe,
          "M-21.1 1.2 Q-25-12.1-14.9-19.7" +
          " Q-3.4-28.6 11.3-21.1 Q19-17.2 21-8.4" +
          " Q13-8.4 6.1-14.2" +
          " Q1.5-7.1-9.9-5.6 L-12.1 2.8" +
          " Q-14.8-.8-21.1 1.2Z", hair);
        break;

      case "crop":
        path(fringe,
          "M-21.4 1 Q-26.4-10.5-16.3-19.8" +
          " Q-8.4-25.7-.8-22.6 L4-25.1 L5.2-22.9" +
          " L11.8-23.4 Q21-20 21-10.4" +
          " Q15.4-8.7 11.1-12.1" +
          " Q6.6-9.1 1-11.9 L-8.9-10.8" +
          " L-11.5 1.3 Q-16.3-1.9-21.4 1Z", hair);
        break;

      case "pony":
        path(fringe,
          "M-21.2 1 Q-26.3-9.2-16.2-18.7" +
          " Q-8.9-26.2 3.5-24.4" +
          " Q16.4-23.5 21.3-10.8" +
          " Q14.3-8.8 8.5-14" +
          " Q-.5-4.6-10.7-5.7 L-12.8 2.1" +
          " Q-16.3-1.1-21.2 1Z", hair);
        break;

      case "tuft":
        path(fringe,
          "M-21.1 1.7 Q-25-8.6-17.9-17.5" +
          " Q-13.6-23.2-4.8-22.7" +
          " Q-8-27.6-13.7-28.5" +
          " Q-3.5-32.2 1.2-24.2" +
          " Q8.7-29.2 15.7-25.6 L10.7-21.8" +
          " Q19.5-19.3 21.8-10.7" +
          " Q16-7.8 10.3-11.2 Q6.7-6.2.5-10.3" +
          " Q-4.9-6.1-9.7-9.7 L-12.4 1.4Z", hair);
        break;

      default:
        path(fringe,
          "M-21.7 1.4 Q-26-6.2-20-15.1" +
          " Q-16-21.3-8.3-22.5" +
          " Q-12.9-25.4-17.3-24.8" +
          " Q-10.1-30.2-1.8-25.2" +
          " Q8.9-28.9 17.3-20" +
          " Q21.5-15.6 22.3-10" +
          " Q15.9-7.3 10.2-12.8" +
          " Q6.8-7.1-.8-9.7" +
          " Q-4.6-5.6-10.5-7.6 L-12.5 2.2" +
          " Q-15.5-1.6-21.7 1.4Z",
          hair);
    }

    const face = group(g);
    const eyeColor = style === "swoop" ? INK : "#34555D";

    ellipse(face, 3.2, 1.8, 1.65, 2.23, eyeColor);
    ellipse(face, 15.4, .65, 1.48, 2.04, eyeColor);

    if (cfg.glasses) {
      circle(face, 3.2, 1.8, 6.55, "none", {
        stroke: outline, "stroke-width": 1.85
      });
      ellipse(face, 15.6, .9, 5.2, 6.05, "none", {
        stroke: outline, "stroke-width": 1.85
      });
      line(face, "M9.6.8 Q10.3-.4 10.8.4", outline, 1.7);
      line(face, "M-3.3.6 L-13.8-.6", outline, 1.75);
    }

    line(face,
      style === "tuft"
        ? "M7.4 10 Q10.2 14.4 14.1 9.4"
        : "M7.9 10.1 Q10.8 13.2 14.1 9.3",
      eyeColor, 1.65);

    return { g, hairMotion, fringe };
  }

  function makeCharacter(type, parentSVG, mine) {
    const keys = Object.keys(profiles);
    if (typeof type === "number") {
      type = keys[((type % keys.length) + keys.length) % keys.length];
    }
    const look = profiles[type] || profiles.me;
    const cfg = mine ? { ...look, shirt: INK, pants: INK, shoe: INK, trim: "double" } : look;
    const root = group(parentSVG, {
      "data-character": type,
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    });

    const backArm = makeArm(root, cfg, true);
    const backLeg = makeLeg(root, cfg, true);
    const frontLeg = makeLeg(root, cfg, false);
    const body = makeBody(root, cfg);
    const head = makeHead(root, cfg);
    const frontArm = makeArm(root, cfg, false);

    return {
      root, cfg, type, backArm, backLeg, frontLeg,
      body, head, frontArm
    };
  }

  /*
    발목의 한 바퀴 궤적.
    0 ~ .32는 지면을 뒤로 미는 구간이다.
    .32 ~ .50, .82 ~ 1에는 두 발이 모두 공중에 있다.
    각 행은 주기, 가로 위치, 지면에서 들어 올린 높이, 신발 각도이다.
  */
  const steps = [
    [0,    16,   0,   0],
    [.08,   6,   0,   0],
    [.16,  -4,   0,   0],
    [.24, -14,   0,   0],
    [.32, -24,   0,   0],
    [.38, -31,   7,  24],
    [.45, -35,  16,  45],
    [.53, -32,  25,  63],
    [.61, -23,  29,  70],
    [.69, -10,  27,  59],
    [.76,   3,  22,  43],
    [.83,  17,  16,  23],
    [.89,  26,  10,   5],
    [.94,  24,   5,  -7],
    [1,    16,   0,   0]
  ];

  function sampleStep(phase) {
    const t = wrap(phase);
    if (t <= .32) return [16 - 125 * t, 0, 0];

    let i = 4;
    while (i < steps.length - 2 && t > steps[i + 1][0]) i++;

    const a = steps[i];
    const b = steps[i + 1];
    const pre = steps[i - 1];
    const post = steps[i + 2] || [1.08, 6, 0, 0];
    const dt = b[0] - a[0];
    const u = (t - a[0]) / dt;
    const u2 = u * u, u3 = u2 * u;

    return [1, 2, 3].map(k => {
      let m0 = (b[k] - pre[k]) / (b[0] - pre[0]);
      let m1 = (post[k] - a[k]) / (post[0] - a[0]);

      if (i === 4 && k !== 1) m0 = 0;
      if (i === steps.length - 2 && k !== 1) m1 = 0;
      if (i === steps.length - 2 && k === 1) m1 = -125;

      const value =
        (2 * u3 - 3 * u2 + 1) * a[k] +
        (u3 - 2 * u2 + u) * dt * m0 +
        (-2 * u3 + 3 * u2) * b[k] +
        (u3 - u2) * dt * m1;

      return k === 2 ? Math.max(0, value) : value;
    });
  }

  /*
    두 마디 역운동학.
    무릎을 항상 진행 방향 쪽 해로 고정하여 뒤로 꺾이지 않게 한다.
  */
  function kneePoint(hx, hy, ax, ay, length) {
    const dx = ax - hx, dy = ay - hy;
    const d = Math.max(.001, Math.hypot(dx, dy));
    const effective = Math.max(length, d * .50015);
    const offset = Math.sqrt(Math.max(0,
      effective * effective - d * d * .25));

    return [
      (hx + ax) * .5 + dy / d * offset,
      (hy + ay) * .5 - dx / d * offset
    ];
  }

  /*
    신발의 가장 낮은 지점이 바닥을 넘지 않게 하는 여유 높이.
  */
  function shoeClearance(angle) {
    const a = angle * DEG;
    const s = Math.sin(a), c = Math.cos(a);
    return Math.max(
      6.85,
      13.95 * s + 6.85 * c,
      -7.4 * s + 6.85 * c
    );
  }

  function drawLeg(leg, cfg, phase, hx, hy) {
    const [footX, lift, angle] = sampleStep(phase);
    const ax = footX * cfg.leg;
    const ay = -shoeClearance(angle) - lift * cfg.leg;
    const [kx, ky] = kneePoint(hx, hy, ax, ay, 25.3 * cfg.leg);

    placeSegment(leg.thigh, hx, hy, kx, ky);
    placeSegment(leg.calf, kx, ky, ax, ay);

    const sx = mix(kx, ax, .75);
    const sy = mix(ky, ay, .75);
    placeSegment(leg.sock, sx, sy, ax, ay);

    transform(leg.shoe, `translate(${ax} ${ay}) rotate(${angle})`);
  }

  function drawArm(arm, cfg, phase, sx, sy) {
    /*
      같은 쪽 다리가 앞으로 올 때 팔은 뒤로 간다.
      아래쪽 수직선을 기준으로 위팔과 아래팔의 각도를 정한다.
    */
    const swing = Math.sin(TAU * (phase - .165));
    const upperAngle = (-22 + 65 * swing) * DEG;
    const bend = (88 + 13 * swing) * DEG;
    const lowerAngle = upperAngle + bend;

    const upperLength = 17.6 * cfg.torso;
    const lowerLength = 16.4 * cfg.torso;

    const ex = sx + Math.sin(upperAngle) * upperLength;
    const ey = sy + Math.cos(upperAngle) * upperLength;
    const wx = ex + Math.sin(lowerAngle) * lowerLength;
    const wy = ey + Math.cos(lowerAngle) * lowerLength;

    placeSegment(arm.upper, sx, sy, ex, ey);
    placeSegment(arm.lower, ex, ey, wx, wy);

    placeSegment(arm.sleeve, sx, sy,
      mix(sx, ex, .49), mix(sy, ey, .49));


    transform(arm.hand,
      `translate(${wx} ${wy}) rotate(${-lowerAngle / DEG})`);
  }

  function drawCharacter(character, x, floorY, height, phase, direction = 1) {
    const c = character;
    const cfg = c.cfg;
    const p = wrap(phase);
    const scale = height / 130;
    const dir = direction < 0 ? -1 : 1;

    const half = (p * 2) % 1;
    const jump = half > .64 ? Math.sin((half - .64) / .36 * Math.PI) * 9 * scale : 0;
    transform(c.root,
      `translate(${x} ${floorY - jump}) scale(${scale * dir} ${scale})`);

    const bounce = -Math.cos(2 * TAU * (p - .145));
    const flight = (bounce + 1) * .5;
    const hipY = -(6.85 + (38.3 + 8.05 * flight) * cfg.leg);
    const hipX = -1.7 + .8 * Math.sin(2 * TAU * (p - .06));

    const lean = 15.5 + 2.9 * Math.sin(2 * TAU * (p - .10));
    const rad = lean * DEG;
    const stretchY = 1 + bounce * .033;
    const stretchX = 1 - bounce * .024;

    const bodyPoint = (lx, ly) => {
      const tx = lx * stretchX;
      const ty = ly * stretchY * cfg.torso;
      return [
        hipX + tx * Math.cos(rad) - ty * Math.sin(rad),
        hipY + tx * Math.sin(rad) + ty * Math.cos(rad)
      ];
    };

    drawLeg(c.backLeg, cfg, p + .5, hipX + 1.3, hipY - .4);
    drawLeg(c.frontLeg, cfg, p, hipX - 1.3, hipY + .15);

    transform(c.body,
      `translate(${hipX} ${hipY}) rotate(${lean}) scale(${stretchX} ${stretchY})`);

    const [farX, farY] = bodyPoint(3.9, -25.8);
    const [nearX, nearY] = bodyPoint(-4.1, -25.3);

    drawArm(c.backArm, cfg, p + .5, farX, farY);
    drawArm(c.frontArm, cfg, p, nearX, nearY);

    const [neckX, neckY] = bodyPoint(.3, -32.2);
    const lag = Math.sin(2 * TAU * (p - .075));
    const headX = neckX + 4.3 + lag * .8;
    const headY = neckY - 15.3 * cfg.head
      + 1.1 * Math.sin(2 * TAU * (p - .15));

    const headAngle = -3.2 + 2.8 * Math.sin(2 * TAU * (p - .16));
    const headScaleX = cfg.head * (1 - .012 * bounce);
    const headScaleY = cfg.head * (1 + .012 * bounce);

    transform(c.head.g,
      `translate(${headX} ${headY}) rotate(${headAngle}) scale(${headScaleX} ${headScaleY})`);

    const hairLag = Math.sin(2 * TAU * (p - .23));
    const hairSwing = cfg.hairStyle === "pony" ? 15.5 : 5.2;
    transform(c.head.hairMotion,
      `rotate(${hairSwing * hairLag} -15 -9) translate(0 ${hairLag * 1.15})`);

    transform(c.head.fringe,
      `rotate(${hairLag * 1.6} -6 -10) translate(0 ${hairLag * .5})`);
  }

  return { makeCharacter, drawCharacter };
  })();

  const kinds = ["uncle","grandma","youth","me","elder","child","aunt","girl"];
  const heights = {elder:.98,grandma:.95,child:.88,girl:.88,aunt:.96,uncle:1.02,youth:1,me:1.05};

  function makeRunner(person,parent = peopleLayer) {
    const mine = person.id===SELF;
    const kind = person.kind || kinds[person.id%kinds.length];
    const character = cute.makeCharacter(kind,parent,mine);
    character.root.setAttribute("data-runner",person.id);
    return {id:person.id,mine,kind,character,root:character.root};
  }

  const runners = new Map();
  const label = svg("g",{},labelLayer);
  path(label,
    "M -15 -12 A 12 12 0 0 1 -3 -24 H 3 A 12 12 0 0 1 15 -12 A 12 12 0 0 1 4 0 L 0 4 L -4 0 A 12 12 0 0 1 -15 -12 Z",
    {class:"mine-label"});
  const labelText = svg("text",{
    x:0,y:-6.4,"text-anchor":"middle",class:"mine-text"
  },label);
  labelText.textContent = "나";

  function drawPerson(runner,position,phase = stepOf(runner.id),size = geometry.size*1.3) {
    const tall = size*heights[runner.kind]*(runner.mine ? 1.06 : 1);
    cute.drawCharacter(runner.character,position.x,position.y,tall,
      phase/(Math.PI*2),position.direction);
    if (runner.mine && !runner.near) {
      const labelX = Math.min(geometry.width-16,Math.max(16,position.x+position.direction*3));
      label.setAttribute("transform",`translate(${labelX} ${position.y-tall-9})`);
    }
  }

  function createPeople(data) {
    runners.clear();
    peopleLayer.replaceChildren();
    data.forEach(person => {
      const runner = makeRunner(person);
      runners.set(person.id,runner);
    });
    peopleLayer.appendChild(runners.get(SELF).root);
  }

  function displayPositions(data) {
    data.forEach((person,index) => {
      drawPerson(runners.get(person.id),geometry.slots[index]);
    });
  }

  function drawLayout() {
    const width = track.getBoundingClientRect().width;
    if (!width) return;
    visualWidth = width;
    geometry = makeGeometry(width);
    drawRoad();
    if (!runners.size) createPeople(current);
    displayPositions(current);
  }

  function stopAnimation() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    inMotion = false;
  }

  const smooth = t => t*t*(3-2*t);

  function betweenSlots(fromIndex,toIndex,progress) {
    const from = geometry.slots[fromIndex];
    const to = geometry.slots[toIndex];

    if (fromIndex===toIndex) return {...to};

    const step = toIndex>fromIndex ? 1 : -1;
    const total = Math.abs(toIndex-fromIndex);
    const floating = Math.min(total-.000001,progress*total);
    const part = Math.floor(floating);
    const t = floating-part;
    const a = geometry.slots[fromIndex+part*step];
    const b = geometry.slots[fromIndex+(part+1)*step];

    if (a.row===b.row) {
      const x = a.x+(b.x-a.x)*t;
      return {
        x,y:geometry.yAt(a.row,x),
        direction:a.direction
      };
    }

    const upper = a.row<b.row ? a : b;
    const lower = a.row>b.row ? a : b;
    const side = lower.direction;
    const edge = side===1 ? geometry.right : geometry.left;
    const lowY = geometry.yAt(lower.row,edge);
    const highY = geometry.yAt(upper.row,edge);
    const bend = side*geometry.radius*1.32;
    const q = a===lower ? t : 1-t;

    if (q<.23) {
      const u = q/.23;
      const x = lower.x+(edge-lower.x)*u;
      return {x,y:geometry.yAt(lower.row,x),direction:lower.direction};
    }
    if (q>.77) {
      const u = (q-.77)/.23;
      const x = edge+(upper.x-edge)*u;
      return {x,y:geometry.yAt(upper.row,x),direction:upper.direction};
    }

    const u = (q-.23)/.54;
    return {
      x:edge+3*bend*u*(1-u),
      y:lowY+(highY-lowY)*smooth(u),
      direction:u<.5 ? lower.direction : upper.direction
    };
  }

  function render(next,reason = "refresh") {
    stopAnimation();

    const sign = list => list.map(p => p.id+(p.kind||"")+(p.nick||"")).sort().join();
    if (geometry && sign(current)!==sign(next)) {
      count = next.length;
      current = next;
      close.forEach(c => { c.runner.root.remove(); c.words.remove(); });
      close.clear();
      createPeople(next);
      updateText(next);
      drawLayout();
      return;
    }
    count = next.length;

    const previous = current;
    const oldIndexes = new Map(previous.map((p,i) => [p.id,i]));
    const changed = next.some((p,i) => oldIndexes.get(p.id)!==i);
    current = next;

    if (!geometry || !previous.length) {
      updateText(next);
      drawLayout();
      return;
    }

    if (!changed || reduceMotion.matches) {
      displayPositions(next);
      updateText(next,false);
      return;
    }

    const transition = next.map((p,i) => ({
      id:p.id,
      from:oldIndexes.get(p.id),
      to:i
    }));

    const maxSteps = Math.max(...transition.map(t => Math.abs(t.to-t.from)));
    const duration = reason==="period" ? 850 : Math.min(1900,1200+(maxSteps-1)*160);
    const start = performance.now();
    let textUpdated = false;
    inMotion = true;

    if (reason==="period") {
      updateText(next);
      textUpdated = true;
    }

    const tick = now => {
      const t = Math.max(0,Math.min(1,(now-start)/duration));
      const ease = smooth(t);
      const lifting = Math.sin(Math.PI*t);

      for (const item of transition) {
        const runner = runners.get(item.id);
        const moved = item.from!==item.to;
        const position = betweenSlots(item.from,item.to,ease);
        const ahead = item.to<item.from;

        if (moved) {
          const lane = reason==="period" ? 5 : Math.min(10,geometry.size*.25);
          position.y += (ahead ? -lane : lane)*lifting;
          if (reason==="period" && item.id!==SELF) {
            runner.root.setAttribute("opacity",
              String(1-.4*lifting));
          }
        }


        drawPerson(runner,position);
      }

      if (!textUpdated && t>=.5) {
        updateText(next,true);
        textUpdated = true;
      }

      if (t<1 && !reduceMotion.matches) {
        frame = requestAnimationFrame(tick);
      } else {
        inMotion = false;
        frame = 0;
        if (!textUpdated) updateText(next);
        for (const runner of runners.values()) {
          runner.root.setAttribute("opacity","1");
        }
        displayPositions(next);
      }
    };

    frame = requestAnimationFrame(tick);
  }

  /* 모두 쉬지 않고 달린다. clock은 멈추기를 누르면 선다. */
  let last = 0;
  let paused = false;
  let running = false;
  function stepOf(id) {
    return clock/(600+(id%997*37)%70)*Math.PI*2+(id%997)*2.1;
  }

  /* 가까이 보기: 바로 앞사람, 나, 바로 뒷사람 */
  const near = $("near");
  const nearPeople = $("nearPeople");
  const nearGround = $("nearGround");
  const close = new Map();
  const nearLine = 176;
  path(nearGround,`M 0 ${nearLine} H 2000`,{class:"road"});
  const marks = Array.from({length:16},(_,i) => path(nearGround,`M 0 ${nearLine+9} h ${i%3 ? 20 : 46}`,{class:"road"}));

  function addText(parent,y,cls) {
    return svg("text",{y,class:cls},parent);
  }

  function drawNear(dt) {
    const width = visualWidth;
    if (!width || !current.length) return;
    const size = width<430 ? 124 : 134;
    const mine = current.findIndex(p => p.id===SELF);
    const me = current[mine];
    const wanted = new Map();
    [-1,0,1].forEach(step => {
      const p = current[mine+step];
      if (p) wanted.set(p.id,{p,step,x:width*(.5-step*.335)});
    });
    wanted.forEach((w,id) => {
      if (close.has(id)) return;
      const runner = makeRunner(w.p,nearPeople);
      runner.near = true;
      const words = svg("g",{},nearPeople);
      close.set(id,{runner,words,who:addText(words,nearLine+33,"who"),gap:addText(words,nearLine+54,""),
        x:dt ? w.x-(w.step||0)*width*.5 : w.x});
    });
    if (close.has(SELF)) nearPeople.appendChild(close.get(SELF).runner.root);
    close.forEach((c,id) => {
      const w = wanted.get(id);
      const at = current.findIndex(p => p.id===id);
      const goal = w ? w.x : (at<mine ? width+70 : -70);
      c.x += (goal-c.x)*(1-Math.exp(-dt/420));
      if (!w && (c.x<-50 || c.x>width+50)) {
        c.runner.root.remove();
        c.words.remove();
        close.delete(id);
        return;
      }
      if (w) {
        const gap = Math.abs(w.p.score-me.score);
        const called = w.p.nick || w.p.name;
        const title = called || (w.step===0 ? "나" : `${w.p.rank}위`);
        const note = [called ? `${w.p.rank}위` : "", w.step===0 ? "나" : gap===0 ? "나란히" : `${fmt(gap)}절 ${w.step<0 ? "앞" : "뒤"}`].filter(Boolean).join(" · ");
        if (c.who.textContent!==title) c.who.textContent = title;
        if (c.gap.textContent!==note) c.gap.textContent = note;
      }
      c.words.setAttribute("transform",`translate(${c.x} 0)`);
      c.words.setAttribute("opacity",w ? Math.max(0,1-Math.abs(c.x-goal)/90) : 0);
      const sway = Math.sin(clock/1900+(id%997)*1.7)*(id===SELF ? 2 : 6);
      drawPerson(c.runner,{x:c.x+sway,y:nearLine,direction:1},stepOf(id),size);
    });
    /* 땅이 뒤로 흐르는 빠르기를 발 구르는 빠르기에 맞춘다 */
    const travel = clock*125*size/130/620*1.12;
    const loop = Math.max(width+80,marks.length*46);
    marks.forEach((m,i) => {
      const x = loop-((travel+loop-i*loop/marks.length)%loop)-40;
      m.setAttribute("transform",`translate(${x} ${(i%2)*7})`);
    });
  }

  function jog(now) {
    if (!running) { last = 0; return; }
    requestAnimationFrame(jog);
    const dt = Math.min(50,last ? now-last : 0);
    last = now;
    if (!paused) clock += dt;
    if (!geometry) return;
    if ($("picker").open) {
      samples.forEach((c,i) => cute.drawCharacter(c.character,50,96,82*heights[c.kind],
        clock/640+i*.37,1));
    }
    drawNear(dt);
    if (inMotion) return;
    current.forEach((p,i) => drawPerson(runners.get(p.id),geometry.slots[i]));
  }

  /* 내 캐릭터 고르기 */
  let pick = "";
  const wordOf = kind => (CHOICES.find(c => c[0]===kind) || ["",""])[1];
  const samples = CHOICES.map(([kind,word]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("role","radio");
    const pic = svg("svg",{viewBox:"14 8 72 92","aria-hidden":"true"},button);
    const character = cute.makeCharacter(kind,pic,true);
    button.append(word);
    button.addEventListener("click",() => mark(kind));
    $("choices").appendChild(button);
    return {kind,button,character};
  });
  /* 이름을 직접 고치지 않았으면 캐릭터를 바꿀 때 기본 이름도 따라 바뀐다 */
  function mark(kind) {
    const typed = $("nick").value.trim();
    if (!typed || typed===wordOf(pick)) $("nick").value = wordOf(kind);
    pick = kind;
    samples.forEach(c => c.button.setAttribute("aria-checked",String(c.kind===kind)));
  }
  function openPicker() {
    if ($("picker").open) return;
    pick = "";
    $("nick").value = current.find(p => p.id===SELF)?.nick || "";
    mark(myKind);
    $("picker").showModal();
  }
  function decide() {
    const nick = Array.from($("nick").value.replace(/\s+/g," ").trim()).slice(0,6).join("") || wordOf(pick);
    $("picker").close();
    wear(pick,nick);
  }
  function wear(kind,nick) {
    myKind = kind;
    hooks.wear(kind,nick);
    for (const key of ["month","all"]) source[key].forEach(p => { if (p.id===SELF) { p.kind = kind; p.nick = nick; } });
    if (current.length) render(readRanking(period));
  }
  $("choose").addEventListener("click",openPicker);
  $("done").addEventListener("click",decide);
  $("nick").addEventListener("keydown",e => { if (e.key==="Enter" && !e.isComposing) { e.preventDefault(); decide(); } });
  $("picker").addEventListener("click",e => { if (e.target===$("picker")) $("picker").close(); });

  $("pause").addEventListener("click",() => {
    paused = !paused;
    $("pause").setAttribute("aria-pressed",String(paused));
    $("pause").textContent = paused ? "다시 달리기" : "멈추기";
  });

  function switchPeriod(key) {
    if (key===period) return;
    period = key;

    root.querySelectorAll("[data-period]").forEach(button => {
      button.setAttribute("aria-pressed",String(button.dataset.period===period));
    });

    render(readRanking(period),"period");
  }

  root.querySelectorAll("[data-period]").forEach(button => {
    button.addEventListener("click",() => switchPeriod(button.dataset.period));
  });

  function resized() {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      const width = track.getBoundingClientRect().width;
      if (Math.abs(width-visualWidth)<.5) return;
      stopAnimation();
      updateText(current);
      drawLayout();
    });
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(resized);
    observer.observe(root.querySelector(".course"));
  } else {
    window.addEventListener("resize",resized,{passive:true});
  }

  function motionPreferenceChanged() {
    if (reduceMotion.matches && inMotion) {
      stopAnimation();
      updateText(current);
      displayPositions(current);
    }
  }

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change",motionPreferenceChanged);
  } else {
    reduceMotion.addListener(motionPreferenceChanged);
  }

  return {
    /* 서버에서 받은 순위를 그린다. {month:[{id,score,name,nick,kind}], all:[...]}, 나의 id */
    update(data,self) {
      SELF = self;
      source.month = data.month;
      source.all = data.all;
      const me = data.all.find(p => p.id===self);
      myKind = me && me.kind || kinds[self%kinds.length];
      $("state").hidden = true;
      $("board").hidden = false;
      render(readRanking(period),"refresh");
    },
    say(text) {
      $("state").textContent = text;
      $("state").hidden = false;
      $("board").hidden = true;
    },
    choose: openPicker,
    run(on) {
      if (on===running) return;
      running = on;
      if (on) { last = 0; requestAnimationFrame(jog); }
    },
    place() {
      const data = readRanking("month");
      const me = data.find(p => p.id===SELF);
      return me && me.score ? `이번 달 ${data.length}명 중 ${me.rank}위` : "";
    }
  };
})({
  wear(kind,nick) { tally(); D.run.k = kind; D.run.n = nick; save(); }
});

/* ---------- 필사 화면과 잇기 ---------- */
const tab = document.createElement("button");
tab.dataset.v = "race";
tab.textContent = "함께 달리기";
tab.className = "hide";
document.querySelector('.tabs [data-v="me"]').after(tab);

const strip = document.createElement("button");
strip.className = "hide";
strip.style.cssText = "width:100%;justify-content:space-between;align-items:center;gap:10px;margin:0 0 18px;padding:16px 20px;border:0;border-radius:14px;background:#1F424D;color:#F7F5F0;font:inherit;cursor:pointer";
strip.innerHTML = "<b>함께 달리기</b><span></span>";
document.querySelector("#me .hero").after(strip);

const baseSave = save, baseShow = show;
let synced = false, open_ = false, busy = false, timer = 0, asked = false;
save = function() { if (P && D && synced) tally(); baseSave(); };
show = function(v) {
  baseShow(v);
  open_ = v === "race";
  host.classList.toggle("hide",!open_);
  document.querySelector("main.wrap").classList.toggle("hide",open_);
  board.run(open_);
  if (open_) { window.scrollTo(0,0); refresh(); }
};

function refresh() {
  if (busy || !D || !P || !ME()) return Promise.resolve();
  busy = true;
  const run = tally();
  return LilyAuth.api({action:"race",token:ME().token,run}).then(r => {
    if (!r.ok) { if (open_) board.say("순위를 불러오지 못했어요. 잠시 뒤에 다시 보여 드릴게요."); return; }
    board.update(r,r.self);
    tab.classList.remove("hide");
    strip.classList.remove("hide");
    strip.style.display = "flex";
    strip.lastElementChild.textContent = (board.place() || "나도 달리기")+"  ›";
    if (open_ && !D.run.k && !asked) { asked = true; board.choose(); }
  }).catch(() => { if (open_) board.say("인터넷 연결을 확인해 주세요."); })
    .finally(() => { busy = false; });
}
tab.onclick = strip.onclick = () => show("race");
timer = setInterval(() => { if (open_ && !document.hidden) refresh(); },30000);
document.addEventListener("visibilitychange",() => { if (open_ && !document.hidden) refresh(); });

/* 로그인해 서버 기록까지 맞춘 뒤(index.html의 enter가 부름)에 걸음을 센다 */
window.raceReady = () => { synced = true; refresh(); };
if (window.raceWaiting) window.raceReady();
})();
