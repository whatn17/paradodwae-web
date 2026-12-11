const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
const status = document.getElementById("status");

/* 처음 나타나기: 실패해도 내용은 보이게, 두 프레임 뒤 최종 상태로 */
if (!reduce) {
  root.classList.add("motion");
  document.querySelectorAll(".hero .in").forEach((el, i) => el.style.setProperty("--d", `${0.25 + i * 0.07}s`));
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("ready")));
}

/* 문장 복사 */
for (const button of document.querySelectorAll(".copy")) {
  button.addEventListener("click", async () => {
    const text = button.parentElement.querySelector("p");
    const full = text.dataset.full || text.textContent.trim();
    try {
      await navigator.clipboard.writeText(full);
      button.textContent = "복사했어요";
    } catch {
      getSelection().selectAllChildren(text); // 클립보드를 못 쓰면 직접 복사하게 선택만 한다
      button.textContent = "선택했어요";
    }
    status.textContent = button.textContent;
    setTimeout(() => { button.textContent = "문장 복사"; }, 1500);
  });
}

/* 숫자 세기 */
const countIo = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    countIo.unobserve(e.target);
    if (reduce) continue;
    const el = e.target, to = Number(el.dataset.to), t0 = performance.now(), dur = 1500;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}, { threshold: 0.5 });
document.querySelectorAll(".count").forEach((el) => countIo.observe(el));

/* 스크롤 나타나기 */
const revealIo = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("shown"); revealIo.unobserve(e.target); }
}, { threshold: 0.15 });
document.querySelectorAll(".head, .how-list li, .shots figure, .frame, .try .wrap").forEach((el, i) => {
  el.classList.add("reveal");
  revealIo.observe(el);
});

/* 선언문: 단어가 읽는 순서대로 회색에서 흰색으로 */
const fill = document.querySelector(".fill");
const words = fill.textContent.trim().split(/\s+/);
fill.setAttribute("aria-label", fill.textContent.trim());
fill.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(" ");
const wordEls = [...fill.querySelectorAll(".w")];
const GREY = [111, 111, 111], WHITE = [244, 244, 244];
function paintStatement() {
  const r = fill.getBoundingClientRect(), vh = innerHeight;
  const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
  const head = p * (wordEls.length + 3);
  wordEls.forEach((el, i) => {
    const k = Math.min(1, Math.max(0, (head - i) / 3)); // 3단어 폭의 부드러운 경계
    el.style.color = `rgb(${GREY.map((g, j) => Math.round(g + (WHITE[j] - g) * k)).join(",")})`;
  });
}

/* 한 번 더 물어보기 */
const againList = document.getElementById("again-list");
document.getElementById("again-btn").addEventListener("click", () => {
  const n = againList.children.length + 1;
  const li = document.createElement("li");
  li.className = "new";
  li.innerHTML = `<span class="k">${n}번째</span><span class="v">판정: 팔 수 없음</span><span class="ok">1번째와 같음</span>`;
  againList.append(li);
  againList.scrollTop = againList.scrollHeight;
});

/* 위 내비: 검정 알약이 마우스나 지금 보는 구역으로 미끄러진다 */
const seg = document.querySelector(".seg");
const pill = seg.querySelector(".seg-pill");
const segLinks = [...seg.querySelectorAll("a")];
let activeLink = null;
function movePill(a) {
  segLinks.forEach((l) => l.classList.toggle("on", l === a));
  if (!a) { pill.style.opacity = 0; return; }
  pill.style.opacity = 1;
  pill.style.width = `${a.offsetWidth}px`;
  pill.style.transform = `translateX(${a.offsetLeft - 4}px)`;
}
segLinks.forEach((a) => a.addEventListener("pointerenter", () => movePill(a)));
seg.addEventListener("pointerleave", () => movePill(activeLink));
const sectionIds = segLinks.map((a) => a.hash.slice(1));

/* 두쫀쿠 4단계 */
const journey = document.getElementById("journey");
const steps = [...journey.querySelectorAll(".step")];
const qButtons = [...journey.querySelectorAll(".qlist button")];
const upload = journey.querySelector(".upload");
const wide = matchMedia("(min-width: 901px) and (min-height: 680px)");
const SPAN = 4.4; // 마지막 질문 뒤에 '업로드 준비'를 켤 여유
let current = -1;
const timers = new WeakMap();

function playStep(step) {
  if (reduce) return;
  clearTimeout(timers.get(step));
  const qs = [...step.querySelectorAll(".panel .q")];
  const as = [...step.querySelectorAll(".panel .a")];
  qs.forEach((q) => { const p = q.querySelector(".type"); p.dataset.full ||= p.textContent; });
  [...qs.slice(1), ...as].forEach((m) => m.classList.add("msg-hide"));
  let seq = 0;
  const next = () => {
    if (seq >= qs.length) return;
    const q = qs[seq], p = q.querySelector(".type"), a = as[seq], full = p.dataset.full;
    q.classList.remove("msg-hide");
    p.setAttribute("aria-label", full);
    let i = 0;
    p.textContent = "";
    const type = () => {
      i = Math.min(full.length, i + 2);
      p.textContent = full.slice(0, i);
      if (i < full.length) { timers.set(step, setTimeout(type, 24)); return; }
      timers.set(step, setTimeout(() => {
        a?.classList.remove("msg-hide");
        seq += 1;
        timers.set(step, setTimeout(next, 650));
      }, 260));
    };
    type();
  };
  next();
}

function setStep(idx, within, finished) {
  qButtons.forEach((b, i) => {
    b.classList.toggle("done", i < idx || finished);
    b.style.setProperty("--p", i < idx || finished ? 1 : i === idx ? within : 0);
    if (i === idx && !finished) b.setAttribute("aria-current", "step");
    else b.removeAttribute("aria-current");
  });
  upload.classList.toggle("on", finished);
  if (idx === current) return;
  current = idx;
  steps.forEach((s, i) => s.classList.toggle("on", i === idx));
  if (journey.classList.contains("scrolly")) playStep(steps[idx]);
}

function onScroll() {
  const vh = innerHeight;
  paintStatement();
  // 내비 알약: 지금 화면 가운데에 걸친 구역
  let found = null;
  sectionIds.forEach((id, i) => {
    const r = document.getElementById(id).getBoundingClientRect();
    if (r.top < vh * 0.5 && r.bottom > vh * 0.5) found = segLinks[i];
  });
  if (found !== activeLink) { activeLink = found; if (!seg.matches(":hover")) movePill(found); }

  if (journey.classList.contains("scrolly")) {
    const r = journey.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (journey.offsetHeight - vh)));
    const x = p * SPAN;
    const idx = Math.min(3, Math.floor(x));
    setStep(idx, Math.min(1, x - idx), x >= 4.15);
  } else {
    let idx = 0;
    steps.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.6) idx = i; });
    setStep(idx, 1, steps.at(-1).getBoundingClientRect().bottom < vh * 0.6);
  }
}

function layout() {
  const on = wide.matches && !reduce;
  journey.classList.toggle("scrolly", on);
  if (!on) {
    steps.forEach((s) => {
      clearTimeout(timers.get(s));
      s.querySelectorAll(".msg-hide").forEach((m) => m.classList.remove("msg-hide"));
      s.querySelectorAll(".type").forEach((p) => { if (p.dataset.full) p.textContent = p.dataset.full; });
    });
  }
  current = -1;
  onScroll();
}

qButtons.forEach((b) => b.addEventListener("click", () => {
  const i = Number(b.dataset.go);
  if (journey.classList.contains("scrolly")) {
    const span = journey.offsetHeight - innerHeight;
    scrollTo({ top: journey.offsetTop + span * ((i + 0.3) / SPAN), behavior: reduce ? "auto" : "smooth" });
  } else {
    steps[i].scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }
}));

let queued = false;
addEventListener("scroll", () => {
  if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); }
}, { passive: true });
addEventListener("resize", () => { if (activeLink) movePill(activeLink); });
wide.addEventListener("change", layout);
layout();
