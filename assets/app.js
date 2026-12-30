const session = { me: null };
const VIEWS = ["view-login", "view-app", "view-profile"];

function showView(id, keepLogin) {
  const changed = VIEWS.some((v) => $(v).hidden === (v === id));
  VIEWS.forEach((v) => {
    if (keepLogin && v === "view-login" && id !== "view-login") return;
    $(v).hidden = v !== id;
  });
  /* top edge colour: hero-ceiling tone on the login photo, warm peach on the app pages (matches the ambient top wash) */
  const topHex = id === "view-login" ? "#F4DCC2" : "#F3C3B0";
  document.documentElement.style.setProperty("--top-bar-hex", topHex);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", topHex);
  if (changed && id !== "view-app") window.scrollTo(0, 0);
}

let bookedHideTimer;
let bookedCleanTimer;
function celebrateBooking(date, hour) {
  const box = $("booked");
  if (!box) return;
  $("booked-sub").innerHTML = `${esc(shortDate(date))} · ${esc(hourLabel(hour))}`;
  box.hidden = false;
  box.classList.remove("show");
  void box.offsetWidth;
  box.classList.add("show");
  if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
    try { navigator.vibrate(12); } catch {}
  }
  clearTimeout(bookedHideTimer);
  clearTimeout(bookedCleanTimer);
  bookedHideTimer = setTimeout(() => box.classList.remove("show"), 2600);
  bookedCleanTimer = setTimeout(() => {
    if (!box.classList.contains("show")) box.hidden = true;
  }, 3200);
}

let bloomTimer;
function playBloom() {
  const b = $("bloom");
  if (!b || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  b.classList.remove("play");
  void b.offsetWidth;
  b.classList.add("play");
  clearTimeout(bloomTimer);
  bloomTimer = setTimeout(() => b.classList.remove("play"), 1560);
}

function enter(me) {
  session.me = me;
  localStorage.setItem("pilates_me", JSON.stringify(me));
  const login = $("view-login");
  const animate = login && !login.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (animate) {
    /* warm light blooms from the sign-in button, the hero drifts back and melts, then the app rises through the light */
    const app = $("view-app");
    login.classList.add("leaving");
    app.classList.add("arriving");
    showView("view-app", true);
    playBloom();
    setTimeout(() => {
      login.classList.remove("leaving");
      login.hidden = true;
      app.classList.remove("arriving");
    }, 1580);
  } else {
    showView("view-app");
  }
  loadHome().catch((e) => toast(errMsg(e)));
}

function setPinSheet() {
  openSheet(
    t("loginPin"),
    `<label>${esc(t("pinNew"))}<input name="pin" type="password" inputmode="numeric" maxlength="6"></label>
     <label class="check"><input name="clear" type="checkbox"> ${esc(t("pinClear"))}</label>`,
    async (fd) => {
      const clear = fd.get("clear");
      const pin = enStr(fd.get("pin") || "").trim();
      if (!clear && !/^\d{4,6}$/.test(pin)) throw new Error("pin_format");
      await rpc("set_pin", { p_student: session.me.id, p_pin: clear ? "" : pin });
      session.me.has_pin = !clear;
      localStorage.setItem("pilates_me", JSON.stringify(session.me));
      if (home) {
        home.student.has_pin = !clear;
        renderProfile();
      }
    },
  );
}

$("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  if (btn.disabled) return;
  $("login-msg").textContent = "";
  btn.disabled = true;
  btn.classList.add("busy");
  try {
    const me = await rpc("login", {
      p_phone: normPhone($("phone").value),
      p_pin: enStr($("pin").value).trim() || null,
    });
    $("pin").value = "";
    enter(me);
  } catch (err) {
    if (err.message === "pin_required") {
      $("pin-wrap").hidden = false;
      $("pin").focus();
    }
    $("login-msg").textContent = errMsg(err);
  } finally {
    btn.disabled = false;
    btn.classList.remove("busy");
  }
});

$("btn-logout").onclick = () => {
  localStorage.removeItem("pilates_me");
  location.reload();
};
$("btn-pin-settings").onclick = setPinSheet;
$("btn-rules").onclick = () => openDialog($("rules-dialog"));
$("rules-close").onclick = () => closeDialog($("rules-dialog"));
$("rules-x").onclick = () => closeDialog($("rules-dialog"));

window.addEventListener("DOMContentLoaded", () => {
  applyI18n();
  const saved = localStorage.getItem("pilates_me");
  if (saved) enter(JSON.parse(saved));
  else showView("view-login");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js"));
}
