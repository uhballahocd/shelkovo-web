"use strict";

/* =====================================================
   1. ДАННЫЕ САЙТА
===================================================== */

const FALLBACK_DATA = {
    advantages: [
        {
            icon: "✳",
            title: "История рядом",
            text: "Память о ремёслах, фабриках и людях, которые создавали город."
        },
        {
            icon: "〰",
            title: "Природа и Клязьма",
            text: "Река и радиоактивные отходы добавляют городу воздуха и лучевую болезнь."
        },
        {
            icon: "⌂",
            title: "Городская среда",
            text: "Повседневная жизнь, офисы альфа банка и разбитые дороги."
        },
        {
            icon: "✦",
            title: "Люди и энергия",
            text: "Сообщество, инициативы и собственные городские группировки."
        }
    ],

    leaders: [
        {
            name: "Михаил Конорев",
            role: "Папа сани",
            description: "Альфа банк СПАСИБО. Филантроп и мультимиллиардер",
            image: "image/hero1.jpg"
        },
        {
            name: "Евгений Исаев",
            role: "Президент в отставке",
            description: "Второй отец Щёлково, возродил культ бытия",
            image: "image/hero2.jpg"
        },
        {
            name: "Арсений Цаплев",
            role: "Прапрапрапрадед Исаева",
            description: "Ярый затейник прямиком из Санкт-Петербурга",
            image: "image/hero3.jpg"
        },
        {
            name: "Валерий Калугин",
            role: "Местный киллер",
            description: "Производит обмен личкой с сестрой вне закона",
            image: "image/hero4.jpg"
        },
        {
            name: "Евгений Рустамов",
            role: "Двоюродный брат Исаева с казвказа",
            description: "Антипод Исаеву, живет опасной жизнью",
            image: "image/hero5.jpg"
        },
        {
            name: "Репетитор",
            role: "Учитель Алабуга Политех",
            description: "Один из известных репетиторов с кафедры ФРЧ",
            image: "image/hero6.jpg"
        }
    ],

    president: {
        name: "",
        description: "Лидер, МСМК(wrpf), чемпион Мира и Европы, PRO армрестлер. Находится на первом своем сроке, за социализм и равноправие в стране.",
        image: "image/president.jpg"
    }
};


/* =====================================================
   2. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
===================================================== */

const $ = (selector, root = document) =>
    root.querySelector(selector);

const $$ = (selector, root = document) =>
    [...root.querySelectorAll(selector)];


function createElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}


/* =====================================================
   3. ЗАГРУЗКА ДАННЫХ САЙТА
===================================================== */

async function loadSiteData() {

    const candidates = [
        "/api/site-data",
        "./data/site-data.json"
    ];

    for (const url of candidates) {

        try {

            const response = await fetch(url, {
                headers: {
                    Accept: "application/json"
                }
            });

            if (!response.ok) continue;

            const data = await response.json();

            if (
                data &&
                Array.isArray(data.leaders) &&
                data.leaders.length
            ) {
                return data;
            }

        } catch (error) {

            // Используем следующий источник данных.

        }
    }

    return FALLBACK_DATA;
}


/* =====================================================
   4. ЗАГРУЗКА ПРЕИМУЩЕСТВ ГОРОДА
===================================================== */

function renderAdvantages(items = []) {

    const grid = $("#advantagesGrid");

    if (!grid || !items.length) return;

    grid.replaceChildren();

    items.forEach(item => {

        const card = createElement(
            "article",
            "advantage-card reveal"
        );

        const icon = createElement(
            "span",
            "advantage-icon",
            item.icon || "✳"
        );

        const title = createElement(
            "h3",
            "",
            item.title || "Городская особенность"
        );

        const description = createElement(
            "p",
            "",
            item.text || "Описание будет добавлено."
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

        const card = createElement(
            "article",
            "hero-card"
        );

        const visual = createElement(
            "div",
            "hero-card-visual"
        );

        const image = createElement(
            "img",
            "hero-image"
        );

        image.src = person.image || "";
        image.alt = person.name
            ? `Портрет: ${person.name}`
            : "Портрет участника городского сообщества";

        image.loading = "lazy";

        image.addEventListener("error", () => {
            image.hidden = true;
        }, { once: true });

        const number = createElement(
            "span",
            "hero-card-index",
            String(index + 1).padStart(2, "0")
        );

        visual.append(image, number);

        const copy = createElement(
            "div",
            "hero-card-copy"
        );

        const role = createElement(
            "span",
            "hero-role",
            person.role || "ЛИЦО ГОРОДА"
        );

        const title = createElement(
            "h3",
            "",
            person.name || "Имя не указано"
        );

        const description = createElement(
            "p",
            "",
            person.description || "Описание появится позже."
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

        title.append(
            document.createTextNode(words.shift() || "Президент")
        );

        if (words.length) {

            title.append(
                document.createElement("br")
            );

            const emphasis = createElement(
                "em",
                "",
                words.join(" ")
            );

            title.append(emphasis);
        }
    }

    if (description && president.description) {

        description.textContent = president.description;

    }

    if (image && president.image) {

        image.src = president.image;

        image.alt = `Портрет: ${
            president.name || "президент города"
        }`;

    }
}


/* =====================================================
   7. НАСТРОЙКА КАРУСЕЛИ
===================================================== */

function setupCarousel() {

    const viewport = $("#heroesViewport");
    const track = $("#heroesTrack");

    const previous = $("#heroesPrev");
    const next = $("#heroesNext");

    const dots = $("#carouselDots");
    const counter = $("#carouselCounter");

    if (
        !viewport ||
        !track ||
        !previous ||
        !next ||
        !dots ||
        !counter
    ) {
        return;
    }

    const originals = [...track.children];

    const total = originals.length;

    if (!total) return;

    let visibleCount = getVisibleCount();

    let position = visibleCount;

    let isAnimating = false;

    let startX = null;


    // Количество отображаемых карточек.

    function getVisibleCount() {

        if (window.matchMedia("(max-width: 760px)").matches) {
            return 1;
        }

        if (window.matchMedia("(max-width: 1050px)").matches) {
            return 2;
        }

        return 3;
    }


    // Определение текущей карточки.

    function realIndex() {

        return (
            ((position - visibleCount) % total + total) % total
        );

    }


    // Обновление счётчика и точек.

    function updateCounterAndDots() {

        const active = realIndex();

        counter.innerHTML =
            `${String(active + 1).padStart(2, "0")} ` +
            `<i>/</i> ` +
            `${String(total).padStart(2, "0")}`;

        $$(".carousel-dot", dots).forEach((dot, index) => {

            dot.setAttribute(
                "aria-current",
                index === active ? "true" : "false"
            );

            dot.setAttribute(
                "aria-label",
                `Показать карточку ${index + 1}`
            );

        });

    }


    // Расчёт расстояния между карточками.

    function measureAndPosition(animate = false) {

        const first = track.firstElementChild;

        if (!first) return;

        const gap =
            Number.parseFloat(
                getComputedStyle(track).columnGap
            ) || 0;

        const step =
            first.getBoundingClientRect().width + gap;

        track.style.transition = animate
            ? "transform .55s cubic-bezier(.22,.75,.22,1)"
            : "none";

        track.style.transform =
            `translate3d(${-position * step}px, 0, 0)`;

        if (!animate) {

            requestAnimationFrame(() => {

                track.style.transition =
                    "transform .55s cubic-bezier(.22,.75,.22,1)";

            });

        }
    }


    // Создание точек навигации.

    function buildDots() {

        dots.replaceChildren();

        originals.forEach((_, index) => {

            const dot = createElement(
                "button",
                "carousel-dot"
            );

            dot.type = "button";

            dot.addEventListener("click", () => {

                goTo(index);

            });

            dots.append(dot);

        });

    }


    // Создание копий карточек для бесконечной прокрутки.

    function rebuild(preserveIndex = 0) {

        visibleCount = getVisibleCount();

        position = visibleCount + preserveIndex;

        isAnimating = false;

        track.replaceChildren();

        // Копии карточек в начале.

        const before = originals
            .slice(-visibleCount)
            .map(card => card.cloneNode(true));

        // Копии карточек в конце.

        const after = originals
            .slice(0, visibleCount)
            .map(card => card.cloneNode(true));

        const allCards = [
            ...before,
            ...originals,
            ...after
        ];

        allCards.forEach((card, index) => {

            if (
                index < visibleCount ||
                index >= visibleCount + total
            ) {

                card.setAttribute("aria-hidden", "true");

            } else {

                card.removeAttribute("aria-hidden");

            }

            track.append(card);

        });

        track.style.setProperty(
            "--visible-count",
            String(visibleCount)
        );

        buildDots();

        measureAndPosition(false);

        updateCounterAndDots();

    }


    // Перейти к конкретной карточке.

    function goTo(index) {

        if (isAnimating) return;

        position =
            visibleCount +
            ((index % total) + total) % total;

        isAnimating = true;

        measureAndPosition(true);

        updateCounterAndDots();

    }


    // Переключение вперёд или назад.

    function move(direction) {

        if (isAnimating) return;

        position += direction;

        isAnimating = true;

        measureAndPosition(true);

        updateCounterAndDots();

    }


    // Обработка завершения анимации.
    // Здесь реализовано зацикливание.

    track.addEventListener("transitionend", event => {

        if (event.propertyName !== "transform") return;

        // Дошли до копий в конце.
        // Незаметно возвращаемся к началу.

        if (position >= visibleCount + total) {

            position = visibleCount;

            measureAndPosition(false);

        }

        // Дошли до копий в начале.
        // Возвращаемся к последней настоящей карточке.

        else if (position < visibleCount) {

            position = visibleCount + total - 1;

            measureAndPosition(false);

        }

        isAnimating = false;

        updateCounterAndDots();

    });


    // Кнопки переключения.

    previous.addEventListener("click", () => {

        move(-1);

    });

    next.addEventListener("click", () => {

        move(1);

    });


    // Управление с клавиатуры.

    viewport.addEventListener("keydown", event => {

        if (event.key === "ArrowLeft") {

            event.preventDefault();

            move(-1);

        }

        if (event.key === "ArrowRight") {

            event.preventDefault();

            move(1);

        }

    });


    // Поддержка свайпов на телефонах.

    viewport.addEventListener("pointerdown", event => {

        startX = event.clientX;

    }, { passive: true });


    viewport.addEventListener("pointerup", event => {

        if (startX === null) return;

        const distance = event.clientX - startX;

        if (Math.abs(distance) > 45) {

            move(distance > 0 ? -1 : 1);

        }

        startX = null;

    }, { passive: true });


    viewport.addEventListener("pointercancel", () => {

        startX = null;

    });


    // Инициализация.

    rebuild(0);


    // Перестроение при изменении размеров окна.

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
   8. МОБИЛЬНОЕ МЕНЮ
===================================================== */

function setupMobileNavigation() {

    const toggle = $("#menuToggle");
    const nav = $("#mainNav");

    if (!toggle || !nav) return;


    function closeMenu() {

        toggle.setAttribute("aria-expanded", "false");

        toggle.setAttribute(
            "aria-label",
            "Открыть меню"
        );

        nav.classList.remove("is-open");

        document.body.classList.remove("menu-open");

    }


    toggle.addEventListener("click", () => {

        const isOpen =
            toggle.getAttribute("aria-expanded") !== "true";

        toggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        toggle.setAttribute(
            "aria-label",
            isOpen ? "Закрыть меню" : "Открыть меню"
        );

        nav.classList.toggle("is-open", isOpen);

        document.body.classList.toggle("menu-open", isOpen);

    });


    // Закрываем меню после перехода к разделу.

    $$('a[href^="#"]', nav).forEach(link => {

        link.addEventListener("click", closeMenu);

    });


    // Закрываем меню клавишей Escape.

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closeMenu();

        }

    });

}


/* =====================================================
   9. АНИМАЦИЯ ПОЯВЛЕНИЯ ЭЛЕМЕНТОВ
===================================================== */

function setupReveal() {

    const elements = $$(".reveal");

    if (!("IntersectionObserver" in window)) {

        elements.forEach(element => {

            element.classList.add("is-visible");

        });

        return;
    }


    const observer = new IntersectionObserver(
        (entries, currentObserver) => {

            entries.forEach(entry => {

                if (!entry.isIntersecting) return;

                entry.target.classList.add("is-visible");

                currentObserver.unobserve(entry.target);

            });

        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -35px 0px"
        }
    );


    elements.forEach(element => {

        observer.observe(element);

    });

}


/* =====================================================
   10. КНОПКА ВОЗВРАТА НАВЕРХ
===================================================== */

function setupBackToTop() {

    const button = $("#backToTop");

    if (!button) return;


    const update = () => {

        button.classList.toggle(
            "is-visible",
            window.scrollY > 650
        );

    };


    window.addEventListener(
        "scroll",
        update,
        { passive: true }
    );

    update();


    button.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

}


/* =====================================================
   11. ФОРМА ОБРАТНОЙ СВЯЗИ
===================================================== */

function showFormStatus(message, type = "") {

    const status = $("#formStatus");

    if (!status) return;

    status.textContent = message;

    status.classList.remove(
        "is-success",
        "is-error"
    );

    if (type) {

        status.classList.add(type);

    }

}


function setupFeedbackForm() {

    const form = $("#feedbackForm");

    if (!form) return;


    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (!form.reportValidity()) return;


        const formData = new FormData(form);

        const payload = {

            name: String(
                formData.get("name") || ""
            ).trim(),

            contact: String(
                formData.get("contact") || ""
            ).trim(),

            message: String(
                formData.get("message") || ""
            ).trim()

        };


        const submit = $("button[type='submit']", form);

        submit.disabled = true;

        submit.textContent = "Отправляем…";

        showFormStatus("Проверяем соединение…");


        try {

            const response = await fetch("/api/feedback", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },

                body: JSON.stringify(payload)

            });


            const result = await response
                .json()
                .catch(() => ({}));


            if (!response.ok) {

                if ([404, 405, 501].includes(response.status)) {

                    throw new TypeError("Backend недоступен.");

                }

                throw new Error(
                    result.error || "Не удалось отправить сообщение."
                );

            }


            form.reset();

            showFormStatus(
                "Спасибо! Сообщение сохранено на сервере проекта.",
                "is-success"
            );


        } catch (error) {

            // Если сервер недоступен, сохраняем черновик
            // локально в браузере.

            if (
                error instanceof TypeError ||
                /Failed to fetch|NetworkError/i.test(error.message)
            ) {

                try {

                    const key = "shchelkovo-feedback-drafts";

                    const saved = JSON.parse(
                        localStorage.getItem(key) || "[]"
                    );

                    saved.push({
                        ...payload,
                        savedAt: new Date().toISOString()
                    });

                    localStorage.setItem(
                        key,
                        JSON.stringify(saved.slice(-20))
                    );

                    form.reset();

                    showFormStatus(
                        "Сервер не запущен. Сообщение сохранено только в этом браузере; для отправки на сервер запустите npm start.",
                        "is-success"
                    );

                } catch (storageError) {

                    showFormStatus(
                        "Не удалось сохранить сообщение. Запустите сайт через Node.js: npm start.",
                        "is-error"
                    );

                }

            } else {

                showFormStatus(
                    error.message || "Ошибка отправки. Попробуйте ещё раз.",
                    "is-error"
                );

            }

        } finally {

            submit.disabled = false;

            submit.innerHTML =
                'Отправить сообщение <span aria-hidden="true">↗</span>';

        }

    });

}


/* =====================================================
   12. ЗАГЛУШКИ ДЛЯ ОТСУТСТВУЮЩИХ ИЗОБРАЖЕНИЙ
===================================================== */

function setImageOrFallback(image, fallbackSelector) {

    if (!image) return;

    const fallback = $(
        fallbackSelector,
        image.parentElement
    );


    const showFallback = () => {

        image.hidden = true;

        if (fallback) {

            fallback.style.display = "flex";

        }

    };


    image.addEventListener(
        "error",
        showFallback,
        { once: true }
    );


    if (image.complete && image.naturalWidth === 0) {

        showFallback();

    }

}


/* =====================================================
   13. ЗАПУСК ВСЕХ ФУНКЦИЙ
===================================================== */

async function init() {

    // Актуальный год в подвале.

    const year = $("#currentYear");

    if (year) {

        year.textContent = String(
            new Date().getFullYear()
        );

    }


    // Получаем информацию сайта.

    const data = await loadSiteData();


    // Заполняем основные блоки.

    renderAdvantages(
        data.advantages || FALLBACK_DATA.advantages
    );

    renderLeaders(
        data.leaders || FALLBACK_DATA.leaders
    );

    renderPresident(
        data.president || FALLBACK_DATA.president
    );


    // Инициализируем интерактивность.

    setupCarousel();

    setupMobileNavigation();

    setupFeedbackForm();

    setupBackToTop();

    setupReveal();


    // Обработка отсутствующих фотографий.

    $$('img[data-fallback="emblem"]').forEach(image => {

        setImageOrFallback(
            image,
            ".emblem-fallback"
        );

    });


    $$('img[data-fallback="president"]').forEach(image => {

        setImageOrFallback(
            image,
            ".president-fallback"
        );

    });

}


// Запускаем сайт после загрузки HTML.

document.addEventListener(
    "DOMContentLoaded",
    init
);