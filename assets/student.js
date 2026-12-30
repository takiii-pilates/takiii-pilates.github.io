const HORIZON_DAYS = 10;
const CANCEL_LOCK_MS = (2 * 60 + 50) * 60 * 1000;
const PUSH_OK = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
const IS_STANDALONE = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

let home = null;
let selectedDay = null;
let lastRenderedDay = null;
let justBooked = null;
let justCancelled = null;
let prevFullKeys = null;

const SCAN_DAYS = 45;

async function loadHome(silent = false) {
  const from = todayKey();
  const to = addDays(from, SCAN_DAYS);
  home = await rpc("student_home", { p_student: session.me.id, p_from: from, p_to: to });
  if (!home.student) {
    localStorage.removeItem("pilates_me");
    location.reload();
    return;
  }
  renderHome();
  if (!silent) setupPushUI();
}

function upcomingDays(now) {
  const days = new Map();
  for (const s of home.slots) {
    if (classStart(s.class_date, s.hour).getTime() <= now) continue;
    if (!days.has(s.class_date)) days.set(s.class_date, []);
    days.get(s.class_date).push(s);
  }
  const keys = [...days.keys()].sort().slice(0, HORIZON_DAYS);
  for (const k of keys) days.get(k).sort((a, b) => a.hour - b.hour);
  return new Map(keys.map((k) => [k, days.get(k)]));
}

const IS_ANDROID = /Android/i.test(navigator.userAgent);
let deferredInstall = null;

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstall = e;
  showInstall();
});

const INSTALL_IOS = [
  { key: "inst_ios1", icon: '<svg viewBox="0 0 24 24"><path d="M12 3v11M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>' },
  { key: "inst_ios2", icon: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></svg>' },
  { key: "inst_ios3", icon: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' },
  { key: "inst_ios4", icon: '<svg viewBox="0 0 24 24"><path d="M18 16H6l1.5-2v-4a4.5 4.5 0 0 1 9 0v4L18 16ZM10 19a2 2 0 0 0 4 0"/></svg>' },
];

const INSTALL_ANDROID = [
  { key: "inst_and1", icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/></svg>' },
  { key: "inst_and2", icon: '<svg viewBox="0 0 24 24"><path d="M12 4v11M8 11l4 4 4-4M5 20h14"/></svg>' },
];

function showInstall() {
  if (!home || IS_STANDALONE || localStorage.getItem("pilates_install_closed")) return false;
  const steps = IS_IOS ? INSTALL_IOS : IS_ANDROID ? INSTALL_ANDROID : null;
  if (!steps && !deferredInstall) return false;
  $("install-steps").innerHTML = (steps || [{ key: "installGeneric", icon: INSTALL_ANDROID[1].icon }])
    .map((s, i) => `<li style="--i:${i}"><span class="install-icon">${s.icon}</span><span>${esc(t(s.key))}</span></li>`)
    .join("");
  $("install-btn").hidden = !deferredInstall;
  $("install-card").hidden = false;
  return true;
}

$("install-close").onclick = () => {
  localStorage.setItem("pilates_install_closed", "1");
  $("install-card").hidden = true;
  if (IS_IOS && !IS_STANDALONE) setupPushUI();
};

$("install-btn").onclick = async () => {
  if (!deferredInstall) return;
  deferredInstall.prompt();
  await deferredInstall.userChoice;
  deferredInstall = null;
  $("install-card").hidden = true;
};

function renderHome() {
  const { student, summary, bookings } = home;
  const now = Date.now();
  const from = todayKey();

  const name = esc(student.first_name);
  $("greet").innerHTML = `<span>${esc(t("hello"))}</span> <b class="fa-txt" lang="fa" dir="rtl">${name}</b>`;
  $("avatar").textContent = [...(student.first_name || "ت")][0];
  $("remaining").innerHTML = `<b>${num(summary.remaining)}</b><span>${esc(t(summary.remaining === 1 ? "sessionLeft" : "sessionsLeft"))}</span>`;
  $("validity").hidden = !summary.expires;
  if (summary.expires) {
    if (summary.expired) {
      $("validity").textContent = t("validityEnded");
    } else {
      const daysLeft = Math.max(0, Math.round((parseKey(summary.expires) - parseKey(from)) / 86400000) + 1);
      const parts = [`${esc(t("until"))} ${esc(fullDate(summary.expires))}`];
      if (daysLeft > 0) parts.push(esc(t(daysLeft === 1 ? "dayLeft" : "daysLeft", { n: num(daysLeft) })));
      if (summary.burn) parts.push(esc(t(summary.burn === 1 ? "burnShortOne" : "burnShort", { n: num(summary.burn) })));
      $("validity").innerHTML = parts.join(" · ");
    }
  }

  const days = upcomingDays(now);
  if (!days.has(selectedDay)) selectedDay = [...days.keys()][0] || from;

  $("days").innerHTML = [...days.keys()].map((k) => {
    const info = dayInfo(k);
    const closedDay = days.get(k).every((s) => s.is_open === false);
    const monthLabel = lang === "en" ? info.monShort : info.month;
    return `<button class="day${closedDay ? " closed" : ""}" data-day="${k}" aria-selected="${k === selectedDay}">
      <span>${info.short}</span><strong>${info.day}</strong><small>${closedDay ? esc(t("closedShort")) : monthLabel}</small></button>`;
  }).join("");

  const mine = new Map(bookings.map((b) => [`${b.class_date}|${b.hour}`, b.id]));
  const rows = days.get(selectedDay) || [];
  const enter = selectedDay !== lastRenderedDay;
  const confirmKey = justBooked;
  const cancelKey = justCancelled;
  justBooked = null;
  justCancelled = null;

  const isFull = (s) => !mine.has(`${s.class_date}|${s.hour}`) && CAPACITY - s.booked <= 0;
  const fullNow = new Set(rows.filter(isFull).map((s) => `${s.class_date}|${s.hour}`));
  const flashFull = new Set(enter || !prevFullKeys ? [] : [...fullNow].filter((k) => !prevFullKeys.has(k)));
  prevFullKeys = fullNow;
  lastRenderedDay = selectedDay;

  $("slots").innerHTML = rows.length
    ? rows
        .map((s, i) => {
          const key = `${s.class_date}|${s.hour}`;
          return slotRow(s, mine.get(key), now, enter ? i : -1, {
            confirm: confirmKey === key,
            cancel: cancelKey === key,
            flashFull: flashFull.has(key),
          });
        })
        .join("")
    : `<li class="empty"><span class="empty-mark" aria-hidden="true"></span>${esc(t(days.size ? "emptyDay" : "emptyAll"))}</li>`;
}

function slotRow(s, bookingId, now, index, opts = {}) {
  const start = classStart(s.class_date, s.hour).getTime();
  const left = CAPACITY - s.booked;
  const full = !bookingId && left <= 0;
  const cls = [
    "slot",
    bookingId ? "mine" : "",
    full ? "full" : "",
    index < 0 ? "still" : "",
    opts.confirm ? "confirmed" : "",
    opts.cancel ? "released" : "",
    opts.flashFull ? "filled-up" : "",
  ].join(" ");
  const style = index >= 0 ? ` style="--i:${index}"` : "";
  if (s.is_open === false) {
    return `<li class="slot closed-slot${index < 0 ? " still" : ""}"${style}>
      <div class="slot-info"><span class="slot-time">${esc(hourLabel(s.hour))}</span><small class="closed-note">${esc(t("notHeld"))}</small></div>
      <div class="slot-act"></div>
    </li>`;
  }
  const dots = `<span class="cap${full ? " cap-full" : ""}" aria-hidden="true">${Array.from({ length: CAPACITY }, (_, i) => `<i class="${full ? "occ" : i < left ? "on" : ""}"></i>`).join("")}</span>`;
  let meta;
  let action;

  if (bookingId) {
    meta = `<small class="me fa-txt" lang="fa" dir="rtl">${esc(home.student.first_name)} ${esc(home.student.last_name)}</small>`;
    action = now < start - CANCEL_LOCK_MS
      ? `<span class="booked-tag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${esc(t("bookedTag"))}</span><button class="btn-cancel" data-cancel="${bookingId}">${esc(t("cancel"))}</button>`
      : `<span class="locked-box"><small>${esc(t("lockedTitle"))}</small><small>${esc(t("lockedSub"))}</small></span>`;
  } else {
    meta = `<small class="spots">${dots}<span>${left > 0 ? esc(t(left === 1 ? "spotOne" : "spotMany", { n: num(left) })) : `${num(CAPACITY)}/${num(CAPACITY)}`}</span></small>`;
    if (now >= start) action = `<small>${esc(t("closed"))}</small>`;
    else if (left > 0) action = `<button class="btn-small" data-book data-date="${s.class_date}" data-hour="${s.hour}">${esc(t("book"))}</button>`;
    else action = `<span class="full-pill">${esc(t("full"))}</span>`;
  }

  return `<li class="${cls}"${style}>
    <div class="slot-info"><span class="slot-time">${esc(hourLabel(s.hour))}</span>${meta}</div>
    <div class="slot-act">${action}</div>
  </li>`;
}

async function book(date, hour, btn) {
  if (btn) {
    btn.disabled = true;
    btn.classList.add("busy");
  }
  try {
    await rpc("book_slot", { p_student: session.me.id, p_date: date, p_hour: hour });
    justBooked = `${date}|${hour}`;
    celebrateBooking(date, hour);
  } catch (e) {
    toast(errMsg(e));
    if (btn) {
      btn.disabled = false;
      btn.classList.remove("busy");
    }
  }
  await loadHome();
}

let cancelledHideTimer;
let cancelledCleanTimer;
function celebrateCancel(date, hour) {
  const box = $("cancelled");
  if (!box) return;
  $("cancelled-sub").innerHTML = `${esc(shortDate(date))} · ${esc(hourLabel(hour))}`;
  box.hidden = false;
  box.classList.remove("show");
  void box.offsetWidth;
  box.classList.add("show");
  if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
    try { navigator.vibrate(8); } catch {}
  }
  clearTimeout(cancelledHideTimer);
  clearTimeout(cancelledCleanTimer);
  cancelledHideTimer = setTimeout(() => box.classList.remove("show"), 2700);
  cancelledCleanTimer = setTimeout(() => {
    if (!box.classList.contains("show")) box.hidden = true;
  }, 3300);
}

async function cancel(id) {
  if (!confirm(t("confirmCancel"))) return;
  const booking = (home.bookings || []).find((b) => b.id === id);
  try {
    await rpc("cancel_booking", { p_student: session.me.id, p_booking: id });
    if (booking) {
      justCancelled = `${booking.class_date}|${booking.hour}`;
      celebrateCancel(booking.class_date, booking.hour);
    }
  } catch (e) {
    toast(errMsg(e));
  }
  await loadHome();
}

$("slots").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-book")) book(b.dataset.date, Number(b.dataset.hour), b);
  if (b.dataset.cancel) cancel(b.dataset.cancel);
});

$("days").addEventListener("click", (e) => {
  const b = e.target.closest("[data-day]");
  if (!b) return;
  selectedDay = b.dataset.day;
  renderHome();
});

async function setupPushUI() {
  const box = $("push-box");
  box.hidden = true;

  const installing = showInstall();
  if (IS_IOS && !IS_STANDALONE) {
    if (!installing) {
      box.hidden = false;
      $("push-text").textContent = t("pushIosNotice");
      $("btn-push").hidden = false;
      $("btn-push").textContent = t("installGuide");
      $("btn-push").onclick = () => {
        localStorage.removeItem("pilates_install_closed");
        setupPushUI();
      };
    }
    return;
  }

  if (!PUSH_OK) return;
  const reg = await navigator.serviceWorker.ready;
  if (await reg.pushManager.getSubscription()) return;
  $("push-text").textContent = t("pushReminder");
  $("btn-push").hidden = false;
  $("btn-push").textContent = t("enable");
  $("btn-push").onclick = enablePush;
  box.hidden = false;
  maybePushPrompt();
}

let pushPromptAction = false;
const PUSH_DISMISSED = "pilates_push_dismissed";

function maybePushPrompt() {
  if (!("Notification" in window) || Notification.permission !== "default") return;
  if (localStorage.getItem(PUSH_DISMISSED)) return;
  const dlg = $("push-dialog");
  if (dlg.open) return;
  pushPromptAction = false;
  setTimeout(() => {
    if (dlg.open || localStorage.getItem(PUSH_DISMISSED)) return;
    if (!("Notification" in window) || Notification.permission !== "default") return;
    openDialog(dlg);
  }, 1500);
}

$("push-enable").onclick = async () => {
  pushPromptAction = true;
  closeDialog($("push-dialog"));
  await enablePush();
};

$("push-later").onclick = () => {
  pushPromptAction = true;
  localStorage.setItem(PUSH_DISMISSED, "1");
  closeDialog($("push-dialog"));
};

$("push-dialog").addEventListener("close", () => {
  if (!pushPromptAction && "Notification" in window && Notification.permission === "default") {
    localStorage.setItem(PUSH_DISMISSED, "1");
  }
});

function urlBase64ToUint8Array(b64) {
  const padding = "=".repeat((4 - (b64.length % 4)) % 4);
  const base = (b64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base), (c) => c.charCodeAt(0));
}

async function enablePush() {
  try {
    const perm = await Notification.requestPermission();
    if (perm !== "granted") {
      toast(t("toastPushDenied"));
      return;
    }
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(window.APP_CONFIG.VAPID_PUBLIC_KEY),
    });
    const j = sub.toJSON();
    await rpc("save_push_subscription", {
      p_student: session.me.id,
      p_endpoint: j.endpoint,
      p_p256dh: j.keys.p256dh,
      p_auth: j.keys.auth,
    });
    $("push-box").hidden = true;
    toast(t("toastPushOn"));
  } catch (e) {
    toast(t("toastPushFail"));
  }
}

const RING_LEN = 2 * Math.PI * 86;

function renderProfile() {
  const { student, summary, bookings } = home;
  const total = student.sessions_total;
  const left = summary.remaining;
  const used = summary.booked != null ? summary.booked : total - left;
  const ratio = total > 0 ? Math.max(0, Math.min(1, left / total)) : 0;
  const today = todayKey();

  $("p-name").innerHTML = faTxt(`${student.first_name} ${student.last_name}`.trim(), "rtl");
  $("p-phone").textContent = num(session.me.phone);
  $("p-left").textContent = num(left);
  $("p-total").textContent = num(total);
  $("p-used").textContent = num(used);
  $("p-pin-status").textContent = t(student.has_pin ? "active" : "inactive");
  $("p-ring").style.strokeDasharray = RING_LEN;
  $("p-ring").style.strokeDashoffset = RING_LEN * (1 - ratio);

  $("p-bar").parentElement.hidden = !summary.expires;
  $("p-days").parentElement.hidden = !summary.expires;
  if (summary.expires) {
    const startKey = summary.valid_from;
    const span = Math.round((parseKey(summary.expires) - parseKey(startKey)) / 86400000) + 1;
    const elapsed = Math.max(0, Math.min(span, Math.round((parseKey(today) - parseKey(startKey)) / 86400000)));
    const daysLeft = Math.max(0, Math.round((parseKey(summary.expires) - parseKey(today)) / 86400000) + 1);
    $("p-bar").style.width = `${(elapsed / span) * 100}%`;
    $("p-days").textContent = daysLeft > 0 ? t(daysLeft === 1 ? "dayLeft" : "daysLeft", { n: num(daysLeft) }) : t("ended");
    $("p-validity").textContent = summary.expired ? t("validityEnded") : `${t("until")} ${fullDate(summary.expires)}`;
  } else {
    $("p-bar").style.width = "0%";
    $("p-days").textContent = "";
    $("p-validity").textContent = t("validityDefault");
  }

  $("p-burn").textContent = summary.expired
    ? t("expiredNote")
    : summary.burn
      ? t(summary.burn === 1 ? "burnOne" : "burnSome", { n: num(summary.burn) })
      : t("burnNone");

  const sorted = [...bookings].sort((a, b) => a.class_date.localeCompare(b.class_date) || a.hour - b.hour);
  $("p-bookings").innerHTML = sorted.length
    ? sorted.map((b) => {
        return `<li><span class="dot"></span><div><strong>${esc(shortDate(b.class_date))}</strong><small>${esc(hourLabel(b.hour))}</small></div></li>`;
      }).join("")
    : `<li class="empty">${esc(t("upcomingEmpty"))}</li>`;
}

function onLangChange() {
  if (!home) return;
  renderHome();
  if (!$("view-profile").hidden) renderProfile();
  setupPushUI();
}

$("btn-profile").onclick = () => {
  showView("view-profile");
  renderProfile();
};
$("btn-profile-back").onclick = () => showView("view-app");

setInterval(() => {
  if (home) loadHome(true).catch(() => {});
}, 60000);
