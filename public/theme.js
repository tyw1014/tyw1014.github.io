const root = document.documentElement;
try {
  root.dataset.theme = localStorage.theme || "light";
} catch {
  root.dataset.theme = "light";
}
document.addEventListener("DOMContentLoaded", () => {
  const theme = document.querySelector("#theme"),
    menu = document.querySelector("#menu");
  const update = () =>
    theme.setAttribute("aria-pressed", root.dataset.theme === "dark");
  update();
  theme.onclick = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    update();
    try {
      localStorage.theme = root.dataset.theme;
    } catch {}
  };
  const open = (value) => {
    menu.setAttribute("aria-expanded", value);
    document.querySelector("#nav").classList.toggle("open", value);
  };
  menu.onclick = () => {
    const value = menu.getAttribute("aria-expanded") === "false";
    open(value);
    if (value) document.querySelector("nav a").focus();
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      open(false);
      menu.focus();
    }
  });
});
