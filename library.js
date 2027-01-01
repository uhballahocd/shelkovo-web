"use strict";

(() => {
  // Project asset root is supplied by the page bootstrap; this avoids HTML Preview base-URL quirks.
  const ASSET_BASE = window.SHELKOVO_ASSET_ROOT || new URL("./", document.currentScript ? document.currentScript.src : location.href).href;
  const ASSET_VERSION = "20270101-assets-relinked-4";
  const asset = (path) => {
    const url = new URL(String(path).replace(/^\.\//, ""), ASSET_BASE);
    url.searchParams.set("v", ASSET_VERSION);
    return url.href;
  };

  // Статические иллюстрации страницы также привязываем к корню репозитория,
  // а не к base href, который может добавлять HTML Preview.
  function resolveStaticImages() {
    document.querySelectorAll('img[src]').forEach((image) => {
      const src = image.getAttribute("src") || "";
      if (src && !/^(?:[a-z][a-z0-9+.-]*:|\/|#|data:)/i.test(src)) {
        image.crossOrigin = "anonymous";
        image.src = asset(src);
      }
    });
  }
  resolveStaticImages();

  const BOOKS = [
    { number: 1, title: "Михаил Конорев и 4 боба угадай где.", cover: "image/Tales/Tale1.jpg", year: 2025, hasText: true,
      annotation: "Пародийное сказание о Михаиле Конореве, который меняет корову на горсть волшебных бобов. Стебель вырастает до неба, а за облаками героя ждут дом великана, золото, золотая курица и арфа." },
    { number: 2, title: "Три неодушевлённых предмета", cover: "image/Tales/Tale2.jpg", year: 2025, hasText: true,
      annotation: "Ироничная сказка о Мамуте Рахале, который забредает в дом трёх необычных хозяев — Доктора Чугуновича, Паштета Офишаловича и Тумбы Офишаловича. Перепутав их чашки, стулья и кровати, незваный гость оставляет после себя беспорядок и вынужден спасаться бегством, когда хозяева возвращаются." },
    { number: 3, title: "Репетитор в стране веществ", cover: "image/Tales/Tale3.jpg", year: 2026, hasText: true,
      annotation: "Сказочное путешествие Репетитора по странной стране под землёй: банковская нора, необычные существа, запутанные уроки, морские истории и суд, где порядок постоянно меняется. Для публичного каталога подготовлена редакция с нейтральной заменой отдельных неприемлемых эпизодов." },
    { number: 4, title: "Сабля Панза", cover: "image/Tales/Tale4.jpg", year: 2026, hasText: true,
      annotation: "Рыцарское сказание о мессере Жан-Батисте Дежане. Чтобы спасти Жозефину и разрушить чары колдуна Ббурона, ему предстоит пройти через Сильванорский лес, получить загадочную саблю у хранителя озера и доказать, что честь важнее лёгкой победы." },
    { number: 5, title: "Маленький Тумба", cover: "image/Tales/Tale5.jpg", year: 2026, hasText: true,
      annotation: "Вольное сказочное переложение о маленьком Тумбе и взрослом рассказчике, который встречает его в пустыне после вынужденной посадки. Через необычные планеты, странных взрослых и разговоры о дружбе история напоминает, что самое важное не всегда видно с первого взгляда." },
    { number: 6, title: "Финансовая королева Зоя", cover: "image/Tales/Tale6.jpg", year: 2026, hasText: true,
      annotation: "Сборник сказочных переложений, в котором волшебная бабочка тролля Тумбы меняет взгляд героев на мир. В центре дальнейшей истории — Исаев и Репетитор, разлучённые чарами, а также странствия героини через необычные королевства и встречи с чудесными персонажами." },
    { number: 7, title: "Карманный Кот", cover: "image/Tales/Tale7.jpg", year: 2026, hasText: true,
      annotation: "Мрачная сказка о Сане Иксайлере, который после случайной встречи в Чернобаевском лесу замечает загадочного высокого кота. За праздничным ужином знакомство превращается в опасную тайну; лунная дорога приводит мальчика в дом без дверей, где хранятся упущенные мгновения и чужие воспоминания." },
    { number: 8, title: "Красная Ларпочка", cover: "image/Tales/Tale8.jpg", year: 2026, hasText: true,
      annotation: "Свободная пародия на сказку о Красной Шапочке: Паштетик отправляется в гости к дедушке с необычными гостинцами. В лесу его встречает Миша, который пытается опередить героя и попасть в дом раньше него. Путаница, погоня и неожиданные спасения приводят к развязке с дровосеком Дежаном. Внутри — иллюстрации из авторского PDF." },
    { number: 9, title: "Золотой Барон", cover: "image/Tales/Tale9.jpg", year: 2026, hasText: true,
      annotation: "Сказание о Паштете и Тумбе, которые находят золотую собаку, способную исполнять желания. Простая просьба о хлебе постепенно превращается в череду всё более властных притязаний, пока золотое чудо не возвращает героев к прежней жизни. В загруженной рукописи внутренний заголовок — «Золотая рыбка»; в каталоге сохранено название с обложки." },
    { number: 10, title: "Три Пiпочки", cover: "image/Tales/Tale10.jpg", year: 2026, hasText: true,
      annotation: "Пародийная сказка о трёх братьях — Паштетко, Тумбко и Чунко. Пока одни откладывают строительство на потом и возводят ненадёжные жилища, третий строит прочный дом. Появление Мишко превращает беззаботную жизнь братьев в череду испытаний, а финал посвящён их спасению и жизни под одной крышей." },
    { number: 11, title: "О моём перерождении в True Adama", cover: "image/Tales/Tale11.jpg", year: 2026, hasText: true,
      annotation: "Вольная щёлковская история о Сане, который начинает новую жизнь в облике утёнка. Не найдя принятия на птичьем дворе, он проходит через одиночество, суровую зиму и неожиданные встречи, пока весной не открывает своё истинное обличье. Для публичного каталога подготовлена адаптированная редакция без сексуализированных эпизодов с юным персонажем." },
    { number: 12, title: "Спасённый Новый год", cover: "image/Tales/Tale12.jpg", year: 2026, hasText: true,
      annotation: "Новогоднее приключение президента Щёлково Деда Медоеда. Когда Баба Яга похищает подарки для жителей города, Медоед отправляется в заснеженный лес, проходит испытание по армрестлингу и добивается возвращения праздничного груза." }
  ];

  let BOOK_TEXTS = {};
  let currentBook = null;
  let currentPages = [];
  let displayPages = [];
  let fitPagesCache = null;
  let fitSafetyBoost = 0;
  let fitRenderToken = 0;
  let originButton = null;
  let currentPage = 0;
  let pageTurnDirection = "forward";
  let shelfPosition = 0;
  let visibleBooks = 7;
  let readingMode = "scroll";
  let returnInProgress = false;
  let toastTimer = 0;
  let touchStartX = null;
  let resizeTimer = 0;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const track = $("#shelfTrack");
  const shelfWindow = $("#shelfWindow");
  const prev = $("#shelfPrev");
  const next = $("#shelfNext");
  const counter = $("#shelfCounter");
  const dots = $("#shelfDots");
  const toast = $("#libraryToast");
  const reader = $("#libraryReader");
  const detail = $("#bookDetail");
  const reading = $("#bookReading");
  const readerClose = $("#readerClose");

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3000);
  }

  async function loadBookTexts() {
    try {
      const response = await fetch(asset("data/library-book-texts.json"), { cache: "no-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data && typeof data === "object") BOOK_TEXTS = data;
    } catch (error) {
      console.error("Не удалось загрузить тексты книг ЩЭБ:", error);
      showToast("Не удалось загрузить тексты. Проверьте файл data/library-book-texts.json.");
    }
  }

  function currentVisibleBooks() {
    if (window.matchMedia("(max-width: 700px)").matches) return 2;
    if (window.matchMedia("(max-width: 900px)").matches) return 4;
    return 7;
  }

  function createBookButton(book) {
    const slot = document.createElement("div");
    slot.className = "shelf-book-slot";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shelf-book has-cover is-available";
    const colors = ["#493b2c", "#653b2e", "#354a3c", "#6e5635", "#3e3a32", "#704c35", "#3f5147", "#694e3b", "#414c59", "#7b5731", "#4e3a31", "#56452f"];
    const tilts = [-1.2, .7, -.5, .9, -.7, .4, -1, .6, -.3, .8, -.6, .35];
    button.style.setProperty("--book-color", colors[book.number - 1]);
    button.style.setProperty("--book-tilt", `${tilts[book.number - 1]}deg`);
    button.setAttribute("aria-label", `Открыть карточку книги ${book.number}: ${book.title}`);

    const image = document.createElement("img");
    image.crossOrigin = "anonymous";
    image.src = asset(book.cover);
    image.alt = "";
    image.loading = "lazy";
    image.className = "shelf-book-thumb";
    image.addEventListener("error", () => { image.hidden = true; }, { once: true });
    button.append(image);

    const number = document.createElement("span");
    number.className = "shelf-book-number";
    number.textContent = String(book.number).padStart(3, "0");
    const title = document.createElement("span");
    title.className = "shelf-book-title";
    title.textContent = book.title;
    const year = document.createElement("span");
    year.className = "shelf-book-year";
    year.textContent = String(book.year);
    const status = document.createElement("span");
    status.className = "shelf-book-status";
    status.textContent = "ЧИТАТЬ";
    button.append(number, title, year, status);
    button.addEventListener("click", () => openBook(book, button));
    slot.append(button);
    return slot;
  }

  function renderShelf() {
    if (!track) return;
    track.replaceChildren();
    BOOKS.forEach((book) => track.append(createBookButton(book)));
    buildDots();
    positionShelf(false);
  }

  function buildDots() {
    if (!dots) return;
    dots.replaceChildren();
    const maxPosition = Math.max(0, BOOKS.length - currentVisibleBooks());
    for (let i = 0; i <= maxPosition; i += 1) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `shelf-dot${i === shelfPosition ? " is-active" : ""}`;
      dot.setAttribute("aria-label", `Показать книги начиная с номера ${i + 1}`);
      dot.addEventListener("click", () => { shelfPosition = i; positionShelf(); });
      dots.append(dot);
    }
  }

  function positionShelf(animate = true) {
    if (!track) return;
    visibleBooks = currentVisibleBooks();
    shelfPosition = Math.min(shelfPosition, Math.max(0, BOOKS.length - visibleBooks));
    const first = track.querySelector(".shelf-book-slot");
    if (!first) return;
    const gap = Number.parseFloat(getComputedStyle(track).gap) || 0;
    const step = first.getBoundingClientRect().width + gap;
    track.style.transition = animate ? "transform .48s cubic-bezier(.2,.72,.2,1)" : "none";
    track.style.transform = `translate3d(${-shelfPosition * step}px,0,0)`;
    prev.disabled = shelfPosition <= 0;
    next.disabled = shelfPosition >= BOOKS.length - visibleBooks;
    const start = shelfPosition + 1;
    const end = Math.min(BOOKS.length, shelfPosition + visibleBooks);
    counter.innerHTML = `${String(start).padStart(2, "0")}—${String(end).padStart(2, "0")} <span>/</span> ${BOOKS.length}`;
    $$(".shelf-dot", dots).forEach((dot, index) => dot.classList.toggle("is-active", index === shelfPosition));
  }

  prev.addEventListener("click", () => { shelfPosition = Math.max(0, shelfPosition - 1); positionShelf(); });
  next.addEventListener("click", () => { shelfPosition = Math.min(BOOKS.length - visibleBooks, shelfPosition + 1); positionShelf(); });
  shelfWindow.addEventListener("pointerdown", (event) => { touchStartX = event.clientX; }, { passive: true });
  shelfWindow.addEventListener("pointerup", (event) => {
    if (touchStartX === null) return;
    const delta = event.clientX - touchStartX;
    if (Math.abs(delta) > 40) {
      shelfPosition = Math.max(0, Math.min(BOOKS.length - visibleBooks, shelfPosition + (delta < 0 ? 1 : -1)));
      positionShelf();
    }
    touchStartX = null;
  }, { passive: true });
  shelfWindow.addEventListener("pointercancel", () => { touchStartX = null; });

  function makeFlight(book, fromRect, toRect, returning = false) {
    const flight = document.createElement("div");
    flight.className = `book-flight${returning ? " is-returning" : ""}`;
    const img = document.createElement("img");
    img.crossOrigin = "anonymous";
    img.src = asset(book.cover);
    img.alt = "";
    flight.append(img);
    Object.assign(flight.style, {
      left: `${fromRect.left}px`, top: `${fromRect.top}px`,
      width: `${fromRect.width}px`, height: `${fromRect.height}px`
    });
    document.body.append(flight);
    requestAnimationFrame(() => {
      flight.style.left = `${toRect.left}px`;
      flight.style.top = `${toRect.top}px`;
      flight.style.width = `${toRect.width}px`;
      flight.style.height = `${toRect.height}px`;
    });
    return flight;
  }

  function getCoverRect() {
    const cover = $("#detailCover");
    if (cover) return cover.getBoundingClientRect();
    const width = Math.min(290, window.innerWidth * .6);
    const height = width * 1.5;
    return new DOMRect((window.innerWidth - width) / 2, (window.innerHeight - height) / 2, width, height);
  }

  function setReadingMode(mode, resetPage = false) {
    const nextMode = mode === "fit" ? "fit" : "scroll";
    if (readingMode !== nextMode) fitPagesCache = null;
    readingMode = nextMode;
    reader.classList.toggle("reader-fit-screen", readingMode === "fit");
    $$("[data-reading-mode]").forEach((button) => {
      const active = button.dataset.readingMode === readingMode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    try { localStorage.setItem("she-library-reading-mode", readingMode); } catch (_) {}
    if (resetPage) currentPage = 0;
    if (readingMode === "fit") fitSafetyBoost = 0;
    if (reading.classList.contains("is-visible")) {
      if (readingMode === "fit") {
        waitForReaderFonts().then(() => {
          fitPagesCache = null;
          renderSpread();
        });
      } else {
        renderSpread();
      }
    }
  }

  function openBook(book, button) {
    if (returnInProgress) return;
    currentBook = book;
    currentPages = Array.isArray(BOOK_TEXTS[String(book.number)]) ? BOOK_TEXTS[String(book.number)] : [];
    fitPagesCache = null;
    originButton = button;
    currentPage = 0;
    pageTurnDirection = "forward";
    detail.classList.remove("is-visible");
    detail.setAttribute("aria-hidden", "false");
    reading.classList.remove("is-visible");
    reading.setAttribute("aria-hidden", "true");
    detail.style.display = "grid";
    reading.style.display = "none";
    $("#detailTitle").textContent = book.title;
    $("#readingTitle").textContent = book.title;
    $("#detailCoverImage").crossOrigin = "anonymous";
    $("#detailCoverImage").src = asset(book.cover);
    $("#detailCoverImage").alt = `Обложка: ${book.title}`;
    $("#detailAnnotation").textContent = book.annotation;
    $(".detail-cover-caption").textContent = `ФОНД ЩЭБ · ТОМ ${String(book.number).padStart(3, "0")}`;
    $(".detail-meta").textContent = `ИЗДАНИЕ ${book.year} · ${"ПОЛНЫЙ ТЕКСТ ДОСТУПЕН"}`;
    $(".reading-header .reader-kicker").textContent = `ЧИТАЛЬНЫЙ ЗАЛ · ТОМ ${String(book.number).padStart(3, "0")} · ${book.year}`;
    reader.classList.add("is-open");
    reader.setAttribute("aria-hidden", "false");
    document.body.classList.add("reader-open");
    setReadingMode(readingMode, true);
    const from = button.getBoundingClientRect();
    const flight = makeFlight(book, from, getCoverRect());
    window.setTimeout(() => {
      flight.remove();
      detail.classList.add("is-visible");
      readerClose.focus({ preventScroll: true });
    }, 650);
  }

  function renderTextPage(target, paragraphs, pageNumber, empty = false, direction = pageTurnDirection) {
    target.replaceChildren();
    const inner = document.createElement("div");
    inner.className = "book-page-inner";
    const number = document.createElement("span");
    number.className = "book-page-number";
    number.textContent = empty ? "АРХИВНАЯ ЗАПИСЬ" : `— ${pageNumber} —`;
    inner.append(number);

    paragraphs.forEach((item) => {
      if (item && typeof item === "object" && item.type === "image") {
        const figure = document.createElement("figure");
        figure.className = "book-page-illustration";
        const image = document.createElement("img");
        image.className = "book-page-image";
        image.crossOrigin = "anonymous";
        image.src = asset(item.src);
        image.alt = item.alt || "Иллюстрация к произведению";
        image.loading = "lazy";
        image.decoding = "async";
        image.addEventListener("error", () => {
          figure.classList.add("image-missing");
          figure.textContent = "Иллюстрация временно недоступна";
        }, { once: true });
        figure.append(image);
        inner.append(figure);
        return;
      }

      if (item && typeof item === "object" && item.type === "heading") {
        const heading = document.createElement("h3");
        heading.className = "book-page-heading";
        heading.textContent = item.text || "";
        inner.append(heading);
        return;
      }

      const p = document.createElement("p");
      p.textContent = String(item ?? "");
      inner.append(p);
    });
    if (empty) {
      const stamp = document.createElement("span");
      stamp.className = "book-page-empty-stamp";
      stamp.textContent = "РУКОПИСЬ НЕ ПОСТУПИЛА";
      inner.append(stamp);
    }
    target.append(inner);
    target.classList.remove("is-turning", "turn-forward", "turn-backward");
    void target.offsetWidth;
    target.classList.add("is-turning", direction === "backward" ? "turn-backward" : "turn-forward");
  }

  function splitLongParagraph(text, limit) {
    if (text.length <= limit) return [text];
    const sentences = text.match(/[^.!?…]+(?:[.!?…]+|$)/g) || [text];
    const result = [];
    let buffer = "";
    for (const sentence of sentences) {
      const part = sentence.trim();
      if (buffer && buffer.length + part.length + 1 > limit) {
        result.push(buffer);
        buffer = "";
      }
      if (part.length <= limit) {
        buffer = buffer ? `${buffer} ${part}` : part;
      } else {
        const words = part.split(/\s+/);
        let chunk = "";
        for (const word of words) {
          if (chunk && chunk.length + word.length + 1 > limit) {
            result.push(chunk);
            chunk = "";
          }
          chunk = chunk ? `${chunk} ${word}` : word;
        }
        if (chunk) {
          if (buffer) result.push(buffer);
          buffer = chunk;
        }
      }
    }
    if (buffer) result.push(buffer);
    return result;
  }

  // Wait for the actual book fonts before measuring pages. Measuring with a
  // fallback font and rendering later with the downloaded serif font caused
  // the last lines to slip below the paper frame on some devices.
  async function waitForReaderFonts() {
    try {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => window.setTimeout(resolve, 2200))
        ]);
      }
    } catch (_) {}
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }

  // Fit mode paginates against a hidden copy of the real page, using the same
  // CSS classes and fonts as the visible book. A small bottom reserve accounts
  // for fractional line-height / mobile browser rounding differences.
  function makeFitPages(sourcePages) {
    const items = Array.isArray(sourcePages) ? sourcePages.flat(Infinity) : [];
    const pages = [];
    let page = [];
    let measureRoot = null;
    let measureInner = null;
    let canMeasure = false;

    const livePage = $("#bookPageLeft");
    const liveSpread = $("#bookSpread");
    const pageRect = livePage ? livePage.getBoundingClientRect() : null;
    const spreadRect = liveSpread ? liveSpread.getBoundingClientRect() : null;
    const mobile = window.matchMedia("(max-width: 700px)").matches;

    if (pageRect && spreadRect && pageRect.width > 100 && pageRect.height > 180) {
      measureRoot = document.createElement("div");
      measureRoot.className = "library-reader reader-fit-screen reader-measure-root";
      Object.assign(measureRoot.style, {
        position: "fixed",
        left: "-12000px",
        top: "0",
        width: `${window.innerWidth}px`,
        height: `${window.innerHeight}px`,
        display: "block",
        visibility: "hidden",
        opacity: "0",
        pointerEvents: "none",
        zIndex: "-1",
        padding: "0",
        overflow: "hidden"
      });

      const stage = document.createElement("div");
      stage.className = "reader-stage";
      stage.style.width = `${spreadRect.width}px`;
      stage.style.margin = "0";

      const spread = document.createElement("div");
      spread.className = "book-spread";
      spread.style.display = mobile ? "block" : "grid";
      spread.style.width = `${spreadRect.width}px`;
      spread.style.height = `${spreadRect.height}px`;
      spread.style.minHeight = "0";
      spread.style.maxHeight = "none";
      spread.style.filter = "none";

      // Clone the live page shell so inherited layout rules remain identical.
      const measurePage = livePage.cloneNode(false);
      measurePage.removeAttribute("id");
      measurePage.classList.remove("is-turning", "turn-forward", "turn-backward");
      const reserve = (mobile ? 24 : 18) + fitSafetyBoost;
      measurePage.style.width = `${pageRect.width}px`;
      measurePage.style.height = `${Math.max(150, pageRect.height - reserve)}px`;
      measurePage.style.minHeight = "0";
      measurePage.style.display = "block";
      measurePage.style.overflow = "hidden";

      measureInner = document.createElement("div");
      measureInner.className = "book-page-inner";
      measureInner.style.height = "100%";
      measureInner.style.minHeight = "0";
      measureInner.style.overflow = "hidden";

      const pageNumber = document.createElement("span");
      pageNumber.className = "book-page-number";
      pageNumber.textContent = "— 00 —";
      measureInner.append(pageNumber);
      measurePage.append(measureInner);
      spread.append(measurePage);
      stage.append(spread);
      measureRoot.append(stage);
      document.body.append(measureRoot);
      void measureInner.offsetHeight;
      canMeasure = measureInner.clientHeight > 120 && measureInner.clientWidth > 100;
    }

    const makeNode = (item) => {
      if (item && typeof item === "object" && item.type === "heading") {
        const node = document.createElement("h3");
        node.className = "book-page-heading";
        node.textContent = String(item.text || "");
        return node;
      }
      const node = document.createElement("p");
      node.textContent = String(item ?? "");
      return node;
    };

    const resetMeasurePage = () => {
      if (!measureInner) return;
      measureInner.replaceChildren();
      const number = document.createElement("span");
      number.className = "book-page-number";
      number.textContent = "— 00 —";
      measureInner.append(number);
      void measureInner.offsetHeight;
    };

    const flush = () => {
      if (page.length) pages.push(page);
      page = [];
      resetMeasurePage();
    };

    const fitsNode = (node) => {
      if (!canMeasure || !measureInner) return true;
      measureInner.append(node);
      void measureInner.offsetHeight;
      const fits = measureInner.scrollHeight <= measureInner.clientHeight + 0.5 &&
        measureInner.scrollWidth <= measureInner.clientWidth + 0.5;
      node.remove();
      return fits;
    };

    const commit = (item) => {
      page.push(item);
      if (canMeasure && measureInner) {
        measureInner.append(makeNode(item));
        void measureInner.offsetHeight;
      }
    };

    const fitsText = (text) => fitsNode(makeNode(text));

    const addParagraph = (rawText) => {
      const text = String(rawText ?? "").trim();
      if (!text) return;

      if (fitsText(text)) {
        commit(text);
        return;
      }

      if (page.length) flush();

      if (fitsText(text)) {
        commit(text);
        return;
      }

      const sentences = text.match(/[^.!?…]+(?:[.!?…]+|$)/g)
        ?.map((part) => part.trim()).filter(Boolean) || [text];
      let buffer = "";

      const commitBuffer = () => {
        if (!buffer) return;
        commit(buffer);
        buffer = "";
      };

      for (const sentence of sentences) {
        const candidate = buffer ? `${buffer} ${sentence}` : sentence;
        if (fitsText(candidate)) {
          buffer = candidate;
          continue;
        }

        if (buffer) {
          commitBuffer();
          flush();
          if (fitsText(sentence)) {
            buffer = sentence;
            continue;
          }
        }

        const words = sentence.split(/\s+/);
        let chunk = "";
        for (const word of words) {
          const nextChunk = chunk ? `${chunk} ${word}` : word;
          if (fitsText(nextChunk)) {
            chunk = nextChunk;
          } else {
            if (chunk) {
              commit(chunk);
              flush();
              chunk = "";
            }
            if (fitsText(word)) {
              chunk = word;
            } else {
              // Keep a very long indivisible token rather than dropping it.
              commit(word);
              flush();
            }
          }
        }
        if (chunk) {
          commit(chunk);
          flush();
        }
      }
      commitBuffer();
    };

    for (const item of items) {
      if (item && typeof item === "object" && item.type === "image") {
        flush();
        pages.push([item]);
        continue;
      }
      if (item && typeof item === "object" && item.type === "heading") {
        const heading = { type: "heading", text: String(item.text || "") };
        if (!fitsNode(makeNode(heading)) && page.length) flush();
        commit(heading);
        continue;
      }
      addParagraph(item);
    }

    flush();
    if (measureRoot) measureRoot.remove();

    // Fallback only for browsers that cannot measure the hidden page clone.
    if (!canMeasure || pages.length === 0) {
      const limit = mobile ? 1850 : 2600;
      const fallbackPages = [];
      let fallbackPage = [];
      let size = 0;
      const addFallback = (item) => {
        const length = typeof item === "string" ? item.length : 80;
        if (fallbackPage.length && size + length > limit) {
          fallbackPages.push(fallbackPage);
          fallbackPage = [];
          size = 0;
        }
        fallbackPage.push(item);
        size += length + 24;
      };
      items.forEach((item) => {
        if (item && typeof item === "object" && item.type === "image") {
          if (fallbackPage.length) fallbackPages.push(fallbackPage);
          fallbackPage = [];
          size = 0;
          fallbackPages.push([item]);
        } else if (item && typeof item === "object" && item.type === "heading") {
          addFallback(item);
        } else {
          splitLongParagraph(String(item ?? ""), Math.floor(limit * .68)).forEach(addFallback);
        }
      });
      if (fallbackPage.length) fallbackPages.push(fallbackPage);
      return fallbackPages;
    }

    return pages;
  }

  function renderSpread() {
    const mobile = window.matchMedia("(max-width: 700px)").matches;
    const left = $("#bookPageLeft");
    const right = $("#bookPageRight");
    if (readingMode === "fit") {
      const pageBox = left.getBoundingClientRect();
      const fitKey = `${window.innerWidth}x${window.innerHeight}:${Math.round(pageBox.width)}x${Math.round(pageBox.height)}:${fitSafetyBoost}:${document.fonts ? document.fonts.status : "no-font-api"}`;
      if (!fitPagesCache || fitPagesCache.key !== fitKey) {
        fitPagesCache = { key: fitKey, pages: makeFitPages(currentPages) };
      }
      displayPages = fitPagesCache.pages;
    } else {
      displayPages = currentPages;
    }
    const hasText = currentBook && currentBook.hasText && displayPages.length > 0;
    const step = mobile ? 1 : 2;

    if (!hasText) {
      renderTextPage(left, ["Полный текст этого произведения пока отсутствует в электронном фонде ЩЭБ.", "Аннотация и сведения об издании доступны в карточке книги. Рукопись будет открыта для чтения после поступления текста в библиотеку."], 1, true);
      right.replaceChildren();
      right.style.display = "none";
      $("#readingProgress").textContent = `ИЗДАНИЕ ${currentBook.year} · ТЕКСТ НЕ ДОБАВЛЕН`;
      $("#pageIndicator").textContent = "ТЕКСТ ПОКА ОТСУТСТВУЕТ";
      $("#pagePrev").hidden = true;
      $("#pageNext").hidden = true;
      $("#putBack").hidden = false;
      return;
    }

    $("#pagePrev").hidden = false;
    const pageIndex = Math.min(currentPage, displayPages.length - 1);
    currentPage = pageIndex;
    renderTextPage(left, displayPages[pageIndex] || [], pageIndex + 1, false, pageTurnDirection);
    if (mobile) {
      right.style.display = "none";
      right.replaceChildren();
    } else {
      right.style.display = "block";
      if (displayPages[pageIndex + 1]) renderTextPage(right, displayPages[pageIndex + 1], pageIndex + 2, false, pageTurnDirection);
      else right.replaceChildren();
    }

    const pageEnd = Math.min(displayPages.length, pageIndex + step);
    const last = pageIndex + step >= displayPages.length;
    $("#readingProgress").textContent = `СТРАНИЦЫ ${pageIndex + 1}—${pageEnd} / ${displayPages.length}`;
    $("#pageIndicator").textContent = mobile ? `СТРАНИЦА ${pageIndex + 1} ИЗ ${displayPages.length}` : `СТРАНИЦЫ ${pageIndex + 1}—${pageEnd}`;
    $("#pagePrev").disabled = pageIndex === 0;
    $("#pageNext").hidden = last;
    $("#putBack").hidden = !last;

    // A final real-page check catches browser-specific font and fractional-pixel
    // differences. If a line still overflows, repaginate with a larger reserve.
    if (readingMode === "fit") {
      const token = ++fitRenderToken;
      requestAnimationFrame(() => {
        if (token !== fitRenderToken || readingMode !== "fit" || !reading.classList.contains("is-visible")) return;
        const visiblePages = mobile ? [left] : [left, right].filter((pageElement) => pageElement.style.display !== "none");
        const hasOverflow = visiblePages.some((pageElement) => {
          const inner = pageElement.querySelector(".book-page-inner");
          return inner && inner.scrollHeight > inner.clientHeight + 1;
        });
        if (hasOverflow && fitSafetyBoost < 72) {
          fitSafetyBoost += mobile ? 18 : 14;
          fitPagesCache = null;
          renderSpread();
        }
      });
    }
  }

  async function startReading() {
    detail.classList.remove("is-visible");
    detail.setAttribute("aria-hidden", "true");
    detail.style.display = "none";
    reading.style.display = "block";
    reading.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => reading.classList.add("is-visible"));
    if (readingMode === "fit") {
      fitSafetyBoost = 0;
      await waitForReaderFonts();
      fitPagesCache = null;
    }
    renderSpread();
  }

  $("#startReading").addEventListener("click", startReading);
  $("#pagePrev").addEventListener("click", () => {
    const step = window.matchMedia("(max-width: 700px)").matches ? 1 : 2;
    currentPage = Math.max(0, currentPage - step);
    pageTurnDirection = "backward";
    renderSpread();
  });
  $("#pageNext").addEventListener("click", () => {
    const step = window.matchMedia("(max-width: 700px)").matches ? 1 : 2;
    currentPage = Math.min(displayPages.length - 1, currentPage + step);
    pageTurnDirection = "forward";
    renderSpread();
  });

  $$('[data-reading-mode]').forEach((button) => {
    button.addEventListener("click", () => setReadingMode(button.dataset.readingMode, true));
  });

  function closeBook() {
    if (!reader.classList.contains("is-open") || returnInProgress || !currentBook) return;
    returnInProgress = true;
    const fromRect = getCoverRect();
    const originRect = originButton ? originButton.getBoundingClientRect() : new DOMRect(window.innerWidth / 2, window.innerHeight / 2, 70, 160);
    const flight = makeFlight(currentBook, fromRect, originRect, true);
    detail.classList.remove("is-visible");
    reading.classList.remove("is-visible");
    reader.classList.remove("is-open");
    window.setTimeout(() => {
      flight.remove();
      reader.setAttribute("aria-hidden", "true");
      detail.style.display = "grid";
      reading.style.display = "none";
      detail.setAttribute("aria-hidden", "true");
      reading.setAttribute("aria-hidden", "true");
      document.body.classList.remove("reader-open");
      if (originButton && originButton.isConnected) originButton.focus({ preventScroll: true });
      currentBook = null;
      currentPages = [];
      displayPages = [];
      originButton = null;
      returnInProgress = false;
    }, 650);
  }

  readerClose.addEventListener("click", closeBook);
  $("#putBack").addEventListener("click", closeBook);
  document.addEventListener("keydown", (event) => {
    if (!reader.classList.contains("is-open")) return;
    if (event.key === "Escape") closeBook();
    if (reading.classList.contains("is-visible") && event.key === "ArrowRight" && !$("#pageNext").hidden) $("#pageNext").click();
    if (reading.classList.contains("is-visible") && event.key === "ArrowLeft" && !$("#pagePrev").disabled) $("#pagePrev").click();
  });

  // A discreet bookmark/bookworm button returns the library page to its top.
  const topButton = $("#libraryBackToTop");
  if (topButton) {
    const updateTopButton = () => topButton.classList.toggle("is-visible", window.scrollY > 420);
    window.addEventListener("scroll", updateTopButton, { passive: true });
    updateTopButton();
    topButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // If a webfont finishes loading after the initial fallback deadline,
  // rebuild the screen-fit pages once more with the final glyph metrics.
  if (document.fonts && typeof document.fonts.addEventListener === "function") {
    document.fonts.addEventListener("loadingdone", () => {
      if (readingMode !== "fit" || !reading.classList.contains("is-visible")) return;
      requestAnimationFrame(() => {
        fitPagesCache = null;
        renderSpread();
      });
    });
  }

  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const oldVisible = visibleBooks;
      const oldPageStep = window.matchMedia("(max-width: 700px)").matches ? 1 : 2;
      buildDots();
      positionShelf(false);
      if (reading.classList.contains("is-visible")) {
        const newStep = window.matchMedia("(max-width: 700px)").matches ? 1 : 2;
        if (oldPageStep !== newStep) currentPage = Math.floor(currentPage / newStep) * newStep;
        if (readingMode === "fit") currentPage = 0;
        renderSpread();
      }
    }, 160);
  });

  async function init() {
    try {
      readingMode = localStorage.getItem("she-library-reading-mode") === "fit" ? "fit" : "scroll";
    } catch (_) { readingMode = "scroll"; }
    await loadBookTexts();
    renderShelf();
    setReadingMode(readingMode, false);
  }

  init();
})();
