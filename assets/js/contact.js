(() => {
  const form = document.querySelector(".booking form");
  if (!form) return;
  const byId = (id) => document.getElementById(id);
  function setMinimumDate() {
    const now = new Date();
    byId("date").min = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");
  }
  const isParcel = form.dataset.service === "colete";
  const place = (id) => {
    const city = byId(id).value.trim();
    const postal = byId(id + "-postal")?.value.trim();
    return postal ? city + " (cod poștal: " + postal + ")" : city;
  };
  if (isParcel) {
    const route = new URLSearchParams(location.search).get("ruta");
    const names = {
      romania: "România",
      austria: "Austria",
      germania: "Germania",
    };
    for (const option of byId("sens").options) {
      const slug = option.value
        .split(" → ")
        .map((name) => Object.keys(names).find((key) => names[key] === name))
        .join("-");
      if (slug === route) option.selected = true;
    }
  }
  function updatePostalFields() {
    const countries = byId("sens").value.split(" → ");
    ["start", "end"].forEach((id, index) => {
      const field = byId(id + "-postal");
      if (!field) return;
      const country = countries[index];
      const digits = {"România": 6, "Germania": 5, "Austria": 4}[country];
      if (!digits) return;
      field.required = country !== "România";
      field.pattern = "[0-9]{" + digits + "}";
      field.maxLength = digits;
      field.placeholder = digits + " cifre";
      const label = field.closest("label");
      if (label && label.firstChild && label.firstChild.nodeType === 3)
        label.firstChild.textContent = "Cod poștal " + (id === "start" ? "de plecare" : "de destinație") + (field.required ? " (obligatoriu)" : " (opțional)");
    });
  }
  byId("sens").addEventListener("change", updatePostalFields);
  updatePostalFields();
  setMinimumDate();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    updatePostalFields();
    setMinimumDate();
    for (const id of isParcel
      ? ["start", "end", "size", "contents"]
      : ["start", "end"])
      byId(id).value = byId(id).value.trim();
    if (!form.reportValidity()) return;
    const date = byId("date").value.split("-").reverse().join(".");
    const lines = isParcel
      ? [
          "Solicitare transport colet",
          "Sens: " + byId("sens").value,
          "Ridicare: " + place("start"),
          "Livrare: " + place("end"),
          "Data dorită: " + date,
          "Colete: " + byId("packages").value,
          "Greutate totală: " + byId("weight").value + " kg",
          "Dimensiuni (cm): " + byId("size").value,
          "Conținut: " + byId("contents").value,
        ]
      : [
          "Solicitare transport persoane",
          "Sens: " + byId("sens").value,
          "Plecare: " + place("start"),
          "Destinație: " + place("end"),
          "Data: " + date,
          "Persoane: " + byId("people").value,
        ];
    const chat = new URL(
      document.querySelector('.quick-contact [data-channel="whatsapp"]').href,
    );
    chat.searchParams.set("text", lines.join("\n"));
    window.location.assign(chat.href);
  });

  const countryPage = document.querySelector("main[data-country]");
  if (countryPage) {
    const selector = byId("sens");
    const directions = document.querySelectorAll("[data-dir]");
    const isReturn = (route) => route.endsWith("→ România");
    let previousRoute = selector.value;
    function applyDirection(reverse) {
      if (isReturn(selector.value) !== reverse) {
        const [from, to] = selector.value.split(" → ");
        selector.value = to + " → " + from;
      }
      if (isReturn(previousRoute) !== reverse) {
        [byId("start").value, byId("end").value] = [
          byId("end").value,
          byId("start").value,
        ];
      }
      const a = byId("start-postal"), b = byId("end-postal");
      if (a && b && isReturn(previousRoute) !== reverse) [a.value, b.value] = [b.value, a.value];
      updatePostalFields();
      previousRoute = selector.value;
      const origin = (countryPage.dataset.country === "romania") !== reverse;
      byId("area-title").textContent = origin
        ? "Localități de plecare"
        : "Localități de destinație";
      for (const link of directions)
        link.setAttribute(
          "aria-current",
          String((link.dataset.dir === "retur") === reverse),
        );
    }
    function choose(reverse) {
      const url = new URL(location.href);
      url.searchParams.set("sens", reverse ? "retur" : "tur");
      applyDirection(reverse);
      if (url.protocol !== "file:") history.replaceState(null, "", url);
    }
    for (const link of directions)
      link.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        choose(link.dataset.dir === "retur");
      });
    selector.addEventListener("change", () => choose(isReturn(selector.value)));
    applyDirection(
      new URLSearchParams(location.search).has("sens") ? new URLSearchParams(location.search).get("sens") === "retur" : isReturn(selector.value),
    );
  }
})();
