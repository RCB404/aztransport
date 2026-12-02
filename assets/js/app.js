// Numere internaționale cu prefixul țării, de exemplu +40 urmat de numărul național.
const dispatchNumbers = { call: "", whatsapp: "" };

for (const link of document.querySelectorAll("[data-channel]")) {
  const channel = link.dataset.channel;
  const number = dispatchNumbers[channel].replace(/[\s()-]/g, "");
  if (!/^\+[1-9]\d{6,14}$/.test(number)) continue;
  link.href =
    channel === "call" ? "tel:" + number : "https://wa.me/" + number.slice(1);
}

const cityDialog = document.querySelector("#city-contact");
if (cityDialog) {
  document.addEventListener("click", (event) => {
    const city = event.target.closest("[data-town]");
    if (!city) return;
    const town = city.dataset.town;
    const nation = city.dataset.nation;
    const selected = document.getElementById("sens").value;
    const returning = selected.endsWith("→ România");
    const route =
      nation === "România"
        ? selected
        : returning
          ? nation + " → România"
          : "România → " + nation;
    const departure = route.startsWith(nation + " →");
    const detail = (departure ? "Plecare din " : "Sosire în ") + town;
    document.getElementById("city-title").textContent = town;
    document.getElementById("city-context").textContent =
      route + " · " + detail;
    let available = 0;
    for (const link of cityDialog.querySelectorAll("[data-channel]")) {
      const channel = link.dataset.channel;
      const number = dispatchNumbers[channel].replace(/[\s()-]/g, "");
      if (/^\+[1-9]\d{6,14}$/.test(number)) {
        available++;
        link.href =
          channel === "call"
            ? "tel:" + number
            : "https://wa.me/" +
              number.slice(1) +
              "?text=" +
              encodeURIComponent(
                "Bună ziua! Doresc o ofertă pentru " +
                  route +
                  ". " +
                  detail +
                  ".",
              );
      } else {
        link.href = document.querySelector(
          ".quick-contact [data-channel='" + channel + "']",
        ).href;
      }
    }
    document.getElementById("city-note").hidden = available === 2;
    cityDialog.showModal();
  });
}

const routeMenu = document.querySelector(".routes-menu");
if (routeMenu) {
  document.addEventListener("click", (event) => {
    if (!routeMenu.contains(event.target)) routeMenu.open = false;
  });
  routeMenu.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      routeMenu.open = false;
      routeMenu.querySelector("summary").focus();
    }
  });
}

const menuToggle = document.querySelector(".menu-toggle");
if (menuToggle) {
  const header = menuToggle.closest("header");
  const isOpen = () => menuToggle.getAttribute("aria-expanded") === "true";
  const outside = [...document.querySelectorAll("body > main, body > footer, body > .quick-contact")];
  function setNavigation(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("navigation-open", open);
    document.getElementById("main-nav").classList.toggle("is-open", open);
    outside.forEach(element => { element.inert = open; });
  }
  function closeNavigation() {
    setNavigation(false);
    if (routeMenu) routeMenu.open = false;
  }
  menuToggle.addEventListener("click", () => {
    if (isOpen()) closeNavigation();
    else setNavigation(true);
  });
  document.addEventListener("click", (event) => {
    if (
      isOpen() &&
      (!header.contains(event.target) || event.target.closest("a"))
    )
      closeNavigation();
  });
  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      closeNavigation();
      menuToggle.focus();
    }
  });
  window
    .matchMedia("(max-width:960px)")
    .addEventListener("change", closeNavigation);
  window.addEventListener("pageshow", closeNavigation);
  header.classList.add("menu-ready");
}

const journey = document.querySelector(".journey");
if (journey) {
  journey.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    const region = document.getElementById(link.hash.slice(1));
    if (region) region.open = true;
  });
}

const header = document.querySelector("header");
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
let savedTheme;
try { savedTheme = localStorage.getItem("az-theme"); } catch { /* Storage is optional. */ }
const themeButton = document.createElement("button");
themeButton.type = "button";
themeButton.id = "theme-toggle";
function applyTheme() {
  const dark = savedTheme === "dark" || (savedTheme !== "light" && systemTheme.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  themeButton.textContent = dark ? "☀" : "☾";
  themeButton.setAttribute("aria-label", dark ? "Activează tema deschisă" : "Activează tema întunecată");
  themeButton.title = themeButton.getAttribute("aria-label");
}
function placeThemeButton() {
  if (matchMedia("(max-width:560px)").matches) header.querySelector(".phone-links").append(themeButton);
  else header.insertBefore(themeButton, header.querySelector(".navcta"));
}
themeButton.addEventListener("click", () => {
  savedTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("az-theme", savedTheme); } catch { /* Use session theme. */ }
  applyTheme();
});
applyTheme();
placeThemeButton();
matchMedia("(max-width:560px)").addEventListener("change", placeThemeButton);
systemTheme.addEventListener("change", applyTheme);
function updateHeader() { header.classList.toggle("is-scrolled", scrollY > 8); }
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll(".reveal").forEach(section => {
    section.classList.add("reveal-pending");
    observer.observe(section);
  });
}
if (cityDialog) cityDialog.addEventListener("click", event => {
  if (event.target !== cityDialog) return;
  const r = cityDialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) cityDialog.close();
});
