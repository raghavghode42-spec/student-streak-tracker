"use strict";

/* Student Streak Tracker — static app, data in localStorage.
   Deployable as-is on AWS Amplify Hosting (no build step). */

const STORAGE_KEY = "streaktrack-v1";
const DAY_MS = 86400000;

function dateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function todayKey() { return dateKey(new Date()); }
function keyToDate(key) { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d); }
function addDays(key, n) { const d = keyToDate(key); d.setDate(d.getDate() + n); return dateKey(d); }
function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* Seed demo data relative to today so the app always looks alive for judges. */
function seed() {
  const t = todayKey();
  const streak = (n, includeToday) => {
    const days = [];
    const start = includeToday ? 0 : 1;
    for (let i = start; i < start + n; i++) days.push(addDays(t, -i));
    return days;
  };
  return {
    trackers: [
      { id: uid(), name: "GeeksforGeeks POTD", category: "Coding", target: 21, checkins: streak(4, false) },
      { id: uid(), name: "TryHackMe room", category: "Cybersecurity", target: 30, checkins: streak(6, true) },
      { id: uid(), name: "AWS Builder daily", category: "Cloud", target: 30, checkins: streak(3, false) },
      { id: uid(), name: "Open source contribution", category: "Open Source", target: 10, checkins: streak(2, false) },
    ],
    deadlines: [
      { id: uid(), name: "AWS Amplify hackathon submission", date: addDays(t, 15), link: "https://builder.aws.com/" },
      { id: uid(), name: "POTD challenge Day 21 post", date: addDays(t, 12), link: "" },
      { id: uid(), name: "Hackathon idea submission", date: addDays(t, 5), link: "" },
    ],
  };
}

let state;
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  state = raw ? JSON.parse(raw) : seed();
  if (!Array.isArray(state.trackers) || !Array.isArray(state.deadlines)) state = seed();
} catch { state = seed(); }

function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

/* Current streak: consecutive days ending today, or yesterday if today is pending. */
function currentStreak(checkins) {
  const set = new Set(checkins);
  let cursor = set.has(todayKey()) ? todayKey() : addDays(todayKey(), -1);
  let n = 0;
  while (set.has(cursor)) { n++; cursor = addDays(cursor, -1); }
  return n;
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 2600);
}

function weekHtml(checkins) {
  const set = new Set(checkins);
  const labels = ["S", "M", "T", "W", "T", "F", "S"];
  let html = '<div class="week" aria-label="Last 7 days">';
  for (let i = 6; i >= 0; i--) {
    const key = addDays(todayKey(), -i);
    const d = keyToDate(key);
    const cls = [set.has(key) ? "done" : "", i === 0 ? "today" : ""].join(" ").trim();
    html += `<span class="${cls}"><b>${set.has(key) ? "✓" : "·"}</b>${labels[d.getDay()]}</span>`;
  }
  return html + "</div>";
}

function render() {
  const t = todayKey();
  document.getElementById("todayLabel").textContent =
    new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const grid = document.getElementById("trackerGrid");
  document.getElementById("emptyTrackers").hidden = state.trackers.length > 0;
  grid.innerHTML = state.trackers.map((tr) => {
    const streak = currentStreak(tr.checkins);
    const doneToday = tr.checkins.includes(t);
    const pct = Math.min(100, Math.round((streak / tr.target) * 100));
    return `<article class="card tracker">
      <div class="tracker-top"><h3>${esc(tr.name)}</h3><span class="chip">${esc(tr.category)}</span></div>
      <p class="streak">🔥 ${streak} <small>day streak</small></p>
      <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      <p class="meta">${streak} of ${tr.target} day target · ${tr.checkins.length} total check-ins${streak >= tr.target ? " · 🏆 target reached!" : ""}</p>
      ${weekHtml(tr.checkins)}
      <div class="tracker-actions">
        <button class="btn btn-primary" data-checkin="${tr.id}" ${doneToday ? "disabled" : ""}>${doneToday ? "✓ Done today" : "Check in today"}</button>
        <button class="icon-btn" data-delete-tracker="${tr.id}" aria-label="Delete ${esc(tr.name)}" title="Delete tracker">🗑</button>
      </div>
    </article>`;
  }).join("");

  const sorted = [...state.deadlines].sort((a, b) => a.date.localeCompare(b.date));
  document.getElementById("emptyDeadlines").hidden = sorted.length > 0;
  document.getElementById("deadlineList").innerHTML = sorted.map((dl) => {
    const days = Math.round((keyToDate(dl.date) - keyToDate(t)) / DAY_MS);
    const label = days < 0 ? "passed" : days === 0 ? "today!" : days === 1 ? "tomorrow" : "days left";
    const shown = days < 0 ? Math.abs(days) : days;
    const when = keyToDate(dl.date).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    const link = dl.link ? ` · <a href="${esc(dl.link)}" target="_blank" rel="noopener noreferrer">open ↗</a>` : "";
    return `<article class="deadline ${days >= 0 && days <= 3 ? "urgent" : ""} ${days < 0 ? "past" : ""}">
      <div><h3>${esc(dl.name)}</h3><p>${when}${link}</p></div>
      <div style="display:flex;gap:10px;align-items:center">
        <div class="countdown"><strong>${shown}</strong><span>${days < 0 ? "days ago" : label}</span></div>
        <button class="icon-btn" data-delete-deadline="${dl.id}" aria-label="Delete ${esc(dl.name)}" title="Delete deadline">🗑</button>
      </div>
    </article>`;
  }).join("");

  document.getElementById("statActive").textContent = state.trackers.length;
  document.getElementById("statCheckins").textContent =
    state.trackers.reduce((sum, tr) => sum + tr.checkins.length, 0);
  document.getElementById("statBest").textContent =
    state.trackers.reduce((best, tr) => Math.max(best, currentStreak(tr.checkins)), 0);
  document.getElementById("statDeadlines").textContent =
    state.deadlines.filter((dl) => dl.date >= t).length;
}

document.addEventListener("click", (e) => {
  const checkin = e.target.closest("[data-checkin]");
  if (checkin) {
    const tr = state.trackers.find((x) => x.id === checkin.dataset.checkin);
    if (tr && !tr.checkins.includes(todayKey())) {
      tr.checkins.push(todayKey());
      save(); render();
      const s = currentStreak(tr.checkins);
      toast(s >= tr.target ? `🏆 Target reached: ${tr.name}!` : `🔥 ${tr.name}: ${s} day streak!`);
    }
    return;
  }
  const delT = e.target.closest("[data-delete-tracker]");
  if (delT) {
    state.trackers = state.trackers.filter((x) => x.id !== delT.dataset.deleteTracker);
    save(); render(); toast("Tracker deleted");
    return;
  }
  const delD = e.target.closest("[data-delete-deadline]");
  if (delD) {
    state.deadlines = state.deadlines.filter((x) => x.id !== delD.dataset.deleteDeadline);
    save(); render(); toast("Deadline deleted");
  }
});

document.getElementById("trackerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("trackerName").value.trim();
  if (!name) return;
  state.trackers.push({
    id: uid(), name,
    category: document.getElementById("trackerCategory").value,
    target: Math.max(1, Number(document.getElementById("trackerTarget").value) || 21),
    checkins: [],
  });
  save(); render(); e.target.reset();
  document.getElementById("trackerTarget").value = 21;
  toast(`Tracker added: ${name}`);
});

document.getElementById("deadlineForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("deadlineName").value.trim();
  const date = document.getElementById("deadlineDate").value;
  if (!name || !date) return;
  state.deadlines.push({ id: uid(), name, date, link: document.getElementById("deadlineLink").value.trim() });
  save(); render(); e.target.reset();
  toast(`Deadline added: ${name}`);
});

document.getElementById("resetDemo").addEventListener("click", () => {
  state = seed(); save(); render(); toast("Demo data restored");
});

save();
render();
