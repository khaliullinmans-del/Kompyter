// ====== НАСТРОЙКИ (меняй здесь) ======
const WHATSAPP_NUMBER = "77089843007"; // номер для брони, без плюса и пробелов

// Цены в тенге
const TARIFFS = [
  { id: "simple",  name: "SIMPLE",  color: "#2f8cff", hour: 600,  p21: 1200, p32: 1800, rage: 4500, morning: 800,  day: 1400, night: 2400 },
  { id: "comfort", name: "COMFORT", color: "#27d3ff", hour: 800,  p21: 1600, p32: 2400, rage: 5500, morning: 1000, day: 1800, night: 3000 },
  { id: "vip",     name: "VIP",     color: "#ffb020", hour: 1000, p21: 2200, p32: 3200, rage: 6500, morning: 1200, day: 2500, night: 4000 },
  { id: "premium", name: "PREMIUM", color: "#ff3b3b", hour: 1500, p21: 3200, p32: 4500, rage: 7500, morning: 2500, day: 3500, night: 5500 },
];

// Залы и тариф, по которому считается цена
const ZONES = [
  { id: "general", name: "Общий зал", icon: "🎮", color: "#2f8cff", tariff: "simple",
    desc: "Для игры с друзьями и командных каток." },
  { id: "vip",     name: "VIP",       icon: "👑", color: "#ffb020", tariff: "vip",
    desc: "Больше комфорта и меньше шума вокруг." },
  { id: "super",   name: "Super VIP", icon: "🔥", color: "#ff3b3b", tariff: "premium",
    desc: "Максимальный уровень комфорта для требовательных игроков." },
];

// Пакеты времени: ключ цены, подпись, фиксированное время старта (если есть)
const PACKAGES = [
  { key: "hour",    label: "1 час" },
  { key: "p21",     label: "2+1 (играешь 3 часа)" },
  { key: "p32",     label: "3+2 (играешь 5 часов)" },
  { key: "rage",    label: "RAGE 24 часа" },
  { key: "morning", label: "Утро (8:00–12:00)", start: "08:00" },
  { key: "day",     label: "День (12:00–18:00)", start: "12:00" },
  { key: "night",   label: "Ночь (22:00–8:00)", start: "22:00" },
];

// ====== ВСПОМОГАТЕЛЬНОЕ ======
const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString("ru-RU").replace(/\s/g, " ") + " ₸";
const tariffOf = (id) => TARIFFS.find((t) => t.id === id);
const zoneById = (id) => ZONES.find((z) => z.id === id);

$("year").textContent = new Date().getFullYear();

// Меню на телефоне
$("burger").addEventListener("click", () => $("nav").classList.toggle("open"));
$("nav").querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => $("nav").classList.remove("open"))
);

// ====== КАРТОЧКИ ЗАЛОВ ======
$("zoneCards").innerHTML = ZONES.map((z) => {
  const price = tariffOf(z.tariff).hour;
  return `
    <article class="zone reveal" style="--c:${z.color}">
      <div class="zone__icon">${z.icon}</div>
      <h3>${z.name}</h3>
      <p>${z.desc}</p>
      <div class="zone__price">от ${fmt(price)} / час</div>
      <button class="btn" type="button" data-zone="${z.id}">Выбрать</button>
    </article>`;
}).join("");

// ====== ПРАЙС ======
$("priceGrid").innerHTML = TARIFFS.map((t) => `
  <article class="tariff reveal" style="--c:${t.color}">
    <h3>${t.name}</h3>
    <ul>
      <li><span>1 час</span><b>${fmt(t.hour)}</b></li>
      <li><span>2+1</span><b>${fmt(t.p21)}</b></li>
      <li><span>3+2</span><b>${fmt(t.p32)}</b></li>
      <li><span>RAGE 24Ч</span><b>${fmt(t.rage)}</b></li>
      <li><span>Утро<small>8:00 – 12:00</small></span><b>${fmt(t.morning)}</b></li>
      <li><span>День<small>12:00 – 18:00</small></span><b>${fmt(t.day)}</b></li>
      <li><span>Ночь<small>22:00 – 8:00</small></span><b>${fmt(t.night)}</b></li>
    </ul>
  </article>`).join("");

// ====== ФОРМА БРОНИ ======
$("zonePick").innerHTML = ZONES.map((z, i) => `
  <div>
    <input type="radio" name="zone" id="zone-${z.id}" value="${z.id}" ${i === 1 ? "checked" : ""}>
    <label for="zone-${z.id}" style="--c:${z.color}">${z.icon} ${z.name}
      <small>от ${fmt(tariffOf(z.tariff).hour)}/час</small>
    </label>
  </div>`).join("");

$("pkg").innerHTML = PACKAGES.map((p) => `<option value="${p.key}">${p.label}</option>`).join("");

// Дата не раньше сегодняшней
function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}
$("date").min = todayISO();
$("date").value = todayISO();

const getZone = () => zoneById(document.querySelector('input[name="zone"]:checked').value);
const getPkg = () => PACKAGES.find((p) => p.key === $("pkg").value);
const getPrice = () => tariffOf(getZone().tariff)[getPkg().key];

function dateText() {
  const [y, m, d] = $("date").value.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
}

function updateForm() {
  const pkg = getPkg();
  // Для утра/дня/ночи время старта фиксированное
  if (pkg.start) {
    $("time").value = pkg.start;
    $("time").disabled = true;
  } else {
    $("time").disabled = false;
    if (!$("time").value) $("time").value = "18:00";
  }
  $("summary").innerHTML =
    `Зал: <b>${getZone().name}</b> · Тариф: <b>${pkg.label}</b><br>Стоимость: <b>${fmt(getPrice())}</b>`;
}

document.querySelectorAll('input[name="zone"]').forEach((r) => r.addEventListener("change", updateForm));
$("pkg").addEventListener("change", updateForm);
updateForm();

// Кнопка «Выбрать» на карточке зала
$("zoneCards").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-zone]");
  if (!btn) return;
  $("zone-" + btn.dataset.zone).checked = true;
  updateForm();
  $("booking").scrollIntoView({ behavior: "smooth" });
});

// Отправка в WhatsApp
$("bookingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  $("error").textContent = "";

  if (!$("date").value || !$("time").value) {
    $("error").textContent = "Выбери дату и время.";
    return;
  }

  // Нельзя бронировать время, которое уже прошло
  const start = new Date(`${$("date").value}T${$("time").value}`);
  if (start < new Date(Date.now() - 5 * 60 * 1000) && !getPkg().start) {
    $("error").textContent = "Это время уже прошло, выбери другое.";
    return;
  }

  const name = $("name").value.trim();
  const lines = [
    "Здравствуйте! Хочу забронировать место.",
    `Зал: ${getZone().name}`,
    `Дата: ${dateText()}`,
    `Время: ${$("time").value}`,
    `Тариф: ${getPkg().label}`,
    `Стоимость: ${fmt(getPrice())}`,
  ];
  if (name) lines.push(`Имя: ${name}`);

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  window.open(url, "_blank", "noopener");
});

// ====== ПОЯВЛЕНИЕ ПРИ ПРОКРУТКЕ ======
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("visible");
        io.unobserve(en.target);
      }
    }),
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
