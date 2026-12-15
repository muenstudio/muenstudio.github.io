// Shared analytics & theme handler for standalone SEO service pages
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
gtag('js', new Date());
if (location.hostname === 'muenstudio.github.io') gtag('config', 'G-JE53G6HM71');

document.addEventListener("DOMContentLoaded", () => {
  const safeStorage = {
    getItem(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    setItem(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        // Ignore restricted storage environments
      }
    }
  };

  function applyTheme() {
    const isDark = safeStorage.getItem("theme") === "dark";
    document.body.classList.toggle("dark-mode", isDark);
    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.textContent = isDark ? "light mode" : "dark mode";
    }
  }

  applyTheme();

  const toggle = document.getElementById("theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", (e) => {
      e.preventDefault();
      const nextDark = !document.body.classList.contains("dark-mode");
      safeStorage.setItem("theme", nextDark ? "dark" : "light");
      applyTheme();
    });
  }
});

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link || location.hostname !== "muenstudio.github.io" || link.hash !== "#contact") return;
  const service = new URL(link.href).searchParams.get("service");
  if (["scan", "hbim", "revit"].includes(service)) {
    gtag("event", "service_inquiry_click", { service_type: service });
  }
});
