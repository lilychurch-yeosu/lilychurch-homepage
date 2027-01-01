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
    if(c.extra){
      const motion=c.index===2?2.4:c.index===4?1.8:.7;
      move(c.extra,`rotate(${motion*followAngle} 0 -7)`);
    }
  }

  return {makeCharacter,drawCharacter,stride};
})();

  const kinds = ["uncle","grandma","youth","me","elder","child","aunt","girl"];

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
    const tall = size*(runner.mine ? 1.06 : 1);
    cute.drawCharacter(runner.character,position.x,position.y,tall,
      phase/(Math.PI*2),position.direction);
    if (runner.mine && !runner.near) {
      const labelX = Math.min(geometry.width-16,Math.max(16,position.x+position.direction*3));
      label.setAttribute("transform",`translate(${labelX} ${position.y-tall*1.18-5})`);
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
    const size = width<430 ? 114 : 130;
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
    const travel = clock*cute.stride*size*1.06/130/(600+(SELF%997*37)%70);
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
      samples.forEach((c,i) => cute.drawCharacter(c.character,50,96,76,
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
