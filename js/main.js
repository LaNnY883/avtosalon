// ===== Общие функции =====
const fmt = n => n.toLocaleString("ru-RU") + " ₽";   // 3200000 -> "3 200 000 ₽"
const $ = id => document.getElementById(id);

// Подсветка текущей страницы в меню
function markCurrentPage(){
  const file = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav a").forEach(a => {
    if (a.getAttribute("href") === file) a.classList.add("current");
  });
}

// Вставляем SVG-рисунки в элементы .car-art, у которых задан data-color
// (блоки с обычными <img> не трогаем)
function initArt(){
  document.querySelectorAll(".car-art[data-color]").forEach(el => { el.innerHTML = carSvg(el.dataset.color); });
}

// ===== Главная: карусель =====
function initCarousel(){
  const slides = document.querySelectorAll(".slide");
  const dotsBox = $("dots");
  let cur = 0, timer;
  slides.forEach((_, i) => {                       // создаём точки-индикаторы
    const d = document.createElement("button");
    d.className = "dot"; d.setAttribute("aria-label", "Слайд " + (i + 1));
    d.onclick = () => { show(i); restart(); };
    dotsBox.appendChild(d);
  });
  function show(i){
    cur = (i + slides.length) % slides.length;     // зацикливание: после последнего идёт первый
    slides.forEach((s, k) => s.classList.toggle("active", k === cur));
    dotsBox.querySelectorAll(".dot").forEach((d, k) => d.classList.toggle("active", k === cur));
  }
  function restart(){ clearInterval(timer); timer = setInterval(() => show(cur + 1), 5000); }
  $("prev").onclick = () => { show(cur - 1); restart(); };
  $("next").onclick = () => { show(cur + 1); restart(); };
  show(0); restart();
}

// ===== Галерея в окне «Подробнее» =====
// Собирает HTML галереи: большое фото, стрелки и ряд миниатюр
function galleryHtml(c){
  const thumbs = c.imgs.map((src, i) =>
    `<img class="thumb${i === 0 ? " active" : ""}" src="${src}" alt="Фото ${i + 1}" data-i="${i}">`).join("");
  return `<div class="gallery">
    <div class="g-main">
      <img id="gMain" src="${c.imgs[0]}" alt="${c.brand} ${c.model}">
      <button class="arrow prev" id="gPrev" aria-label="Предыдущее фото">‹</button>
      <button class="arrow next" id="gNext" aria-label="Следующее фото">›</button>
    </div>
    <div class="g-thumbs">${thumbs}</div>
  </div>`;
}

// Включает переключение фото (вызывается после вставки галереи на страницу)
function initGallery(c){
  const main = $("gMain"), thumbs = document.querySelectorAll(".thumb");
  let cur = 0;
  function show(n){
    cur = (n + c.imgs.length) % c.imgs.length;          // зацикливание, как в карусели
    main.src = c.imgs[cur];                              // подменяем большое фото
    thumbs.forEach((t, k) => t.classList.toggle("active", k === cur));
  }
  $("gPrev").onclick = () => show(cur - 1);
  $("gNext").onclick = () => show(cur + 1);
  thumbs.forEach(t => t.onclick = () => show(Number(t.dataset.i)));
}

// ===== Каталог: фильтры, поиск, карточка в окне =====
function initCatalog(){
  const brands = [...new Set(CARS.map(c => c.brand))];            // уникальные марки
  const bodies = [...new Set(CARS.map(c => c.body))];
  brands.forEach(b => $("brand").add(new Option(b, b)));
  bodies.forEach(b => $("body").add(new Option(b, b)));
  const maxP = Math.max(...CARS.map(c => c.price));
  $("maxPrice").max = maxP; $("maxPrice").value = maxP;

  function apply(){
    const q = $("search").value.trim().toLowerCase();
    const list = CARS.filter(c =>
      (c.brand + " " + c.model).toLowerCase().includes(q) &&
      ($("brand").value === "" || c.brand === $("brand").value) &&
      ($("body").value === "" || c.body === $("body").value) &&
      c.price <= Number($("maxPrice").value));
    $("priceVal").textContent = fmt(Number($("maxPrice").value));
    $("count").textContent = "Найдено: " + list.length;
    $("grid").innerHTML = list.length ? list.map(c => `
      <article class="card">
        <div class="art">${carPic(c)}</div>
        <div class="body">
          <h3>${c.brand} ${c.model}</h3>
          <div class="meta">${c.year} · ${c.body} · ${c.hp} л.с.</div>
          <div class="price">${fmt(c.price)}</div>
          <button class="btn" data-id="${c.id}">Подробнее</button>
        </div>
      </article>`).join("") : '<p class="empty">Ничего не найдено. Измените условия поиска.</p>';
  }
  ["search","brand","body","maxPrice"].forEach(id => $(id).addEventListener("input", apply));

  // Одно событие на всю сетку: ловим клик по кнопке «Подробнее» (делегирование)
  $("grid").addEventListener("click", e => {
    const id = e.target.dataset.id;
    if (!id) return;
    const c = CARS.find(x => x.id === Number(id));
    $("modalBody").innerHTML = `${galleryHtml(c)}<h2>${c.brand} ${c.model}</h2>
      <ul><li><span>Год</span><b>${c.year}</b></li><li><span>Кузов</span><b>${c.body}</b></li>
      <li><span>Мощность</span><b>${c.hp} л.с.</b></li><li><span>Цена</span><b>${fmt(c.price)}</b></li></ul>
      <a class="btn" href="testdrive.html">Записаться на тест-драйв</a>
      <button class="btn light" id="close">Закрыть</button>`;
    initGallery(c);                                      // подключаем переключение фото
    $("modal").classList.add("open");
    $("close").onclick = () => $("modal").classList.remove("open");
  });
  $("modal").addEventListener("click", e => { if (e.target === $("modal")) $("modal").classList.remove("open"); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") $("modal").classList.remove("open"); });
  apply();
}

// ===== Кредитный калькулятор (аннуитетный платёж) =====
function initCredit(){
  function calc(){
    const price = Number($("cPrice").value), down = Number($("cDown").value);
    const months = Number($("cTerm").value) * 12, rate = Number($("cRate").value);
    const loan = price - down;
    if (!(price > 0) || down < 0 || loan <= 0 || !(rate >= 0)) {
      $("cOut").innerHTML = "Проверьте данные: первый взнос должен быть меньше цены."; return;
    }
    const r = rate / 12 / 100;                                   // ставка в месяц
    const pay = r === 0 ? loan / months : loan * r / (1 - Math.pow(1 + r, -months));
    $("cOut").innerHTML = `Ежемесячный платёж: <b>${fmt(Math.round(pay))}</b><br>
      Сумма кредита: ${fmt(loan)}<br>Переплата: ${fmt(Math.round(pay * months - loan))}`;
  }
  $("cCar").innerHTML = CARS.map(c => `<option value="${c.price}">${c.brand} ${c.model}</option>`).join("");
  $("cCar").onchange = () => { $("cPrice").value = $("cCar").value; $("cDown").value = Math.round($("cCar").value * 0.2); calc(); };
  document.querySelectorAll("#creditForm input").forEach(i => i.addEventListener("input", calc));
  $("cCar").onchange();
}

// ===== Тест-драйв: форма с проверкой =====
function initTestDrive(){
  $("tCar").innerHTML = CARS.map(c => `<option>${c.brand} ${c.model}</option>`).join("");
  const today = new Date().toISOString().split("T")[0];
  $("tDate").min = today;
  $("tForm").addEventListener("submit", e => {
    e.preventDefault();                                          // не перезагружаем страницу
    const errs = {
      eName:  $("tName").value.trim().split(/\s+/).length >= 2 ? "" : "Введите имя и фамилию",
      ePhone: /^\+?[0-9\s()-]{10,18}$/.test($("tPhone").value.trim()) ? "" : "Телефон: от 10 цифр, например +7 900 123-45-67",
      eDate:  $("tDate").value && $("tDate").value >= today ? "" : "Выберите дату не раньше сегодняшней"
    };
    Object.keys(errs).forEach(k => $(k).textContent = errs[k]);
    const ok = Object.values(errs).every(v => v === "");
    const res = $("tResult");
    res.classList.toggle("show", ok); res.classList.add("ok");
    if (ok) {
      const num = "TD-" + Math.floor(100000 + Math.random() * 900000);
      res.innerHTML = `Запись подтверждена. Номер: <b>${num}</b><br>${$("tCar").value}, ${$("tDate").value}. Мы позвоним по номеру ${$("tPhone").value}.`;
      $("tForm").reset();
    }
  });
}

// ===== Контакты: открыт ли салон сейчас =====
function initHours(){
  const d = new Date(), day = d.getDay(), h = d.getHours();
  const [from, to] = day === 0 ? [10, 18] : [9, 20];             // вс: 10–18, остальные дни: 9–20
  const open = h >= from && h < to;
  const el = $("status");
  el.textContent = open ? "Сейчас открыто" : "Сейчас закрыто";
  el.className = "status " + (open ? "open" : "closed");
}

// ===== Запуск: включаем только то, что есть на странице =====
document.addEventListener("DOMContentLoaded", () => {
  markCurrentPage(); initArt();
  if ($("dots"))      initCarousel();
  if ($("grid"))      initCatalog();
  if ($("creditForm"))initCredit();
  if ($("tForm"))     initTestDrive();
  if ($("status"))    initHours();
});