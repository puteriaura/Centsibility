(() => {
  const read = (key) => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  // Appearance is saved per person: "<key>:parent" or "<key>:kid:<kidId>", seeded from the shared "<key>".
  const path = location.pathname;
  let scope = "";
  if (path === "/parent" || path.indexOf("/parent/") === 0) scope = ":parent";
  else if (path === "/kid" || path.indexOf("/kid/") === 0) {
    try { const id = JSON.parse(localStorage.getItem("centsibility.kid") || "null")?.kidId; if (typeof id === "string" && id) scope = ":kid:" + id; } catch {}
  }
  const readScoped = (key) => (scope && read(key + scope)) || read(key);
  const preference = readScoped("centsibility.appearance");
  const theme = preference === "dark" || (preference !== "light" && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
  const kidTheme = readScoped("centsibility.kid-theme");
  const validKidThemes = ["periwinkle", "pandan", "senja", "telang", "langit", "malam"];
  document.documentElement.dataset.kidTheme = validKidThemes.indexOf(kidTheme) >= 0 ? kidTheme : "periwinkle";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === "dark" ? "#0F121A" : "#F5F6FA";
  document.documentElement.dataset.motion = readScoped("centsibility.reduce-animations") === "true" || matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduced" : "full";
  document.documentElement.dataset.route = location.pathname === "/" ? "landing" : "app";
})();
