const TZ = "Asia/Tehran";
const CAPACITY = 2;
const DAY_NAMES = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];
const WEEK_ORDER = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const MONTH_NAMES = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const EN_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const EN_DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const EN_MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* ---- language (English by default, Persian optional) + strings ---- */
const IS_STUDENT_APP = !!document.getElementById("view-app");
const LANG_KEY = "pilates_lang";
let lang = "fa";
try { if (IS_STUDENT_APP) lang = localStorage.getItem(LANG_KEY) === "fa" ? "fa" : "en"; } catch (e) {}

const STR = {
  /* login */
  welcome: { en: "Welcome back", fa: "خوش اومدی" },
  signIn: { en: "Sign in", fa: "ورود" },
  loginSub: { en: "Enter your number to continue", fa: "شماره‌ت رو وارد کن تا ادامه بدیم" },
  phone: { en: "Phone number", fa: "شماره موبایل" },
  pin: { en: "PIN", fa: "رمز" },
  signInBtn: { en: "Sign in", fa: "ورود" },
  /* app shell */
  hello: { en: "Hello", fa: "سلام" },
  rules: { en: "Rules", fa: "قوانین" },
  profile: { en: "Profile", fa: "پروفایل" },
  signOut: { en: "Sign out", fa: "خروج" },
  back: { en: "Back", fa: "برگشت" },
  close: { en: "Close", fa: "بستن" },
  ok: { en: "Got it", fa: "باشه" },
  installTitle: { en: "Install on your phone", fa: "نصب روی گوشی" },
  installBtn: { en: "Install app", fa: "نصب اپ" },
  installGeneric: { en: "Install the app with the button below.", fa: "با دکمه‌ی زیر اپ رو روی گوشیت نصب کن." },
  inst_ios1: { en: "In Safari, tap the Share button (square with an up arrow).", fa: "توی Safari دکمه‌ی Share (مربع با فلش رو به بالا) رو بزن." },
  inst_ios2: { en: "Choose “Add to Home Screen”.", fa: "گزینه‌ی Add to Home Screen رو انتخاب کن." },
  inst_ios3: { en: "Tap Add — the icon shows up on your Home Screen.", fa: "Add رو بزن؛ آیکون اپ روی صفحه‌ی اصلیت میاد." },
  inst_ios4: { en: "Open it from the icon and turn reminders on.", fa: "از روی آیکون بازش کن و «فعال‌سازی» یادآوری رو بزن." },
  inst_and1: { en: "Open the ⋮ menu in Chrome.", fa: "منوی ⋮ بالای Chrome رو باز کن." },
  inst_and2: { en: "Tap Install app or Add to Home screen.", fa: "Install app یا Add to Home screen رو بزن." },
  /* summary + push notice */
  sessionLeft: { en: "session left", fa: "جلسه باقی‌مانده" },
  sessionsLeft: { en: "sessions left", fa: "جلسه باقی‌مانده" },
  until: { en: "Valid until", fa: "اعتبار تا" },
  dayLeft: { en: "{n} day left", fa: "{n} روز مانده" },
  daysLeft: { en: "{n} days left", fa: "{n} روز مانده" },
  burnShort: { en: "{n} sessions may expire", fa: "{n} جلسه احتمالاً می‌سوزه" },
  burnShortOne: { en: "{n} session may expire", fa: "{n} جلسه احتمالاً می‌سوزه" },
  pushReminder: { en: "Reminders 3 hours before class", fa: "یادآوری ۳ ساعت قبل از کلاس" },
  pushIosNotice: { en: "Add the app to your Home Screen for reminders", fa: "برای یادآوری، اپ رو به صفحه‌ی اصلی اضافه کن" },
  enable: { en: "Enable", fa: "فعال‌سازی" },
  installGuide: { en: "Install guide", fa: "راهنمای نصب" },
  /* day list + slots */
  spotOne: { en: "{n} spot left", fa: "{n} جا خالی" },
  spotMany: { en: "{n} spots left", fa: "{n} جا خالی" },
  full: { en: "Full", fa: "پر شد" },
  closed: { en: "Closed", fa: "بسته شد" },
  closedShort: { en: "Off", fa: "تعطیل" },
  notHeld: { en: "Not held", fa: "تشکیل نمی‌شود" },
  validityEnded: { en: "Package expired", fa: "اعتبار تمام شده" },
  expiredNote: { en: "Your package has expired; the remaining sessions are no longer valid.", fa: "اعتبار بسته تمام شده و جلسات باقی‌مانده سوختن." },
  book: { en: "Book", fa: "رزرو" },
  bookedTag: { en: "Booked", fa: "رزرو شد" },
  cancel: { en: "Cancel", fa: "کنسل کردن" },
  lockedTitle: { en: "Can't cancel", fa: "قابل لغو نیست" },
  lockedSub: { en: "Cancellation window passed", fa: "مهلت لغو گذشته" },
  emptyDay: { en: "No classes this day.", fa: "در این روز کلاسی نیست." },
  emptyAll: { en: "No classes to book yet.", fa: "کلاسی برای رزرو نیست." },
  bookedTitle: { en: "Class booked", fa: "کلاس شما رزرو شد" },
  cancelledTitle: { en: "Class cancelled", fa: "کلاس لغو شد" },
  sessionReturned: { en: "Your session is back", fa: "جلسه‌ات برگشت" },
  confirmCancel: { en: "Cancel this class?", fa: "این کلاس لغو بشه؟" },
  /* profile */
  totalPkg: { en: "Total package", fa: "کل پکیج" },
  booked: { en: "Booked", fa: "رزرو شده" },
  validity: { en: "Validity", fa: "اعتبار" },
  ended: { en: "Ended", fa: "تمام شده" },
  validityDefault: { en: "Validity: one month from first class", fa: "اعتبار: یک ماه از اولین کلاس" },
  burnSome: { en: "About {n} sessions may go unused before they expire.", fa: "حدود {n} جلسه احتمالاً تا پایان اعتبار استفاده نمی‌شه." },
  burnOne: { en: "About {n} session may go unused before it expires.", fa: "حدود {n} جلسه احتمالاً تا پایان اعتبار استفاده نمی‌شه." },
  burnNone: { en: "All remaining sessions can be used before they expire.", fa: "همه‌ی جلسات باقی‌مانده تا پایان اعتبار قابل استفاده‌ن." },
  upcoming: { en: "Upcoming classes", fa: "کلاس‌های پیش‌رو" },
  upcomingEmpty: { en: "No classes booked yet.", fa: "هنوز کلاسی رزرو نکردی." },
  settings: { en: "Settings", fa: "تنظیمات" },
  language: { en: "Language", fa: "زبان" },
  loginPin: { en: "Login PIN", fa: "رمز ورود" },
  active: { en: "On", fa: "فعال" },
  inactive: { en: "Off", fa: "غیرفعال" },
  change: { en: "Change", fa: "تغییر" },
  pinNew: { en: "New PIN (4–6 digits)", fa: "رمز جدید (۴ تا ۶ رقم)" },
  pinClear: { en: "Remove PIN", fa: "حذف رمز" },
  save: { en: "Save", fa: "ذخیره" },
  /* rules */
  rulesTitle: { en: "A few little notes", fa: "چند نکته‌ی کوچیک" },
  rulesLead: { en: "Read these once before booking.", fa: "قبل از رزرو، این‌ها رو یه بار بخون." },
  rule1n: { en: "1", fa: "۱" },
  rule2n: { en: "2", fa: "۲" },
  rule3n: { en: "3", fa: "۳" },
  rule4n: { en: "4", fa: "۴" },
  rule5n: { en: "5", fa: "۵" },
  rule6n: { en: "6", fa: "۶" },
  rule1: { en: "Classes open 10 days ahead; book right here whenever there's room. Each class holds 2 people.", fa: "کلاس‌ها تا ۱۰ روز آینده بازن؛ هر وقت خواستی و جا بود، همون‌جا رزرو کن. ظرفیت هر کلاس ۲ نفره." },
  rule2: { en: "Each booking uses one session from your package; cancel in time and the same session comes back.", fa: "با هر رزرو، یک جلسه از اعتبارت کم می‌شه؛ اگه به‌موقع لغو کنی، همون جلسه برمی‌گرده." },
  rule3: { en: "We'll remind you 3 hours before class. You can cancel until 10 minutes after that (2 hours 50 minutes before the start).", fa: "۳ ساعت قبل کلاس بهت خبر می‌دیم. تا ۱۰ دقیقه بعدش (۲ ساعت و ۵۰ دقیقه قبل از شروع) می‌تونی لغو کنی." },
  rule4: { en: "After that window cancelling isn't possible, and that session is used.", fa: "بعد از این مهلت دیگه لغو ممکن نیست و اون جلسه از اعتبارت کم می‌شه." },
  rule5: { en: "Your sessions are valid from your first class for one month; after that, the remaining sessions expire.", fa: "جلسه‌هات از اولین کلاس تا یک ماه اعتبار دارن؛ بعد از این مدت، جلسه‌های باقی‌مونده می‌سوزه." },
  rule6: { en: "If a class is cancelled, your booking is cancelled automatically, your session comes back, and we'll let you know.", fa: "اگه کلاسی تعطیل بشه، رزروت خودکار لغو می‌شه، جلسه‌ات برمی‌گرده و بهت خبر می‌دیم." },
  /* push dialog + toasts */
  pushTitle: { en: "Class reminders", fa: "یادآوری کلاس‌ها" },
  pushBody: { en: "We'll let you know 3 hours before class starts so you can cancel in time.", fa: "۳ ساعت قبل شروع کلاس بهت خبر می‌دیم تا بتونی به‌موقع لغو کنی." },
  pushEnable: { en: "Turn on notifications", fa: "فعال‌سازی اعلان" },
  pushLater: { en: "Not now", fa: "بعداً" },
  toastSaved: { en: "Saved", fa: "ذخیره شد" },
  toastCancelled: { en: "Class cancelled — your session is back", fa: "کلاس لغو شد و جلسه‌ات برگشت" },
  toastPushOn: { en: "Reminders are on", fa: "یادآوری فعال شد" },
  toastPushFail: { en: "Couldn't turn on reminders", fa: "فعال‌سازی انجام نشد" },
  toastPushDenied: { en: "Notification permission wasn't granted", fa: "اجازه‌ی اعلان داده نشد" },
  /* errors */
  e_not_found: { en: "This number isn't registered. Please contact the studio.", fa: "این شماره ثبت نشده. با استودیو تماس بگیر." },
  e_pin_required: { en: "Enter your PIN.", fa: "رمز را وارد کن." },
  e_bad_pin: { en: "That PIN is wrong.", fa: "رمز اشتباهه." },
  e_pin_format: { en: "PIN must be 4 to 6 digits.", fa: "رمز باید ۴ تا ۶ رقم باشه." },
  e_booking_closed: { en: "Booking for this class is closed.", fa: "رزرو این کلاس بسته شده." },
  e_slot_closed: { en: "This time isn't available.", fa: "این ساعت در دسترس نیست." },
  e_slot_full: { en: "This class is full.", fa: "ظرفیت این کلاس پر شده." },
  e_already_booked: { en: "You've already booked this class.", fa: "این کلاس رو قبلاً رزرو کردی." },
  e_no_sessions: { en: "No sessions left.", fa: "جلسه‌ای باقی نمونده." },
  e_outside_validity: { en: "This class is after your package expires.", fa: "این کلاس بعد از پایان اعتبارت است." },
  e_locked: { en: "This class can't be cancelled; the window has passed.", fa: "این کلاس قابل لغو نیست؛ مهلت لغو گذشته." },
  e_booking_not_found: { en: "Booking not found.", fa: "این رزرو پیدا نشد." },
  e_forbidden: { en: "Not allowed.", fa: "دسترسی نداری." },
  e_config_missing: { en: "Supabase settings are not filled in (assets/config.js).", fa: "تنظیمات Supabase هنوز پر نشده (فایل assets/config.js)." },
  e_empty_message: { en: "Write a message first.", fa: "متن پیام رو بنویس." },
  e_message_too_long: { en: "Message is too long (500 characters max).", fa: "پیام خیلی طولانیه (حداکثر ۵۰۰ حرف)." },
  e_admin_pin_not_set: { en: "No admin PIN is set yet.", fa: "برای مدیر هنوز رمز تنظیم نشده." },
  e_duplicate: { en: "This number is already registered.", fa: "این شماره قبلاً ثبت شده." },
  e_generic: { en: "Error: {m}", fa: "خطا: {m}" },
  e_unknown: { en: "unknown", fa: "نامشخص" },
};

function t(key, vars) {
  const e = STR[key];
  let out = e ? (lang === "fa" ? e.fa : e.en) : key;
  if (vars) out = out.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
  return out;
}
const num = (n) => (lang === "fa" ? fa(n) : String(n));
/* dates & times always stay Persian; this keeps them in Vazirmatn and in the right order inside English text */
const faTxt = (s, dir) => `<span class="fa-txt" lang="fa"${dir ? ` dir="${dir}"` : ""}>${esc(s)}</span>`;

function applyI18n(root) {
  const scope = root || document;
  scope.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  scope.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  document.querySelectorAll(".lang-switch [data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
}

function setLang(next) {
  if (!IS_STUDENT_APP) return;
  lang = next === "fa" ? "fa" : "en";
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
  applyI18n();
  if (typeof onLangChange === "function") onLangChange();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest(".lang-switch [data-lang]");
  if (b && b.dataset.lang !== lang) setLang(b.dataset.lang);
});

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const faStr = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const fa = (n) => faStr(n);
const enStr = (s) =>
  String(s ?? "")
    .replace(/[۰-۹]/g, (c) => "۰۱۲۳۴۵۶۷۸۹".indexOf(c))
    .replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c));
const normPhone = (s) => enStr(s).replace(/\D/g, "");
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function hourLabel(h) {
  if (lang === "en") {
    const ap = (x) => (x % 24 < 12 ? "AM" : "PM");
    const s = h % 12 || 12;
    const e = (h + 1) % 12 || 12;
    return ap(h) === ap(h + 1) ? `${s} – ${e} ${ap(h)}` : `${s} ${ap(h)} – ${e} ${ap(h + 1)}`;
  }
  return `${fa(h)} تا ${fa(h + 1)}`;
}

function todayKey() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function parseKey(k) {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toKey(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function addDays(k, n) {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return toKey(d);
}

function classStart(k, h) {
  return new Date(`${k}T${pad(h)}:00:00+03:30`);
}

function g2j(gy, gm, gd) {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + gdm[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}

function dayInfo(k) {
  const d = parseKey(k);
  if (lang === "en") {
    return {
      wd: EN_DAYS[d.getDay()],
      short: EN_DAYS_SHORT[d.getDay()],
      day: String(d.getDate()),
      month: EN_MONTHS[d.getMonth()],
      monShort: EN_MONTHS_SHORT[d.getMonth()],
      year: String(d.getFullYear()),
    };
  }
  const [jy, jm, jd] = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return { wd: DAY_NAMES[d.getDay()], short: DAY_NAMES[d.getDay()], day: fa(jd), month: MONTH_NAMES[jm - 1], monShort: MONTH_NAMES[jm - 1], year: fa(jy) };
}

function fullDate(k) {
  const i = dayInfo(k);
  return lang === "en" ? `${i.wd}, ${i.month} ${i.day}, ${i.year}` : `${i.wd}، ${i.day} ${i.month} ${i.year}`;
}

function shortDate(k) {
  const i = dayInfo(k);
  return lang === "en" ? `${i.wd}, ${i.monShort} ${i.day}` : `${i.wd}، ${i.day} ${i.month}`;
}

function jDiv(a, b) { return ~~(a / b); }
function jMod(a, b) { return a - ~~(a / b) * b; }
const J_BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];

function jalCal(jy) {
  let gy = jy + 621, leapJ = -14, jp = J_BREAKS[0], jm, jump = 0, leap, leapG, march, n;
  for (let i = 1; i < J_BREAKS.length; i++) {
    jm = J_BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += jDiv(jump, 33) * 8 + jDiv(jMod(jump, 33), 4);
    jp = jm;
  }
  n = jy - jp;
  leapJ += jDiv(n, 33) * 8 + jDiv(jMod(n, 33) + 3, 4);
  if (jMod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  leapG = jDiv(gy, 4) - jDiv((jDiv(gy, 100) + 1) * 3, 4) - 150;
  march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + jDiv(jump + 4, 33) * 33;
  leap = jMod(jMod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}

function g2dDay(gy, gm, gd) {
  let d = jDiv((gy + jDiv(gm - 8, 6) + 100100) * 1461, 4) + jDiv(153 * jMod(gm + 9, 12) + 2, 5) + gd - 34840408;
  return d - jDiv(jDiv(gy + 100100 + jDiv(gm - 8, 6), 100) * 3, 4) + 752;
}

function d2gDay(jdn) {
  let j = 4 * jdn + 139361631;
  j = j + jDiv(jDiv(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = jDiv(jMod(j, 1461), 4) * 5 + 308;
  const gd = jDiv(jMod(i, 153), 5) + 1;
  const gm = jMod(jDiv(i, 153), 12) + 1;
  const gy = jDiv(j, 1461) - 100100 + jDiv(8 - gm, 6);
  return { gy, gm, gd };
}

function keyFromJalali(jy, jm, jd) {
  const r = jalCal(jy);
  const g = d2gDay(g2dDay(r.gy, 3, r.march) + (jm - 1) * 31 - jDiv(jm, 7) * (jm - 7) + jd - 1);
  return `${g.gy}-${pad(g.gm)}-${pad(g.gd)}`;
}

function jalaliMonthLength(jy, jm) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return jalCal(jy).leap === 0 ? 30 : 29;
}

function tehranDateKey(iso) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
}

function tehranTime(iso) {
  return new Intl.DateTimeFormat("fa-IR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

async function rpc(name, args = {}) {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = window.APP_CONFIG;
  if (SUPABASE_URL.includes("YOUR-") || SUPABASE_ANON_KEY.includes("YOUR_")) throw new Error("config_missing");
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data && data.message) || "network");
  return data;
}

function errMsg(e) {
  const m = e && e.message;
  console.error(e);
  if (m && STR["e_" + m]) return t("e_" + m);
  if (m && /duplicate/i.test(m)) return t("e_duplicate");
  return t("e_generic", { m: m || t("e_unknown") });
}

let toastTimer;
function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function openDialog(dlg) {
  dlg.classList.remove("closing");
  if (!dlg.open) dlg.showModal();
}

function closeDialog(dlg) {
  if (!dlg.open || dlg.classList.contains("closing")) return;
  dlg.classList.add("closing");
  setTimeout(() => {
    dlg.classList.remove("closing");
    if (dlg.open) dlg.close();
  }, 200);
}

for (const id of ["sheet", "rules-dialog", "push-dialog"]) {
  const d = $(id);
  if (!d) continue;
  d.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeDialog(d);
  });
  d.addEventListener("click", (e) => {
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog(d);
  });
}

function openSheet(title, fields, onSave, extra = "") {
  const dlg = $("sheet");
  dlg.innerHTML = `
    <form class="form">
      <h2>${esc(title)}</h2>
      ${fields}
      <p class="msg" id="sheet-msg"></p>
      <button class="btn" type="submit">${esc(t("save"))}</button>
      <button class="link" type="button" id="sheet-close">${esc(t("close"))}</button>
      ${extra}
    </form>`;
  const form = dlg.querySelector("form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await onSave(new FormData(form));
      closeDialog(dlg);
      toast(t("toastSaved"));
    } catch (err) {
      $("sheet-msg").textContent = errMsg(err);
    }
  });
  $("sheet-close").onclick = () => closeDialog(dlg);
  openDialog(dlg);
}
