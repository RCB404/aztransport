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
  const useTown = cityDialog.querySelector(".use-town");
  useTown.addEventListener("click", () => {
    const direction = document.getElementById("sens");
    if (!document.getElementById(useTown.dataset.field)) {
      const url = new URL(document.querySelector("header .navcta").href);
      url.searchParams.set("localitate", useTown.dataset.town);
      url.searchParams.set("camp", useTown.dataset.field);
      url.searchParams.set("ruta", useTown.dataset.route);
      location.assign(url.href);
      return;
    }
    direction.value = useTown.dataset.route;
    direction.dispatchEvent(new Event("change", { bubbles: true }));
    const field = document.getElementById(useTown.dataset.field);
    field.value = useTown.dataset.town;
    field.dispatchEvent(new Event("input", { bubbles: true }));
    cityDialog.close();
    field.focus();
  });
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
    useTown.dataset.route = route;
    useTown.dataset.field = departure ? "start" : "end";
    useTown.dataset.town = town;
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
  function closeNavigation() {
    menuToggle.setAttribute("aria-expanded", "false");
    if (routeMenu) routeMenu.open = false;
  }
  menuToggle.addEventListener("click", () => {
    if (isOpen()) closeNavigation();
    else menuToggle.setAttribute("aria-expanded", "true");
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

const requestParams = new URLSearchParams(location.search);
const townField = requestParams.get("camp");
if (location.pathname.endsWith("/contact.html") && ["start", "end"].includes(townField) && requestParams.has("localitate")) {
  const selector = document.getElementById("sens");
  const route = requestParams.get("ruta") || "";
  const returning = route.endsWith("→ România");
  const options = Array.from(selector.options);
  const choice = options.find(option => option.value === route)
    || options.find(option => option.value.endsWith("→ România") === returning);
  if (choice) selector.value = choice.value;
  document.getElementById(townField).value = requestParams.get("localitate");
  selector.focus();
}
