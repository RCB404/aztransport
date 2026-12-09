const cityDialog = document.querySelector("#city-contact");
if (cityDialog) {
  document.addEventListener("click", (event) => {
    const city = event.target.closest("[data-town]");
    if (!city) return;
    const town = city.dataset.town;
    const nation = city.dataset.nation;
    const selected = document.getElementById("sens")?.value || "România → Germania";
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
    const chat = new URL(
      document.querySelector('.quick-contact [data-channel="whatsapp"]').href,
    );
    chat.searchParams.set(
      "text",
      "Bună ziua! Doresc o ofertă pentru " + route + ". " + detail + ".",
    );
    cityDialog.querySelector('[data-channel="whatsapp"]').href = chat.href;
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
  const outside = [
    ...document.querySelectorAll(
      "body > main, body > footer, body > .quick-contact",
    ),
  ];
  function setNavigation(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("navigation-open", open);
    document.getElementById("main-nav").classList.toggle("is-open", open);
    outside.forEach((element) => {
      element.inert = open;
    });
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
function updateHeader() {
  header?.classList.toggle("is-scrolled", scrollY > 8);
}
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll(".reveal").forEach((section) => {
    section.classList.add("reveal-pending");
    observer.observe(section);
  });
}
if (cityDialog)
  cityDialog.addEventListener("click", (event) => {
    if (event.target !== cityDialog) return;
    const r = cityDialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      cityDialog.close();
  });

for (const directory of document.querySelectorAll("[data-place-directory]")) {
  const search = directory.querySelector("[data-place-search]");
  const places = [...directory.querySelectorAll("[data-town]")];
  const counties = [...directory.querySelectorAll(".county")];
  const normalizePlace = (value) =>
    value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("ro").trim();
  search.addEventListener("input", () => {
    const query = normalizePlace(search.value);
    for (const place of places) {
      place.hidden = !normalizePlace(place.dataset.town).includes(query);
    }
    for (const county of counties) {
      county.hidden = ![...county.querySelectorAll("[data-town]")].some(place => !place.hidden);
      county.open = query.length > 0 && !county.hidden;
    }
    directory.querySelector("[data-place-empty]").hidden = places.some(place => !place.hidden);
  });
}

// Keep floating contact shortcuts away from the booking submit button.
const bookingSubmit = document.querySelector(".booking form button.btn");
if (bookingSubmit && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    document.body.classList.toggle("booking-active", entry.isIntersecting);
  }, {rootMargin: "0px 0px 80px 0px"}).observe(bookingSubmit);
}
