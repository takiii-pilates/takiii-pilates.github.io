const BOOKING_DAYS = 10;
let activeTab = "students";
let studentCache = [];

const adminId = () => adminSession.token;
const body = () => $("admin-body");

function renderTab() {
  document.querySelectorAll("#tabs [data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === activeTab));
  const map = { students: tabStudents, bookings: tabBookings, schedule: tabSchedule, closures: tabClosures, messages: tabMessages };
  map[activeTab]().catch((e) => {
    if (e.message === "forbidden") return adminLogout(true);
    toast(errMsg(e));
  });
}

$("tabs").addEventListener("click", (e) => {
  const b = e.target.closest("[data-tab]");
  if (!b) return;
  activeTab = b.dataset.tab;
  renderTab();
});

async function tabStudents() {
  studentCache = await rpc("admin_list_students", { p_admin: adminId() });
  body().innerHTML = `
    <button class="btn" data-new type="button">افزودن شاگرد</button>
    <ul class="list">${studentCache.map(studentRow).join("") || '<li class="empty">هنوز شاگردی ثبت نشده.</li>'}</ul>`;
}

function studentRow(s) {
  const sm = s.summary;
  const note = sm.expired
    ? "اعتبار تمام شده"
    : sm.expires
      ? `اعتبار تا ${fullDate(sm.expires)} · ${fa(sm.burn ?? 0)} جلسه می‌سوزه`
      : "اعتبار از اولین کلاس، یک ماه";
  return `<li class="row" data-edit="${s.id}">
    <div><strong>${esc(s.first_name)} ${esc(s.last_name)}</strong><small>${fa(s.phone)}</small></div>
    <div class="side"><strong>${fa(sm.remaining)} از ${fa(s.sessions_total)}</strong><small>${note}</small></div>
  </li>`;
}

function studentSheet(s) {
  openSheet(
    s ? `${s.first_name} ${s.last_name}` : "شاگرد جدید",
    `<label>شماره موبایل<input name="phone" type="tel" inputmode="tel" required value="${s ? esc(s.phone) : ""}"></label>
     <label>نام<input name="first" required value="${s ? esc(s.first_name) : ""}"></label>
     <label>نام خانوادگی<input name="last" value="${s ? esc(s.last_name) : ""}"></label>
     <label>تعداد جلسات<input name="sessions" type="number" min="0" required value="${s ? s.sessions_total : 8}"></label>
     <label>رمز جدید (اختیاری)<input name="pin" type="password" inputmode="numeric" maxlength="6"></label>
     <label class="check"><input name="clear" type="checkbox"> حذف رمز</label>`,
    async (fd) => {
      const pin = enStr(fd.get("pin") || "").trim();
      await rpc("admin_save_student", {
        p_admin: adminId(),
        p_id: s ? s.id : null,
        p_phone: normPhone(fd.get("phone")),
        p_first: fd.get("first").trim(),
        p_last: (fd.get("last") || "").trim(),
        p_sessions: Number(enStr(fd.get("sessions"))),
        p_pin: fd.get("clear") ? "" : pin || null,
      });
      renderTab();
    },
    s ? `<button class="link danger" type="button" id="sheet-delete">حذف شاگرد</button>` : "",
  );
  if (s) {
    $("sheet-delete").onclick = async () => {
      if (!confirm(`«${s.first_name} ${s.last_name}» حذف بشه؟ دیگه نمی‌تونه وارد اپ بشه و همه‌ی رزروهاش پاک می‌شن.`)) return;
      try {
        await rpc("admin_delete_student", { p_admin: adminId(), p_id: s.id });
        closeDialog($("sheet"));
        toast("شاگرد حذف شد");
        renderTab();
      } catch (err) {
        toast(errMsg(err));
      }
    };
  }
}

async function tabBookings() {
  const from = todayKey();
  const scanTo = addDays(from, 45);
  const [rows, list] = await Promise.all([
    rpc("get_schedule", { p_from: from, p_to: scanTo }),
    rpc("admin_bookings", { p_admin: adminId(), p_from: from, p_to: scanTo }),
  ]);

  const now = Date.now();
  const names = new Map();
  for (const b of list) {
    const key = `${b.class_date}|${b.hour}`;
    (names.get(key) || names.set(key, []).get(key)).push(`${b.first_name} ${b.last_name}`.trim());
  }

  const days = new Map();
  for (const s of rows) {
    if (classStart(s.class_date, s.hour).getTime() <= now) continue;
    (days.get(s.class_date) || days.set(s.class_date, []).get(s.class_date)).push(s);
  }
  const sortedDays = [...days.keys()].sort().slice(0, BOOKING_DAYS);

  if (!sortedDays.length) {
    body().innerHTML = '<p class="empty">برای روزهای آینده کلاسی ثبت نشده.</p>';
    return;
  }

  const cards = sortedDays
    .map((day, idx) => {
      const info = dayInfo(day);
      const slots = days.get(day).sort((a, b) => a.hour - b.hour);
      const bookedCount = slots.reduce((n, s) => n + (names.get(`${day}|${s.hour}`) || []).length, 0);
      const closedDay = slots.every((s) => s.is_open === false);
      const rel = day === from ? "امروز" : day === addDays(from, 1) ? "فردا" : "";
      const items = slots
        .map((s) => {
          const people = names.get(`${day}|${s.hour}`) || [];
          const closed = s.is_open === false;
          const dots = closed
            ? ""
            : Array.from({ length: CAPACITY }, (_, i) => `<i class="${i < people.length ? "on" : ""}"></i>`).join("");
          const label = closed ? "تشکیل نمی‌شود" : people.length ? people.map(esc).join("، ") : "بدون رزرو";
          return `<li class="bk-slot${closed ? " off" : ""}">
            <strong>${hourLabel(s.hour)}</strong>
            <span class="bk-people${people.length && !closed ? " has" : ""}">${label}</span>
            <span class="cap" aria-label="${fa(people.length)} از ${fa(CAPACITY)}">${dots}</span>
          </li>`;
        })
        .join("");

      return `<section class="bk-day${closedDay ? " closed" : ""}" style="--i:${idx}">
        <header class="bk-day-head">
          <span class="bk-date"><strong>${info.day}</strong><small>${info.month}</small></span>
          <div class="bk-day-title">
            <h3>${info.wd}${rel ? ` · ${rel}` : ""}</h3>
            <small>${closedDay ? "تعطیل" : `${fa(slots.length)} کلاس · ${fa(bookedCount)} نفر رزرو کرده`}</small>
          </div>
        </header>
        <ul class="bk-slots">${items}</ul>
      </section>`;
    })
    .join("");

  body().innerHTML = `<p class="bk-caption">${fa(sortedDays.length)} روز کلاس پیش‌رو</p><div class="bk-days">${cards}</div>`;
}

async function tabSchedule() {
  const rows = await rpc("admin_get_schedule", { p_admin: adminId() });
  body().innerHTML = WEEK_ORDER.map((name, w) => {
    const hours = rows.filter((r) => r.weekday === w);
    const chips = hours.map((r) => `<span class="chip ${r.active ? "" : "off"}">
        <button type="button" data-toggle="${w}|${r.hour}|${r.active ? 0 : 1}">${faStr(`${pad(r.hour)}:00`)}</button>
        <button type="button" class="x" data-del="${w}|${r.hour}" aria-label="حذف">×</button></span>`).join("");
    return `<section class="week">
      <h3>${name}</h3>
      <div class="chips">${chips || "<small>بدون ساعت</small>"}</div>
      <form class="inline" data-add="${w}">
        <input name="hour" type="number" min="0" max="23" placeholder="مثلاً ۱۱" required>
        <button class="btn-small" type="submit">افزودن ساعت</button>
      </form>
    </section>`;
  }).join("");
}

async function tabClosures() {
  const list = await rpc("admin_list_closures", { p_admin: adminId() });
  const td = parseKey(todayKey());
  const [ty, tm, tday] = g2j(td.getFullYear(), td.getMonth() + 1, td.getDate());
  const dayCount = jalaliMonthLength(ty, tm);
  const dayOpts = Array.from({ length: dayCount }, (_, i) => `<option value="${i + 1}" ${i + 1 === tday ? "selected" : ""}>${fa(i + 1)}</option>`).join("");
  const monthOpts = MONTH_NAMES.map((m, i) => `<option value="${i + 1}" ${i + 1 === tm ? "selected" : ""}>${m}</option>`).join("");
  const yearOpts = [ty, ty + 1, ty + 2].map((y) => `<option value="${y}" ${y === ty ? "selected" : ""}>${fa(y)}</option>`).join("");
  const hourOptions = Array.from({ length: 24 }, (_, h) => `<option value="${h}">${faStr(`${pad(h)}:00`)}</option>`).join("");

  body().innerHTML = `
    <form class="form" id="closure-form">
      <div class="field">
        <small>تاریخ</small>
        <div class="jalali-row">
          <select name="jday" aria-label="روز">${dayOpts}</select>
          <select name="jmonth" aria-label="ماه">${monthOpts}</select>
          <select name="jyear" aria-label="سال">${yearOpts}</select>
        </div>
        <p class="jalali-preview" id="closure-date-preview"></p>
      </div>
      <label>ساعت<select name="hour"><option value="">کل روز</option>${hourOptions}</select></label>
      <label>دلیل (اختیاری)<input name="reason"></label>
      <p class="msg">رزروهای این بازه لغو می‌شه و جلسه‌ها به حساب شاگردها برمی‌گرده.</p>
      <button class="btn" type="submit">ثبت تعطیلی</button>
    </form>
    <ul class="list">${list.map((c) => `<li class="row">
        <div><strong>${fullDate(c.class_date)}</strong>
        <small>${c.hour === null ? "کل روز" : hourLabel(c.hour)}${c.reason ? " · " + esc(c.reason) : ""}</small></div>
        <button class="link" data-remove="${c.id}">حذف</button></li>`).join("") || '<li class="empty">تعطیلی ثبت‌شده‌ای نیست.</li>'}</ul>`;

  const form = $("closure-form");
  ["jday", "jmonth", "jyear"].forEach((n) => form.elements[n].addEventListener("change", syncClosureDate));
  syncClosureDate();
}

function syncClosureDate() {
  const form = $("closure-form");
  if (!form) return;
  const daySel = form.elements.jday;
  const jy = Number(form.elements.jyear.value);
  const jm = Number(form.elements.jmonth.value);
  const maxDay = jalaliMonthLength(jy, jm);
  const cur = Math.min(Number(daySel.value), maxDay);
  daySel.innerHTML = Array.from({ length: maxDay }, (_, i) => `<option value="${i + 1}">${fa(i + 1)}</option>`).join("");
  daySel.value = String(cur);
  const key = keyFromJalali(jy, jm, cur);
  const isToday = key === todayKey();
  $("closure-date-preview").textContent = `${fullDate(key)}${isToday ? " · امروز" : ""}`;
}

async function tabMessages() {
  const [targets, history] = await Promise.all([
    rpc("admin_message_targets", { p_admin: adminId() }),
    rpc("admin_list_messages", { p_admin: adminId() }),
  ]);
  const active = targets.filter((t) => t.subscribed).length;

  body().innerHTML = `
    <p class="bk-caption">${fa(active)} شاگرد اعلانشون فعاله؛ پیام فقط به این‌ها می‌رسه.</p>
    <form class="form msg-form" id="msg-form">
      <label>گیرنده
        <select name="student">
          <option value="">همه‌ی شاگردها${active ? ` (${fa(active)} نفر)` : ""}</option>
          ${targets
            .map((t) => `<option value="${t.id}">${esc(t.first_name)} ${esc(t.last_name)} · ${t.subscribed ? "اعلان فعال" : "اعلان غیرفعال"}</option>`)
            .join("")}
        </select>
      </label>
      <label>عنوان<input name="title" maxlength="60" placeholder="پیام از استودیو"></label>
      <label>متن پیام<textarea name="body" rows="4" maxlength="500" required placeholder="مثلاً: کلاس فردا تعطیل شد."></textarea></label>
      <p class="msg" id="msg-form-msg"></p>
      <button class="btn" type="submit">ارسال پیام</button>
    </form>
    <h3 class="msg-history-title">پیام‌های اخیر</h3>
    <ul class="msg-history">${history.map(messageRow).join("") || '<li class="empty">هنوز پیامی نفرستادی.</li>'}</ul>`;
}

function messageRow(m) {
  const when = `${fullDate(tehranDateKey(m.created_at))} · ${tehranTime(m.created_at)}`;
  return `<li class="msg-item">
    <strong>${esc(m.title)}</strong>
    <p>${esc(m.body)}</p>
    <small>${esc(m.target)} · ${fa(m.recipients)} نفر · ${when}</small>
  </li>`;
}

$("admin-body").addEventListener("click", async (e) => {
  const el = e.target.closest("[data-new],[data-edit],[data-toggle],[data-del],[data-remove]");
  if (!el) return;
  try {
    if (el.hasAttribute("data-new")) return studentSheet(null);
    if (el.dataset.edit) return studentSheet(studentCache.find((s) => s.id === el.dataset.edit));
    if (el.dataset.toggle) {
      const [w, h, next] = el.dataset.toggle.split("|").map(Number);
      await rpc("admin_set_slot", { p_admin: adminId(), p_weekday: w, p_hour: h, p_active: next === 1 });
    }
    if (el.dataset.del) {
      const [w, h] = el.dataset.del.split("|").map(Number);
      await rpc("admin_delete_slot", { p_admin: adminId(), p_weekday: w, p_hour: h });
    }
    if (el.dataset.remove) {
      await rpc("admin_remove_closure", { p_admin: adminId(), p_id: Number(el.dataset.remove) });
    }
    renderTab();
  } catch (err) {
    toast(errMsg(err));
  }
});

$("admin-body").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  try {
    if (form.dataset.add !== undefined) {
      await rpc("admin_set_slot", {
        p_admin: adminId(),
        p_weekday: Number(form.dataset.add),
        p_hour: Number(enStr(form.elements.hour.value)),
        p_active: true,
      });
    } else if (form.id === "closure-form") {
      if (!confirm("رزروهای این بازه لغو می‌شه. ادامه بدم؟")) return;
      const fd = new FormData(form);
      await rpc("admin_add_closure", {
        p_admin: adminId(),
        p_date: keyFromJalali(Number(fd.get("jyear")), Number(fd.get("jmonth")), Number(fd.get("jday"))),
        p_hour: fd.get("hour") ? Number(fd.get("hour")) : null,
        p_reason: fd.get("reason") || "",
      });
      toast("تعطیلی ثبت شد");
    } else if (form.id === "msg-form") {
      const fd = new FormData(form);
      const res = await rpc("admin_send_message", {
        p_admin: adminId(),
        p_student: fd.get("student") || null,
        p_title: (fd.get("title") || "").trim(),
        p_body: (fd.get("body") || "").trim(),
      });
      if (res.recipients > 0) {
        fetch(`${window.APP_CONFIG.SUPABASE_URL}/functions/v1/send-push`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        }).catch(() => {});
        toast(`پیام برای ${fa(res.recipients)} نفر ارسال شد`);
      } else {
        toast("اعلان گیرنده فعال نیست");
      }
    } else {
      return;
    }
    renderTab();
  } catch (err) {
    toast(errMsg(err));
  }
});
