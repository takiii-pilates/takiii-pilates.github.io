const adminSession = { token: null, name: "" };

function showAdminView(id) {
  $("view-login").hidden = id !== "view-login";
  $("view-admin").hidden = id !== "view-admin";
  document.body.classList.toggle("admin-mode", id === "view-admin");
}

function enterAdmin(data) {
  adminSession.token = data.token;
  adminSession.name = data.first_name;
  localStorage.setItem("pilates_admin", JSON.stringify(data));
  $("admin-greet").textContent = `مدیریت · ${data.first_name}`;
  showAdminView("view-admin");
  activeTab = "students";
  renderTab();
}

function adminLogout(silent) {
  const token = adminSession.token;
  localStorage.removeItem("pilates_admin");
  adminSession.token = null;
  if (token && !silent) rpc("admin_logout", { p_token: token }).catch(() => {});
  location.reload();
}

$("admin-login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("admin-login-msg").textContent = "";
  try {
    const data = await rpc("admin_login", {
      p_phone: normPhone($("admin-phone").value),
      p_pin: enStr($("admin-pin").value).trim(),
    });
    $("admin-pin").value = "";
    enterAdmin(data);
  } catch (err) {
    $("admin-login-msg").textContent = errMsg(err);
  }
});

$("btn-admin-logout").onclick = () => adminLogout(false);

window.addEventListener("DOMContentLoaded", () => {
  const saved = localStorage.getItem("pilates_admin");
  if (saved) enterAdmin(JSON.parse(saved));
  else showAdminView("view-login");
});
