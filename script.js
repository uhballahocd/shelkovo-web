"use strict";

// Project root is derived from this script URL. Works on GitHub Pages, HTML Preview and local Node.js.
const SITE_ASSET_BASE = window.SHELKOVO_ASSET_ROOT || new URL("./", document.currentScript ? document.currentScript.src : window.location.href).href;
const SITE_ASSET_VERSION = "20270101-assets-relinked-4";
/* =====================================================
   ДАННЫЕ САЙТА
===================================================== */
const FALLBACK_DATA = {
  advantages: [
  {
    "icon": "✳",
    "title": "История рядом",
    "text": "Память о ремёслах, фабриках и людях, которые создавали город."
  },
  {
    "icon": "〰",
    "title": "Природа и Клязьма",
    "text": "Река и зелёные пространства добавляют городу воздуха и спокойствия."
  },
  {
    "icon": "⌂",
    "title": "Городская среда",
    "text": "Повседневная жизнь, городские маршруты и места встреч."
  },
  {
    "icon": "✦",
    "title": "Люди и энергия",
    "text": "Сообщество, инициативы и собственные городские традиции."
  }
],
  leaders: [
    { name: "Михаил Конорев", role: "Папа сани", description: "Альфа банк СПАСИБО. Филантроп и мультимиллиардер.", image: "hero1.jpg" },
    { name: "Евгений Исаев", role: "Президент в отставке", description: "Второй отец Щёлково, возродил культ бытия", image: "hero2.jpg" },
    { name: "Арсений Цаплев", role: "Прапрапрапрадед Исаева", description: "Ярый затейник прямиком из Санкт-Петербурга", image: "hero3.jpg" },
    { name: "Валерий Калугин", role: "Местный киллер", description: "Производит обмен личкой с сестрой вне закона", image: "hero4.jpg" },
    { name: "Евгений Рустамов", role: "Двоюродный брат Исаева с казвказа", description: "Антипод Исаеву, живет опасной жизнью", image: "hero5.jpg" },
    { name: "Репетитор", role: "Учитель Алабуга Политех", description: "Один из известных репетиторов с кафедры ФРЧ", image: "hero6.jpg" },
  ],
  president: {
  "name": "Легенда Щёлкова",
  "description": "Лидер, МСМК(wrpf), чемпион Мира и Европы, PRO армрестлер. Находится на первом своем сроке, за социализм и равноправие в стране.",
  "image": "president.jpg"
},
};

/* =====================================================
   2. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
===================================================== */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/* =====================================================
   3. ЗАГРУЗКА ДАННЫХ САЙТА
   Ключи и строки в JSON могут содержать лишние пробелы —
   нормализуем их, иначе данные молча не применяются.
===================================================== */
function normalizeNode(value) {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.map(normalizeNode);
  if (value && typeof value === "object") {
    const result = {};
    for (const [key, val] of Object.entries(value)) {
      result[key.trim()] = normalizeNode(val);
    }
    return result;
  }
  return value;
}

function getSiteAssetBase() {
  return SITE_ASSET_BASE;
}

function resolveSiteAsset(value) {
  if (typeof value !== "string") return value;
  const path = value.trim();
  if (!path) return path;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(path)) return path;
  const url = new URL(path.replace(/^\.\//, ""), getSiteAssetBase());
  url.searchParams.set("v", SITE_ASSET_VERSION);
  return url.href;
}

function fixImagePath(value) {
  if (typeof value !== "string") return value;
  const path = value.trim();
  if (!path) return path;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(path)) return path;
  return resolveSiteAsset(path.startsWith("image/") ? path : `image/${path}`);
}

function resolveStaticImagePaths() {
  // Статические HTML-картинки переводим на правильный корень проекта.
  $$('img[src]').forEach((image) => {
    const source = image.getAttribute("src") || "";
    if (/^(?:image\/|\.\/image\/)/i.test(source)) {
      image.crossOrigin = "anonymous";
      image.src = resolveSiteAsset(source.replace(/^\.\//, ""));
    }
  });
}

function normalizeSiteData(raw) {
  const data = normalizeNode(raw);
  if (!data || typeof data !== "object") return null;
  if (Array.isArray(data.leaders)) {
    data.leaders = data.leaders.map((person) => ({
      ...person,
      image: fixImagePath(person.image),
    }));
  }
  if (data.president && typeof data.president === "object") {
    data.president.image = fixImagePath(data.president.image);
  }
  return data;
}

async function loadSiteData() {
  const candidates = [
    new URL("api/site-data", getSiteAssetBase()).href,
    new URL("data/site-data.json", getSiteAssetBase()).href,
    new URL("site-data.json", getSiteAssetBase()).href,
  ];
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate, getSiteAssetBase());
      const response = await fetch(url, {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) continue;
      const data = normalizeSiteData(await response.json());
      if (data && Array.isArray(data.leaders) && data.leaders.length) {
        return data;
      }
    } catch (error) {
      console.warn(`[site data] Не удалось загрузить ${candidate}:`, error.message);
      // Используем следующий источник данных.
    }
  }
  console.warn("[site data] Не удалось прочитать JSON, используются резервные данные.");
  return FALLBACK_DATA;
}

/* =====================================================
   4. ПРЕИМУЩЕСТВА ГОРОДА
===================================================== */
function renderAdvantages(items = []) {
  const grid = $("#advantagesGrid");
  if (!grid || !items.length) return;
  grid.replaceChildren();
  items.forEach((item) => {
    const card = createElement("article", "advantage-card reveal");
    const icon = createElement("span", "advantage-icon", item.icon || "✳");
    const title = createElement(
      "h3",
      "",
      item.title || "Городская особенность",
    );
    const description = createElement(
      "p",
      "",
      item.text || "Описание будет добавлено.",
    );
    card.append(icon, title, description);
    grid.append(card);
  });
}

/* =====================================================
   5. КАРУСЕЛЬ ГЛАВНЫХ ЛИЦ
===================================================== */
function renderLeaders(leaders = []) {
  const track = $("#heroesTrack");
  if (!track || !leaders.length) return;
  track.replaceChildren();
  leaders.forEach((person, index) => {
    const card = createElement("article", "hero-card");
    const visual = createElement("div", "hero-card-visual");
    const image = createElement("img", "hero-image");
    image.src = resolveSiteAsset(person.image || "image/hero1.jpg");
    image.alt = person.name
      ? `Портрет: ${person.name}`
      : "Портрет участника городского сообщества";
    image.loading = "lazy";
    image.addEventListener(
      "error",
      () => {
        image.hidden = true;
      },
      { once: true },
    );
    const number = createElement(
      "span",
      "hero-card-index",
      String(index + 1).padStart(2, "0"),
    );
    visual.append(image, number);
    const copy = createElement("div", "hero-card-copy");
    const role = createElement(
      "span",
      "hero-role",
      person.role || "ЛИЦО ГОРОДА",
    );
    const title = createElement("h3", "", person.name || "Имя не указано");
    const description = createElement(
      "p",
      "",
      person.description || "Описание появится позже.",
    );
    copy.append(role, title, description);
    card.append(visual, copy);
    track.append(card);
  });
}

/* =====================================================
   6. ИНФОРМАЦИЯ О ПРЕЗИДЕНТЕ
===================================================== */
function renderPresident(president = {}) {
  const title = $("#presidentTitle");
  const description = $("#presidentDescription");
  const image = $("#presidentImage");
  if (title && president.name) {
    const words = president.name.trim().split(/\s+/);
    title.replaceChildren();
    title.append(document.createTextNode(words.shift() || "Президент"));
    if (words.length) {
      title.append(document.createElement("br"));
      title.append(createElement("em", "", words.join(" ")));
    }
  }
  if (description && president.description) {
    description.textContent = president.description;
  }
  if (image && president.image) {
    image.src = resolveSiteAsset(president.image);
    image.alt = `Портрет: ${president.name || "президент города"}`;
  }
}

/* =====================================================
   7. КАРУСЕЛЬ
   Исправлено: если transform не меняется (клик по той же
   точке), transitionend не приходит и карусель зависала.
   Теперь есть страховочный таймер завершения анимации.
===================================================== */
function setupCarousel() {
  const viewport = $("#heroesViewport");
  const track = $("#heroesTrack");
  const previous = $("#heroesPrev");
  const next = $("#heroesNext");
  const dots = $("#carouselDots");
  const counter = $("#carouselCounter");
  if (!viewport || !track || !previous || !next || !dots || !counter) return;

  const originals = [...track.children];
  const total = originals.length;
  if (!total) return;

  let visibleCount = getVisibleCount();
  let position = visibleCount;
  let isAnimating = false;
  let startX = null;
  let safetyTimer = 0;

  function getVisibleCount() {
    if (window.matchMedia("(max-width: 760px)").matches) return 1;
    if (window.matchMedia("(max-width: 1050px)").matches) return 2;
    return 3;
  }

  function realIndex() {
    return (((position - visibleCount) % total) + total) % total;
  }

  function updateCounterAndDots() {
    const active = realIndex();
    counter.innerHTML = `${String(active + 1).padStart(2, "0")} <i>/</i> ${String(total).padStart(2, "0")}`;
    $$(".carousel-dot", dots).forEach((dot, index) => {
      dot.setAttribute("aria-current", index === active ? "true" : "false");
      dot.setAttribute("aria-label", `Показать карточку ${index + 1}`);
    });
  }

  function measureAndPosition(animate = false) {
    const first = track.firstElementChild;
    if (!first) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = first.getBoundingClientRect().width + gap;
    track.style.transition = animate
      ? "transform .55s cubic-bezier(.22,.75,.22,1)"
      : "none";
    track.style.transform = `translate3d(${-position * step}px, 0, 0)`;
    if (!animate) {
      requestAnimationFrame(() => {
        track.style.transition = "transform .55s cubic-bezier(.22,.75,.22,1)";
      });
    }
  }

  function buildDots() {
    dots.replaceChildren();
    originals.forEach((_, index) => {
      const dot = createElement("button", "carousel-dot");
      dot.type = "button";
      dot.addEventListener("click", () => goTo(index));
      dots.append(dot);
    });
  }

  function rebuild(preserveIndex = 0) {
    window.clearTimeout(safetyTimer);
    visibleCount = getVisibleCount();
    position = visibleCount + preserveIndex;
    isAnimating = false;
    track.replaceChildren();
    const before = originals
      .slice(-visibleCount)
      .map((card) => card.cloneNode(true));
    const after = originals
      .slice(0, visibleCount)
      .map((card) => card.cloneNode(true));
    [...before, ...originals, ...after].forEach((card, index) => {
      if (index < visibleCount || index >= visibleCount + total) {
        card.setAttribute("aria-hidden", "true");
      } else {
        card.removeAttribute("aria-hidden");
      }
      track.append(card);
    });
    track.style.setProperty("--visible-count", String(visibleCount));
    buildDots();
    measureAndPosition(false);
    updateCounterAndDots();
  }

  function finishAnimation() {
    if (!isAnimating) return;
    window.clearTimeout(safetyTimer);
    if (position >= visibleCount + total) {
      position = visibleCount;
      measureAndPosition(false);
    } else if (position < visibleCount) {
      position = visibleCount + total - 1;
      measureAndPosition(false);
    }
    isAnimating = false;
    updateCounterAndDots();
  }

  function startAnimation() {
    isAnimating = true;
    window.clearTimeout(safetyTimer);
    safetyTimer = window.setTimeout(finishAnimation, 700);
    measureAndPosition(true);
    updateCounterAndDots();
  }

  function goTo(index) {
    if (isAnimating) return;
    position = visibleCount + (((index % total) + total) % total);
    startAnimation();
  }

  function move(direction) {
    if (isAnimating) return;
    position += direction;
    startAnimation();
  }

  track.addEventListener("transitionend", (event) => {
    if (event.propertyName !== "transform") return;
    finishAnimation();
  });

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));

  viewport.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    }
  });

  viewport.addEventListener(
    "pointerdown",
    (event) => {
      startX = event.clientX;
    },
    { passive: true },
  );
  viewport.addEventListener(
    "pointerup",
    (event) => {
      if (startX === null) return;
      const distance = event.clientX - startX;
      if (Math.abs(distance) > 45) move(distance > 0 ? -1 : 1);
      startX = null;
    },
    { passive: true },
  );
  viewport.addEventListener("pointercancel", () => {
    startX = null;
  });

  rebuild(0);

  let resizeTimer;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const newVisibleCount = getVisibleCount();
      if (newVisibleCount !== visibleCount) {
        rebuild(realIndex());
      } else {
        measureAndPosition(false);
      }
    }, 120);
  });
}

/* =====================================================
   7.5 ЛОГОТИПЫ БРЕНДА
===================================================== */
function setupBrandLogos() {
  $$(".brand-logo").forEach((image) => {
    const alternatives = [
      "image/logo.webp",
      "image/logo.jpg",
      "image/logo.jpeg",
      "image/logo.svg",
    ];
    let nextAlternative = 0;

    image.addEventListener("error", () => {
      if (nextAlternative < alternatives.length) {
        image.src = resolveSiteAsset(alternatives[nextAlternative++]);
      } else {
        image.classList.add("brand-logo-unavailable");
        image.alt = "Логотип Щёлково";
      }
    });

    // If the initial logo.png request failed before this listener was attached.
    if (image.complete && image.naturalWidth === 0) {
      image.dispatchEvent(new Event("error"));
    }
  });
}

/* =====================================================
   8. МОБИЛЬНОЕ МЕНЮ
===================================================== */
function setupMobileNavigation() {
  const toggle = $("#menuToggle");
  const nav = $("#mainNav");
  if (!toggle || !nav) return;

  let touchStartY = null;

  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Открыть меню");
    nav.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  }

  function openMenu() {
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Закрыть меню");
    nav.classList.add("is-open");
    document.body.classList.add("menu-open");
  }

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    if (isOpen) closeMenu();
    else openMenu();
  });

  // Закрываем меню после перехода к разделу.
  $$('a[href^="#"]', nav).forEach((link) =>
    link.addEventListener("click", closeMenu),
  );

  // Клик вне компактной панели закрывает её, но не блокирует страницу.
  document.addEventListener("click", (event) => {
    if (toggle.getAttribute("aria-expanded") !== "true") return;
    if (nav.contains(event.target) || toggle.contains(event.target)) return;
    closeMenu();
  });

  // Свайп вниз по экрану закрывает меню. Прокрутка страницы остаётся доступной.
  document.addEventListener("touchstart", (event) => {
    if (toggle.getAttribute("aria-expanded") !== "true") return;
    touchStartY = event.touches[0]?.clientY ?? null;
  }, { passive: true });

  document.addEventListener("touchend", (event) => {
    if (touchStartY === null) return;
    const endY = event.changedTouches[0]?.clientY ?? touchStartY;
    if (endY - touchStartY > 58) closeMenu();
    touchStartY = null;
  }, { passive: true });

  document.addEventListener("touchcancel", () => {
    touchStartY = null;
  }, { passive: true });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  // При переходе на широкий экран убираем мобильное состояние.
  window.matchMedia("(min-width: 761px)").addEventListener?.("change", (event) => {
    if (event.matches) closeMenu();
  });
}

/* =====================================================
   9. АНИМАЦИЯ ПОЯВЛЕНИЯ
===================================================== */
function setupReveal() {
  const elements = $$(".reveal");
  document.documentElement.classList.add("js-reveal-ready");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
  );
  elements.forEach((element) => observer.observe(element));
}

/* =====================================================
   10. КНОПКА НАВЕРХ
===================================================== */
function setupBackToTop() {
  const button = $("#backToTop");
  if (!button) return;
  const update = () =>
    button.classList.toggle("is-visible", window.scrollY > 650);
  window.addEventListener("scroll", update, { passive: true });
  update();
  button.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" }),
  );
}

/* =====================================================
   11. ФОРМА ОБРАТНОЙ СВЯЗИ
===================================================== */
function showFormStatus(message, type = "") {
  const status = $("#formStatus");
  if (!status) return;
  status.textContent = message;
  status.classList.remove("is-success", "is-error");
  if (type) status.classList.add(type);
}

function setupFeedbackForm() {
  const form = $("#feedbackForm");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") || "").trim(),
      contact: String(formData.get("contact") || "").trim(),
      message: String(formData.get("message") || "").trim(),
    };
    const submit = $("button[type='submit']", form);
    if (submit) {
      submit.disabled = true;
      submit.textContent = "Отправляем…";
    }
    showFormStatus("Проверяем соединение…");
    try {
      const response = await fetch(new URL("api/feedback", getSiteAssetBase()), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if ([404, 405, 501].includes(response.status)) {
          throw new TypeError("Backend недоступен.");
        }
        throw new Error(result.error || "Не удалось отправить сообщение.");
      }
      form.reset();
      showFormStatus(
        "Спасибо! Сообщение сохранено на сервере проекта.",
        "is-success",
      );
    } catch (error) {
      if (
        error instanceof TypeError ||
        /Failed to fetch|NetworkError/i.test(error.message)
      ) {
        try {
          const key = "shchelkovo-feedback-drafts";
          const saved = JSON.parse(localStorage.getItem(key) || "[]");
          saved.push({ ...payload, savedAt: new Date().toISOString() });
          localStorage.setItem(key, JSON.stringify(saved.slice(-20)));
          form.reset();
          showFormStatus(
            "Сервер не запущен. Сообщение сохранено только в этом браузере; для отправки на сервер запустите npm start.",
            "is-success",
          );
        } catch (storageError) {
          showFormStatus(
            "Не удалось сохранить сообщение. Запустите сайт через Node.js: npm start.",
            "is-error",
          );
        }
      } else {
        showFormStatus(
          error.message || "Ошибка отправки. Попробуйте ещё раз.",
          "is-error",
        );
      }
    } finally {
      if (submit) {
        submit.disabled = false;
        submit.innerHTML =
          'Отправить сообщение <span aria-hidden="true">↗</span>';
      }
    }
  });
}

/* =====================================================
   12. ЗАГЛУШКИ ДЛЯ ИЗОБРАЖЕНИЙ
===================================================== */
function setImageOrFallback(image, fallbackSelector) {
  if (!image) return;
  const fallback = $(fallbackSelector, image.parentElement);
  const showFallback = () => {
    image.hidden = true;
    if (fallback) fallback.style.display = "flex";
  };
  image.addEventListener("error", showFallback, { once: true });
  if (image.complete && image.naturalWidth === 0) showFallback();
}

/* =====================================================
   12.5. ИНТЕРАКТИВНОЕ 3D-ЯЙЦО
   Ключевые исправления:
   • Three.js 0.152.2 — UMD-сборка реально существует на CDN
     (в 0.160.x файл three.min.js удалён, были 404).
   • Пиксели фотографии проверяются обратным чтением:
     чёрный/пустой кадр отбрасывается, пробуется следующий
     файл, затем — процедурная скорлупа. Яйцо больше
     не может стать чёрным молча.
   • Корректная работа с цветом на любой версии Three.js.
   • Плавное вращение с инерцией, зум колесом/щипком,
     сброс вида, перезагрузка фото, качество, тень.
===================================================== */
async function loadThreeLibrary() {
  const isUsableThree = (api) => Boolean(
    api &&
    typeof api.WebGLRenderer === "function" &&
    typeof api.SphereGeometry === "function" &&
    typeof api.MeshStandardMaterial === "function" &&
    typeof api.CanvasTexture === "function"
  );

  // Переиспользуем библиотеку только если это действительно полная сборка Three.js.
  if (isUsableThree(window.THREE)) return window.THREE;

  const sources = [
    "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.152.2/three.min.js",
    "https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js",
    "https://unpkg.com/three@0.152.2/build/three.min.js",
  ];

  for (const source of sources) {
    try {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        const timeout = window.setTimeout(() => {
          script.remove();
          reject(new Error(`Истекло время загрузки Three.js: ${source}`));
        }, 12000);
        script.src = source;
        script.async = true;
        script.onload = () => {
          window.clearTimeout(timeout);
          if (isUsableThree(window.THREE)) resolve();
          else reject(new Error(`CDN загрузил файл, но глобальная сборка THREE неполная: ${source}`));
        };
        script.onerror = () => {
          window.clearTimeout(timeout);
          script.remove();
          reject(new Error(`Не удалось загрузить Three.js: ${source}`));
        };
        document.head.appendChild(script);
      });

      if (isUsableThree(window.THREE)) return window.THREE;
    } catch (error) {
      console.warn("[3D egg] Резервный источник Three.js недоступен:", error.message);
    }
  }

  throw new Error("Three.js не загрузился ни с одного CDN. Проверь подключение к интернету и блокировщики CDN.");
}

async function setupEggExperience() {
  const mount = $("#eggCanvas");
  if (!mount) return;
  const status = $("#eggStatus");
  const fallback = $("#eggStaticFallback");
  const spinToggle = $("#eggSpinToggle");
  const directionToggle = $("#eggSpinDirection");
  const controlsBox = $(".egg-controls");

  const setStatus = (text) => {
    if (status) status.textContent = text;
  };
  const showFallback = (message) => {
    if (fallback) fallback.hidden = false;
    setStatus(message);
  };

  let THREE;
  try {
    THREE = await loadThreeLibrary();
  } catch (error) {
    console.error("[3D egg] Не удалось загрузить Three.js:", error);
    showFallback(
      "Не удалось загрузить 3D-модуль. Проверь подключение к интернету; ниже доступна фотография в форме яйца.",
    );
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch (error) {
    showFallback(
      "Браузер не поддерживает WebGL. Можно посмотреть на фотографию в форме яйца ниже.",
    );
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Управление цветом, совместимое со старыми и новыми сборками.
  if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } else if ("outputEncoding" in renderer && THREE.sRGBEncoding !== undefined) {
    renderer.outputEncoding = THREE.sRGBEncoding;
  }
  const revision = Number(THREE.REVISION) || 0;
  let legacyLights = revision < 155;
  try {
    if ("useLegacyLights" in renderer) {
      renderer.useLegacyLights = true;
      legacyLights = true;
    }
  } catch (error) {
    /* свойство могло быть удалено в новых сборках */
  }
  const lightScale = legacyLights ? 1 : Math.PI;

  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  const HOME_DISTANCE = 5.8;
  const MIN_DISTANCE = 3.6;
  const MAX_DISTANCE = 9.5;
  camera.position.set(0, 0.04, HOME_DISTANCE);

  scene.add(new THREE.HemisphereLight(0xfff6df, 0x476d49, 1.2 * lightScale));
  scene.add(new THREE.AmbientLight(0xffffff, 0.25 * lightScale));

  const keyLight = new THREE.DirectionalLight(0xfff3d9, 2.2 * lightScale);
  keyLight.position.set(-3.8, 5.2, 4.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.1;
  keyLight.shadow.camera.far = 18;
  keyLight.shadow.camera.left = -3.5;
  keyLight.shadow.camera.right = 3.5;
  keyLight.shadow.camera.top = 3.5;
  keyLight.shadow.camera.bottom = -3.5;
  keyLight.shadow.camera.updateProjectionMatrix();
  keyLight.shadow.bias = -0.00025;
  keyLight.shadow.radius = 5;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd5edff, 0.7 * lightScale);
  fillLight.position.set(4, 1.5, 2.8);
  scene.add(fillLight);

  const eggGeometry = new THREE.SphereGeometry(1, 112, 80);
  const vertices = eggGeometry.attributes.position;
  for (let index = 0; index < vertices.count; index += 1) {
    const x = vertices.getX(index);
    const y = vertices.getY(index);
    const z = vertices.getZ(index);
    const widthFactor = 1 - 0.19 * y;
    vertices.setXYZ(index, x * widthFactor, y * 1.42, z * widthFactor);
  }
  eggGeometry.computeVertexNormals();

  const eggMaterial = new THREE.MeshStandardMaterial({
    color: 0xf0e8d6,
    roughness: 0.43,
    metalness: 0.015,
  });
  const egg = new THREE.Mesh(eggGeometry, eggMaterial);
  egg.castShadow = true;
  egg.receiveShadow = true;

  const eggPivot = new THREE.Group();
  eggPivot.rotation.z = -0.105;
  eggPivot.position.y = 0.025;
  eggPivot.add(egg);
  scene.add(eggPivot);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.ShadowMaterial({ opacity: 0.27 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.49;
  ground.receiveShadow = true;
  scene.add(ground);

  /* ---------- Текстура: загрузка + проверка пикселей ---------- */
  // Корень сайта определяем по URL подключённого script.js.
  // Это надёжнее абсолютного /image/... на GitHub Pages, где сайт
  // находится во вложенном пути /имя-репозитория/.
  function getProjectBaseUrl() {
    const scriptElement = [...document.scripts].find((item) =>
      /(?:^|\/)script\.js(?:\?|$)/i.test(item.getAttribute("src") || "")
    );
    if (scriptElement?.src) return new URL(".", scriptElement.src);
    return new URL(getSiteAssetBase());
  }

  const projectBaseUrl = getProjectBaseUrl();
  const texturePaths = [
    "image/eggs.png",
    "image/eggs.jpg",
    "image/eggs.webp",
    "image/eggs.jpeg",
    "image/egg.png",
    "image/egg.jpg",
  ];

  async function loadImage(relativePath) {
    const resolved = new URL(relativePath, projectBaseUrl);

    // Через fetch получаем понятную ошибку 404/HTML вместо тихого onerror.
    // Blob URL также позволяет безопасно прочитать пиксели через canvas.
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      const response = await fetch(resolved.href, {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
        headers: { Accept: "image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8,*/*;q=0.5" },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} при загрузке ${resolved.pathname}`);
      }

      const blob = await response.blob();
      if (!blob.size) throw new Error(`Файл ${resolved.pathname} пустой`);
      if (blob.type && !blob.type.startsWith("image/")) {
        throw new Error(`Вместо изображения получен ${blob.type || "неизвестный тип"} (${resolved.pathname})`);
      }

      const objectUrl = URL.createObjectURL(blob);
      try {
        const image = new Image();
        image.decoding = "async";
        image.src = objectUrl;
        if (typeof image.decode === "function") {
          await image.decode();
        } else {
          await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = () => reject(new Error(`Браузер не смог декодировать ${resolved.pathname}`));
          });
        }
        if (!image.naturalWidth || !image.naturalHeight) {
          throw new Error(`Изображение ${resolved.pathname} декодировалось без размеров`);
        }
        return { image, sourceUrl: resolved.href };
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    }

    // Резерв для локального file://-просмотра без HTTP-сервера.
    const image = new Image();
    image.decoding = "async";
    image.src = resolved.href;
    if (typeof image.decode === "function") {
      await image.decode();
    } else {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error(`Не удалось загрузить ${resolved.href}`));
      });
    }
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error(`Изображение ${resolved.href} не содержит пикселей`);
    }
    return { image, sourceUrl: resolved.href };
  }

  function inspectTextureCanvas(context, width, height) {
    const data = context.getImageData(0, 0, width, height).data;
    const step = Math.max(1, Math.floor((width * height) / 4096));
    let count = 0,
      sum = 0,
      sumSquares = 0,
      max = 0;
    for (let pixel = 0; pixel < width * height; pixel += step) {
      const offset = pixel * 4;
      const luminance =
        0.2126 * data[offset] +
        0.7152 * data[offset + 1] +
        0.0722 * data[offset + 2];
      sum += luminance;
      sumSquares += luminance * luminance;
      if (luminance > max) max = luminance;
      count += 1;
    }
    const mean = sum / count;
    const deviation = Math.sqrt(Math.max(0, sumSquares / count - mean * mean));
    return { mean, deviation, max };
  }

  function configureTexture(texture) {
    // В Three.js r152+ используется colorSpace, в старых сборках — encoding.
    if ("colorSpace" in texture && THREE.SRGBColorSpace) {
      texture.colorSpace = THREE.SRGBColorSpace;
    } else if (THREE.sRGBEncoding !== undefined) {
      texture.encoding = THREE.sRGBEncoding;
    }
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    return texture;
  }

  function applyEggTexture(texture, message) {
    // Стандартный PBR-материал оставляет объём и реагирует на свет сцены.
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      color: 0xffffff,
      roughness: 0.68,
      metalness: 0.0,
    });
    material.needsUpdate = true;
    const previous = egg.material;
    egg.material = material;
    if (previous) {
      if (previous.map) previous.map.dispose();
      previous.dispose();
    }
    // Do not hide the visible photo fallback here. Hide it only after the
    // renderer has successfully drawn at least one frame with this texture.
    setStatus(message);
  }

  // Запасная скорлупа: детерминированный рисунок, чтобы яйцо
  // всегда выглядело живым, даже если фото отсутствует/битое.
  function createProceduralEggTexture() {
    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d", { alpha: false });
    let seed = 20261226;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const base = context.createLinearGradient(0, 0, 0, size);
    base.addColorStop(0, "#f7f0de");
    base.addColorStop(0.55, "#f0e6cc");
    base.addColorStop(1, "#e4d5b4");
    context.fillStyle = base;
    context.fillRect(0, 0, size, size);
    for (let i = 0; i < 26; i += 1) {
      const x = random() * size;
      const y = random() * size;
      const radius = 60 + random() * 200;
      const blotch = context.createRadialGradient(x, y, 0, x, y, radius);
      blotch.addColorStop(0, `rgba(172, 148, 104, ${0.05 + random() * 0.09})`);
      blotch.addColorStop(1, "rgba(172, 148, 104, 0)");
      context.fillStyle = blotch;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    for (let i = 0; i < 1100; i += 1) {
      const x = random() * size;
      const y = random() * size;
      const radius = 0.5 + random() * 1.9;
      const olive = random() > 0.72;
      context.fillStyle = olive
        ? `rgba(111, 122, 82, ${0.05 + random() * 0.2})`
        : `rgba(122, 96, 60, ${0.05 + random() * 0.24})`;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
    return configureTexture(new THREE.CanvasTexture(canvas));
  }

  let textureBusy = false;

  async function loadEggTexture() {
    if (textureBusy) return;
    textureBusy = true;
    const failures = [];

    try {
      for (const relativePath of texturePaths) {
        try {
          setStatus(`Проверяю фотографию: ${relativePath}…`);
          const { image, sourceUrl } = await loadImage(relativePath);
          const scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight));
          const width = Math.max(1, Math.round(image.naturalWidth * scale));
          const height = Math.max(1, Math.round(image.naturalHeight * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const context = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
          if (!context) throw new Error("Не удалось создать 2D-контекст canvas");

          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, width, height);
          context.drawImage(image, 0, 0, width, height);

          // Читаем декодированные пиксели, а не доверяем одному onload.
          const stats = inspectTextureCanvas(context, width, height);
          console.info(
            `[3D egg] ${sourceUrl}: ${width}×${height}; яркость ${stats.mean.toFixed(1)}; разброс ${stats.deviation.toFixed(1)}`
          );
          if (!Number.isFinite(stats.mean) || stats.max < 12) {
            throw new Error("изображение декодировалось в чёрный/пустой кадр");
          }
          if (stats.deviation < 2) {
            throw new Error("изображение почти однотонное, это не ожидаемая фотография");
          }

          const texture = configureTexture(new THREE.CanvasTexture(canvas));
          applyEggTexture(
            texture,
            ` Потяни яйцо, чтобы повернуть его.`,
          );
          console.info("[3D egg] Текстура успешно применена:", sourceUrl);
          return;
        } catch (error) {
          const reason = error?.message || String(error);
          failures.push(`${relativePath}: ${reason}`);
          console.warn(`[3D egg] Не удалось использовать ${relativePath}:`, reason);
        }
      }

      // Процедурная текстура гарантирует, что модель не будет чёрной.
      applyEggTexture(createProceduralEggTexture(), "Фотография не загрузилась. Показана запасная текстура; подробности — в консоли браузера (F12). ");
      console.error("[3D egg] Все варианты фотографии отклонены:\n" + failures.join("\n"));
      if (status && failures.length) {
        status.title = failures.join(" | ");
      }
    } finally {
      textureBusy = false;
    }
  }

  /* ---------- Состояние вида и управление ---------- */
  const view = {
    rotationX: 0,
    rotationY: 0,
    targetX: 0,
    targetY: 0,
    distance: HOME_DISTANCE,
    targetDistance: HOME_DISTANCE,
    spinning: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    direction: 1,
    dragging: false,
  };
  const pointers = new Map();
  let lastPinchDistance = 0;

  function resetView() {
    const twoPi = Math.PI * 2;
    let normalized = ((view.rotationY % twoPi) + twoPi) % twoPi;
    if (normalized > Math.PI) normalized -= twoPi;
    view.rotationY = normalized;
    view.targetY = 0;
    view.targetX = 0;
    view.targetDistance = HOME_DISTANCE;
  }

  function refreshControls() {
    if (spinToggle) {
      spinToggle.textContent = view.spinning
        ? "Ⅱ  Пауза"
        : "▶  Вращать";
      spinToggle.setAttribute("aria-pressed", String(view.spinning));
    }
    if (directionToggle) {
      directionToggle.textContent =
        view.direction > 0 ? "⟳  Направление" : "⟲  Направление";
      directionToggle.setAttribute(
        "aria-label",
        view.direction > 0
          ? "Изменить направление вращения на обратное"
          : "Изменить направление вращения на прямое",
      );
    }
  }

  if (spinToggle) {
    spinToggle.addEventListener("click", () => {
      view.spinning = !view.spinning;
      refreshControls();
    });
  }
  if (directionToggle) {
    directionToggle.addEventListener("click", () => {
      view.direction *= -1;
      refreshControls();
    });
  }

  // Дополнительные компактные кнопки управления: масштаб и сброс ракурса.
  function addControl(label, title, onClick, primary = false, iconOnly = false) {
    if (!controlsBox) return null;
    const button = createElement(
      "button",
      primary ? "egg-control egg-control-primary" : "egg-control",
      label,
    );
    button.type = "button";
    button.title = title;
    button.setAttribute("aria-label", title);
    if (iconOnly) button.classList.add("egg-control-icon");
    button.addEventListener("click", onClick);
    controlsBox.append(button);
    return button;
  }

  addControl("−", "Уменьшить яйцо", () => {
    view.targetDistance = clamp(
      view.targetDistance + 0.7,
      MIN_DISTANCE,
      MAX_DISTANCE,
    );
  }, false, true);

  addControl("+", "Увеличить яйцо", () => {
    view.targetDistance = clamp(
      view.targetDistance - 0.7,
      MIN_DISTANCE,
      MAX_DISTANCE,
    );
  }, false, true);

  addControl("↺", "Вернуть исходный ракурс", resetView, false, true);

  const canvas = renderer.domElement;
  canvas.style.touchAction = "none";
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute(
    "aria-label",
    "Интерактивное 3D-яйцо: перетаскивание вращает, колесо меняет масштаб",
  );
  canvas.addEventListener("focus", () => {
    canvas.style.boxShadow = "0 0 0 3px rgba(243,217,141,.8)";
  });
  canvas.addEventListener("blur", () => {
    canvas.style.boxShadow = "none";
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    view.dragging = true;
  });
  canvas.addEventListener("pointermove", (event) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) {
      view.targetY += (event.clientX - previous.x) * 0.008;
      view.targetX = clamp(
        view.targetX + (event.clientY - previous.y) * 0.005,
        -0.55,
        0.55,
      );
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinchDistance > 0 && distance > 0) {
        view.targetDistance = clamp(
          view.targetDistance * (lastPinchDistance / distance),
          MIN_DISTANCE,
          MAX_DISTANCE,
        );
      }
      lastPinchDistance = distance;
    }
  });
  const endPointer = (event) => {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) lastPinchDistance = 0;
    if (pointers.size === 0) view.dragging = false;
  };
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  canvas.addEventListener("lostpointercapture", endPointer);

  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      view.targetDistance = clamp(
        view.targetDistance + event.deltaY * 0.0012 * view.targetDistance,
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
    },
    { passive: false },
  );

  canvas.addEventListener("dblclick", resetView);

  canvas.addEventListener("keydown", (event) => {
    const step = 0.18;
    if (event.key === "ArrowLeft") {
      view.targetY -= step;
      event.preventDefault();
    }
    if (event.key === "ArrowRight") {
      view.targetY += step;
      event.preventDefault();
    }
    if (event.key === "ArrowUp") {
      view.targetX = clamp(view.targetX - step * 0.5, -0.55, 0.55);
      event.preventDefault();
    }
    if (event.key === "ArrowDown") {
      view.targetX = clamp(view.targetX + step * 0.5, -0.55, 0.55);
      event.preventDefault();
    }
    if (event.key === "+" || event.key === "=") {
      view.targetDistance = clamp(
        view.targetDistance - 0.7,
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
      event.preventDefault();
    }
    if (event.key === "-" || event.key === "_") {
      view.targetDistance = clamp(
        view.targetDistance + 0.7,
        MIN_DISTANCE,
        MAX_DISTANCE,
      );
      event.preventDefault();
    }
    if (event.key === "0") {
      resetView();
      event.preventDefault();
    }
  });

  /* ---------- Размеры и единственный цикл рендера ---------- */
  function resizeRenderer() {
    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resizeRenderer();
  if ("ResizeObserver" in window) {
    new ResizeObserver(resizeRenderer).observe(mount);
  } else {
    window.addEventListener("resize", resizeRenderer, { passive: true });
  }

  let inView = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
      },
      { rootMargin: "120px" },
    ).observe(mount);
  }

  let previousFrameTime = 0;
  let firstTexturedFramePresented = false;
  function animate(frameTime) {
    window.requestAnimationFrame(animate);
    const delta = previousFrameTime
      ? Math.min((frameTime - previousFrameTime) / 1000, 0.05)
      : 0;
    previousFrameTime = frameTime;

    if (
      view.spinning &&
      !view.dragging &&
      document.visibilityState === "visible"
    ) {
      view.targetY += delta * 0.38 * view.direction;
    }
    const ease = Math.min(1, delta * 8);
    view.rotationY += (view.targetY - view.rotationY) * ease;
    view.rotationX += (view.targetX - view.rotationX) * ease;
    view.distance += (view.targetDistance - view.distance) * ease;

    egg.rotation.y = view.rotationY;
    egg.rotation.x = view.rotationX;
    camera.position.z = view.distance;
    camera.lookAt(0, 0, 0);

    if (inView && document.visibilityState === "visible") {
      renderer.render(scene, camera);
      if (!firstTexturedFramePresented && egg.material && egg.material.map) {
        firstTexturedFramePresented = true;
        if (fallback) fallback.hidden = true;
      }
    }
  }

  refreshControls();
  setStatus("Загружаем фотографию для оболочки яйца…");
  loadEggTexture();
  window.requestAnimationFrame(animate);
}

/* =====================================================
   13. ЗАПУСК
===================================================== */
async function init() {
  resolveStaticImagePaths();
  const year = $("#currentYear");
  if (year) year.textContent = String(new Date().getFullYear());

  const data = await loadSiteData();
  renderAdvantages(data.advantages || FALLBACK_DATA.advantages);
  renderLeaders(data.leaders || FALLBACK_DATA.leaders);
  renderPresident(data.president || FALLBACK_DATA.president);

  // Сначала весь сайт становится рабочим, 3D — последним.
  setupBrandLogos();
  setupReveal();
  setupCarousel();
  setupMobileNavigation();
  setupFeedbackForm();
  setupBackToTop();

  $$('img[data-fallback="emblem"]').forEach((image) =>
    setImageOrFallback(image, ".emblem-fallback"),
  );
  $$('img[data-fallback="president"]').forEach((image) =>
    setImageOrFallback(image, ".president-fallback"),
  );

  try {
    await setupEggExperience();
  } catch (error) {
    console.error("[3D egg] Не удалось инициализировать 3D-сцену:", error);
    const fallback = $("#eggStaticFallback");
    const status = $("#eggStatus");
    if (fallback) fallback.hidden = false;
    if (status)
      status.textContent =
        "3D-просмотр временно недоступен. Остальные разделы сайта работают.";
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
