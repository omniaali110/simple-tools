/* =========================
   Accordion Toggles
========================= */
document.querySelectorAll(".accordion").forEach((acc) => {
  const header = acc.querySelector(".acc-header");
  const body = acc.querySelector(".acc-body");

  // If body already has open class -> expanded true
  const isOpen = body.classList.contains("open");
  header.setAttribute("aria-expanded", String(isOpen));

  header.addEventListener("click", () => {
    const open = body.classList.toggle("open");
    header.setAttribute("aria-expanded", String(open));
  });
});

/* =========================
   Calculator
========================= */
const calcInput = document.getElementById("calcInput");
const calcExpression = document.getElementById("calcExpression");
const calcButtons = document.querySelectorAll(".calc-grid .btn");

function sanitizeExpression(expr) {
  let s = expr.replace(/[^\d+\-*/().%\s]/g, "");
  s = s.replace(/\s+/g, " ").trim();
  s = s.replace(/(\d+(\.\d+)?)%/g, "($1/100)");
  return s;
}

function computeExpression(expr) {
  const cleaned = sanitizeExpression(expr);
  if (!/^[\d+\-*/().\s]+$/.test(cleaned)) return null;

  // safe-ish eval (sanitized)
  const result = Function(`"use strict"; return (${cleaned})`)();
  if (!Number.isFinite(result)) return null;
  return result;
}

function clearCalc() {
  calcExpression.textContent = "";
  calcInput.value = "";
  calcInput.focus();
}

function backspaceCalc() {
  calcInput.value = calcInput.value.slice(0, -1);
  calcInput.focus();
}

function equalsCalc() {
  const expr = calcInput.value;
  if (!expr.trim()) return;

  const result = computeExpression(expr);
  if (result === null) {
    calcExpression.textContent = "Invalid expression";
    return;
  }

  calcExpression.textContent = expr;
  const pretty = Number.isInteger(result) ? String(result) : String(+result.toFixed(10));
  calcInput.value = pretty;
  calcInput.focus();
}

calcButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const action = btn.dataset.action;
    const value = btn.dataset.value;

    if (action === "clear") return clearCalc();
    if (action === "backspace") return backspaceCalc();
    if (action === "equals") return equalsCalc();
    if (value) {
      calcInput.value += value;
      calcInput.focus();
    }
  });
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    equalsCalc();
  }
  if (e.key === "Escape") {
    clearCalc();
  }
});

/* =========================
   Calendar
========================= */
const calendarGrid = document.getElementById("calendarGrid");
const monthTitle = document.getElementById("monthTitle");
const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");
const todayBtn = document.getElementById("todayBtn");

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
let viewDate = new Date();

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

function renderCalendar() {
  calendarGrid.innerHTML = "";

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const firstDayIndex = first.getDay();

  monthTitle.textContent = viewDate.toLocaleString(undefined, { month: "long", year: "numeric" });

  // Day name headers
  dayNames.forEach(d => {
    const el = document.createElement("div");
    el.className = "day-name";
    el.textContent = d;
    calendarGrid.appendChild(el);
  });

  // 42 cells (6 weeks)
  const start = new Date(year, month, 1 - firstDayIndex);
  const today = new Date();

  for (let i = 0; i < 42; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);

    const cell = document.createElement("div");
    cell.className = "day-cell";

    const num = document.createElement("div");
    num.className = "day-number";
    num.textContent = date.getDate();

    cell.appendChild(num);

    if (date.getMonth() !== month) cell.classList.add("muted");
    if (isSameDay(date, today)) cell.classList.add("today-highlight");

    calendarGrid.appendChild(cell);
  }
}

prevMonthBtn.addEventListener("click", () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
  renderCalendar();
});

nextMonthBtn.addEventListener("click", () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
  renderCalendar();
});

todayBtn.addEventListener("click", () => {
  viewDate = new Date();
  renderCalendar();
});

renderCalendar();

/* =========================
   World Clock
========================= */
const tzSelect = document.getElementById("tzSelect");
const addTzBtn = document.getElementById("addTzBtn");
const resetTzBtn = document.getElementById("resetTzBtn");
const clockList = document.getElementById("clockList");

const ALL_TIMEZONES = [
  "UTC",
  "America/Los_Angeles",
  "America/New_York",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Africa/Cairo",
  "Asia/Dubai",
  "Asia/Riyadh",
  "Asia/Kolkata",
  "Asia/Bangkok",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney"
];

function loadSavedZones() {
  try {
    const raw = localStorage.getItem("simple_tools_timezones");
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.length) return parsed;
  } catch {}
  return ["Asia/Dubai", "UTC"];
}

function saveZones(zones) {
  localStorage.setItem("simple_tools_timezones", JSON.stringify(zones));
}

let selectedZones = loadSavedZones();

function renderTimezoneOptions() {
  tzSelect.innerHTML = "";
  ALL_TIMEZONES.forEach(z => {
    const opt = document.createElement("option");
    opt.value = z;
    opt.textContent = z;
    tzSelect.appendChild(opt);
  });

  const candidate = ALL_TIMEZONES.find(z => !selectedZones.includes(z)) || ALL_TIMEZONES[0];
  tzSelect.value = candidate;
}

function renderClocks() {
  clockList.innerHTML = "";
  const now = new Date();

  selectedZones.forEach((zone) => {
    const card = document.createElement("div");
    card.className = "clock-card";

    const left = document.createElement("div");
    left.className = "clock-left";

    const title = document.createElement("div");
    title.className = "clock-zone";
    title.textContent = zone;

    const metaFmt = new Intl.DateTimeFormat(undefined, {
      timeZone: zone,
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    });

    const meta = document.createElement("div");
    meta.className = "clock-meta";
    meta.textContent = metaFmt.format(now);

    left.appendChild(title);
    left.appendChild(meta);

    const timeFmt = new Intl.DateTimeFormat(undefined, {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    });

    const right = document.createElement("div");
    right.style.display = "flex";
    right.style.alignItems = "center";
    right.style.gap = "10px";

    const time = document.createElement("div");
    time.className = "clock-time";
    time.textContent = timeFmt.format(now);

    const removeBtn = document.createElement("button");
    removeBtn.className = "btn danger";
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      selectedZones = selectedZones.filter(z => z !== zone);
      saveZones(selectedZones);
      renderTimezoneOptions();
      renderClocks();
    });

    right.appendChild(time);
    right.appendChild(removeBtn);

    card.appendChild(left);
    card.appendChild(right);

    clockList.appendChild(card);
  });
}

addTzBtn.addEventListener("click", () => {
  const zone = tzSelect.value;
  if (!zone) return;
  if (!selectedZones.includes(zone)) {
    selectedZones.push(zone);
    saveZones(selectedZones);
    renderTimezoneOptions();
    renderClocks();
  }
});

resetTzBtn.addEventListener("click", () => {
  selectedZones = ["Asia/Dubai", "UTC"];
  saveZones(selectedZones);
  renderTimezoneOptions();
  renderClocks();
});

renderTimezoneOptions();
renderClocks();
setInterval(renderClocks, 1000);

