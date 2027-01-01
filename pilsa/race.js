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
  m = /^([a-z]?\d[my])(\d+)-(\d+)$/.exec(key);
  if (!m || !LEN[m[1]] || +m[2] >= LEN[m[1]]) return 0;
  const r = readings(+m[2],m[1]).find(r => r.k === key);
  return memo[key] = r ? one(r.s) : 0;
}
function countSteps(d) {
  let sum = 0;
  new Set([d.r,d.f,d.vt,d.rt].flatMap(o => Object.keys(o||{}))).forEach(key => {
    const all = versesOf(key);
    const bit = (key[0] === "f" ? d.f : d.r)[key] || 0;
    sum += bit ? all : Math.min(all,Math.max((d.vt||{})[key]||0,(d.rt||{})[key]||0));
  });
  return sum+(window.bookSteps?bookSteps(d):0);   /* 성경책으로 읽고 체크한 장 */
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
  height: 258px;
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

/* 필사 첫 화면에 작게 */
.more { display: none; }
:host([mini]) { margin: 0 0 22px; border: 1px solid rgba(31,66,77,.16); border-radius: 18px; }
:host([mini]) .page { width: 100%; max-width: none; padding: 20px 18px 18px; }
:host([mini]) .heading, :host([mini]) .records, :host([mini]) .notes, :host([mini]) .state { display: none; }
:host([mini]) .board { display: block; padding: 0; }
:host([mini]) .journey { padding: 0; }
:host([mini]) .summary { text-align: center; }
:host([mini]) .ranking { justify-content: center; }
:host([mini]) .place { font-size: 2.75rem; }
:host([mini]) .encouragement { margin-top: 4px; font-size: 1.0625rem; }
:host([mini]) .near { margin-top: 8px; }
:host([mini]) .course { height: 0; margin: 0; overflow: hidden; visibility: hidden; }
.crown { width: 33px; height: 22px; flex: none; }
.crown-box { display: inline-flex; flex-wrap: wrap; gap: 3px 2px; max-width: 138px; }   /* 열두 개가 다 모이면 네 개씩 석 줄 */
.crown-key { display: inline-flex; align-items: center; gap: 6px; margin-right: 16px; }
:host([early]) #choose { visibility: hidden; }                       /* 서버 기록을 맞추기 전에는 캐릭터를 바꾸지 않는다 */
:host([alone]) .ranking, :host([alone]) .more { visibility: hidden; }
:host([mini]) .more { display: block; width: 100%; min-height: 52px; margin-top: 14px; border: 1.5px solid var(--ink); border-radius: 999px; background: transparent; font-size: 1.0625rem; font-weight: 600; }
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
      <button type="button" class="more" id="more">전체 순위 보기</button>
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
      <p id="crowns" hidden></p>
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
  <p>고르고, 이름도 바꿔 보세요.</p>
  <div id="choices" role="radiogroup" aria-labelledby="pickTitle"></div>
  <div class="naming">
    <label for="nick">이름</label>
    <input id="nick" type="text" maxlength="6" autocomplete="off" enterkeyhint="done" aria-describedby="nickHint">
  </div>
  <p class="hint" id="nickHint">함께 달리는 분들께 이 이름이 보여요.<br>여섯 글자까지, 언제든 바꿀 수 있어요.</p>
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

  let aloneText = "함께 달리는 분들을 부르고 있어요.";   /* 순위가 오기 전, 나 혼자 달릴 때의 말 */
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

    if (host.hasAttribute("alone")) message = aloneText;
    if ($("message").innerHTML !== message) {
      $("message").innerHTML = message;
    }

    crownAll(data);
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
      if (leads(p)) crownIcon(person,0,"지금 1위");
      if (p.won) {
        const box = document.createElement("span");
        box.className = "crown-box";
        p.won.forEach(m => crownIcon(box,m,`${m}월 우승`));
        person.appendChild(box);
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

  const cute = window.LilyRunners;

  const kinds = ["uncle","grandma","youth","me","elder","child","aunt","girl"];

  /* 지금 1위는 금색(공동이면 모두, 0절이면 아무도 안 씀). 달마다 우승한 분은 그달 색 왕관을 받는다.
     머리 위에 한 해 동안 받은 것을 1월부터 쌓고, 금색은 맨 꼭대기에 얹는다(서버의 won: 올해 우승한 달들) */
  const leads = p => p.rank===1 && p.score>0 && !host.hasAttribute("alone");
  const headCrowns = p => [p.won||[],leads(p) ? 0 : []].flat();
  function crownIcon(parent,m,word) {
    const pic = svg("svg",{viewBox:"-21 -24 42 28",class:"crown"},parent);
    pic.setAttribute(word ? "aria-label" : "aria-hidden",word || "true");
    if (word) pic.setAttribute("role","img");
    cute.drawCrown(pic,m);
  }
  function crownAll(data) {
    data.forEach(p => {
      for (const r of [runners.get(p.id),(close.get(p.id)||{}).runner]) if (r) cute.setCrown(r.character,headCrowns(p),!r.near);
    });
    const wins = data.flatMap(p => p.won||[]), lead = data.some(leads);
    const keys = [lead ? [0,"지금 1위"] : 0,wins.length ? [Math.max(...wins),"숫자는 우승한 달"] : 0].filter(Boolean);
    $("crowns").replaceChildren();
    $("crowns").hidden = !keys.length;
    keys.forEach(([m,word]) => {
      const key = document.createElement("span");
      key.className = "crown-key";
      crownIcon(key,m);
      key.append(word);
      $("crowns").append(key);
    });
  }

  function makeRunner(person,parent = peopleLayer) {
    const mine = person.id===SELF;
    const kind = person.kind || kinds[person.id%kinds.length];
    const character = cute.makeCharacter(kind,parent,mine);
    character.root.setAttribute("data-runner",person.id);
    cute.setCrown(character,headCrowns(person),parent!==nearPeople);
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
      label.setAttribute("transform",`translate(${labelX} ${position.y-tall*(1.18+Math.max(0,(runner.character.tower||0)-2)/100)-5})`);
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
  const nearLine = 198;
  let room = 0;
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
        const note = [called && !host.hasAttribute("alone") ? `${w.p.rank}위` : "", w.step===0 ? "나" : gap===0 ? "나란히" : `${fmt(gap)}절 ${w.step<0 ? "앞" : "뒤"}`].filter(Boolean).join(" · ");
        if (c.who.textContent!==title) c.who.textContent = title;
        if (c.gap.textContent!==note) c.gap.textContent = note;
      }
      c.words.setAttribute("transform",`translate(${c.x} 0)`);
      c.words.setAttribute("opacity",w ? Math.max(0,1-Math.abs(c.x-goal)/90) : 0);
      const sway = Math.sin(clock/1900+(id%997)*1.7)*(id===SELF ? 2 : 6);
      drawPerson(c.runner,{x:c.x+sway,y:nearLine,direction:1},stepOf(id),size);
    });
    /* 왕관 탑이 높으면 그만큼 칸을 키운다 */
    const need = Math.max(0,...[...wanted.keys()].map(id => ((close.get(id).runner.character.tower||0)-26)*size*1.06/100));
    if (Math.abs(need-room)>.2) {
      room = dt && !reduceMotion.matches ? room+(need-room)*(1-Math.exp(-dt/160)) : need;
      near.style.height = `${258+room}px`;
      nearPeople.setAttribute("transform",`translate(0 ${room})`);
      nearGround.setAttribute("transform",`translate(0 ${room})`);
    }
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
    if (inMotion || host.hasAttribute("mini")) return;
    current.forEach((p,i) => drawPerson(runners.get(p.id),geometry.slots[i]));
  }

  /* 내 캐릭터 고르기 */
  let pick = "";
  /* 이름 칸에는 본명이 미리 들어 있고, 바꾸고 싶은 분만 고친다 */
  const short = text => Array.from(text.replace(/\s+/g," ").trim()).slice(0,6).join("").trim();
  const myself = () => current.find(p => p.id===SELF) || {};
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
  function mark(kind) {
    pick = kind;
    samples.forEach(c => c.button.setAttribute("aria-checked",String(c.kind===kind)));
  }
  function openPicker() {
    if ($("picker").open) return;
    $("nick").value = myself().nick || short(myself().name || "");
    mark(myKind);
    $("picker").showModal();
  }
  function decide() {
    const nick = short($("nick").value) || short(myself().name || "");
    $("picker").close();
    wear(pick,nick);
  }
  function wear(kind,nick) {
    myKind = kind;
    hooks.wear(kind,nick);
    for (const key of ["month","all"]) source[key].forEach(p => { if (p.id===SELF) { p.kind = kind; p.nick = nick; } });
    if (current.length) render(readRanking(period));
  }
  $("more").addEventListener("click",hooks.more);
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
    note(text) { $("message").textContent = aloneText = text; },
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
  more() { show("race"); },
  wear(kind,nick) { tally(); D.run.k = kind; D.run.n = nick; save(); }
});

/* ---------- 필사 화면과 잇기 ---------- */
const tab = document.createElement("button");
tab.dataset.v = "race";
tab.textContent = "함께 달리기";
tab.className = "hide";
document.querySelector('.tabs [data-v="me"]').after(tab);

/* 나의 필사 첫 화면 위쪽에는 '가까이 보기'만 작게, '함께 달리기' 단추를 누르면 순위판 전체를 보인다 */
const wrap = document.querySelector("main.wrap"), hero = document.querySelector("#me .hero"), work = document.getElementById("work");
function place() {
  const full = view === "race";
  const mini = !gone && view === "me" && !!D && !!P && !!ME() && !!D.course && work.classList.contains("hide");
  if (full && host.previousElementSibling !== wrap) wrap.after(host);
  if (!full && host.previousElementSibling !== hero) hero.after(host);
  if (mini && !ready && !drawn) early();
  host.toggleAttribute("mini",!full);
  host.classList.toggle("hide",!full && !mini);
  wrap.classList.toggle("hide",full);
  const on = full || mini;
  board.run(on);
  if (on && !open_) { open_ = true; refresh(); }
  open_ = on;
}

const baseSave = save, baseShow = show;
let synced = false, open_ = false, busy = false, timer = 0, asked = false, ready = false, view = "me", drawn = false, gone = false;

/* 서버 답(몇 초)을 기다리지 않고 달리는 모습부터 보인다. 지난번 순위가 있으면 그것을, 처음이면 나 혼자 달리는 모습을 먼저 그린다.
   이 기기에 남기는 지난 순위에는 다른 분의 이름을 넣지 않는다 */
const pastKey = () => key()+"_race";
function early() {
  let past = null;
  try { past = JSON.parse(localStorage.getItem(pastKey())); } catch (e) {}
  if (past && past.m !== thisMonth()) past = null;
  drawn = true;
  host.setAttribute("early","");
  if (past) return board.update(past,past.self);
  const run = D.run||{}, me = [{id:0,score:1,name:myName(),nick:run.n||"",kind:run.k||""}];
  host.setAttribute("alone","");
  board.update({month:me,all:me},0);
  /* 내 기록을 맞추는 동안 순위만 먼저 읽어 온다(걸음은 보내지 않는다) */
  api({action:"race"}).then(r => {
    if (ready || !r.ok || !r.all.some(p => p.id === r.self)) return;
    host.removeAttribute("alone");
    board.update(r,r.self);
    keep(r);
  }).catch(() => {});
}
function keep(r) {
  const bare = list => list.map(p => p.id === r.self ? p : Object.assign({},p,{name:"",nick:""}));
  try { localStorage.setItem(pastKey(),JSON.stringify({m:thisMonth(),self:r.self,month:bare(r.month),all:bare(r.all)})); } catch (e) {}
}
function trouble(text) {
  if (view === "race") board.say(text);
  else if (host.hasAttribute("alone")) board.note("순위는 잠시 뒤에 보여 드릴게요.");
}
save = function() { if (P && D && synced) tally(); baseSave(); };
show = function(v) {
  baseShow(v);
  const was = view;
  view = v;
  place();
  if (v === "race") { window.scrollTo(0,0); refresh(); if (ready) askOnce(); }
  else if (was === "race") window.scrollTo(0,0);
};

const basePanel = panel;
panel = function(p) { basePanel(p); if (D) place(); };   /* 본문을 펴면 접고, 목록으로 돌아오면 다시 보인다 */
function askOnce() { if (!D.run.k && !asked) { asked = true; board.choose(); } }

function refresh() {
  if (busy || !synced || !D || !P || !ME()) return Promise.resolve();
  busy = true;
  const run = tally();
  return api({action:"race",run}).then(r => {
    if (!r.ok) {
      if (!ready && /알 수 없는/.test(r.error||"")) { gone = true; place(); }
      else trouble("순위를 불러오지 못했어요. 잠시 뒤에 다시 보여 드릴게요.");
      return;
    }
    host.removeAttribute("early");
    host.removeAttribute("alone");
    board.update(r,r.self);
    drawn = true;
    keep(r);
    tab.classList.remove("hide");
    if (!ready) { ready = true; place(); }
    if (view === "race") askOnce();
  }).catch(() => { trouble("인터넷 연결을 확인해 주세요."); })
    .finally(() => { busy = false; });
}
tab.onclick = () => show("race");
timer = setInterval(() => { if (open_ && !document.hidden) refresh(); },30000);
document.addEventListener("visibilitychange",() => { if (open_ && !document.hidden) refresh(); });

/* 로그인해 서버 기록까지 맞춘 뒤(index.html의 enter가 부름)에 걸음을 센다 */
window.raceReady = () => { synced = true; refresh(); };
if (D && P) place();
if (window.raceWaiting) window.raceReady();
})();
