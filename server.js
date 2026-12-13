"use strict";

/* =====================================================
   1. ПОДКЛЮЧЕНИЕ МОДУЛЕЙ
===================================================== */

const http = require("node:http");

const fs = require("node:fs/promises");

const path = require("node:path");

const crypto = require("node:crypto");


/* =====================================================
   2. ОСНОВНЫЕ НАСТРОЙКИ
===================================================== */

const ROOT = __dirname;

const DATA_DIR = path.join(ROOT, "data");

const SITE_DATA_FILE = path.join(
    DATA_DIR,
    "site-data.json"
);

const MESSAGES_FILE = path.join(
    DATA_DIR,
    "messages.json"
);

const HOST = process.env.HOST || "127.0.0.1";

const PORT = Number(process.env.PORT) || 3000;


// Ограничения.

const MAX_BODY_BYTES = 16 * 1024;

const RATE_WINDOW_MS = 10 * 60 * 1000;

const RATE_LIMIT = 6;


// Хранилище ограничений запросов.

const requestLog = new Map();


// Очередь записи сообщений.

let writeQueue = Promise.resolve();


/* =====================================================
   3. MIME TYPES
===================================================== */

const MIME_TYPES = {

    ".html": "text/html; charset=utf-8",

    ".css": "text/css; charset=utf-8",

    ".js": "text/javascript; charset=utf-8",

    ".json": "application/json; charset=utf-8",

    ".jpg": "image/jpeg",

    ".jpeg": "image/jpeg",

    ".png": "image/png",

    ".webp": "image/webp",

    ".svg": "image/svg+xml",

    ".ico": "image/x-icon"

};


/* =====================================================
   4. ОТПРАВКА JSON
===================================================== */

function sendJson(res, statusCode, payload) {

    const body = JSON.stringify(payload);

    res.writeHead(statusCode, {

        "Content-Type": "application/json; charset=utf-8",

        "Content-Length": Buffer.byteLength(body),

        "Cache-Control": "no-store"

    });

    res.end(body);

}


/* =====================================================
   5. ЗАГОЛОВКИ БЕЗОПАСНОСТИ
===================================================== */

function applySecurityHeaders(res) {

    res.setHeader(
        "X-Content-Type-Options",
        "nosniff"
    );

    res.setHeader(
        "Referrer-Policy",
        "strict-origin-when-cross-origin"
    );

    res.setHeader(
        "X-Frame-Options",
        "DENY"
    );

    res.setHeader(
        "Permissions-Policy",
        "camera=(), microphone=(), geolocation=()"
    );

}


/* =====================================================
   6. ОЧИСТКА ТЕКСТОВЫХ ДАННЫХ
===================================================== */

function cleanText(value, maxLength) {

    if (typeof value !== "string") {

        return "";

    }

    return value

        .replace(
            /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,
            ""
        )

        .trim()

        .slice(0, maxLength);

}


/* =====================================================
   7. ЧТЕНИЕ JSON ИЗ ЗАПРОСА
===================================================== */

async function readJsonBody(req) {

    const chunks = [];

    let size = 0;


    for await (const chunk of req) {

        size += chunk.length;


        // Ограничиваем размер запроса.

        if (size > MAX_BODY_BYTES) {

            const error = new Error(
                "Слишком большой запрос. Максимальный размер — 16 КБ."
            );

            error.statusCode = 413;

            throw error;

        }


        chunks.push(chunk);

    }


    try {

        return JSON.parse(
            Buffer.concat(chunks).toString("utf8")
        );

    } catch {

        const error = new Error(
            "Некорректный JSON."
        );

        error.statusCode = 400;

        throw error;

    }

}


/* =====================================================
   8. ЗАЩИТА ОТ ЧАСТЫХ ЗАПРОСОВ
===================================================== */

function isRateLimited(ip) {

    const now = Date.now();

    const recent = (
        requestLog.get(ip) || []
    ).filter(timestamp => {

        return now - timestamp < RATE_WINDOW_MS;

    });


    if (recent.length >= RATE_LIMIT) {

        requestLog.set(ip, recent);

        return true;

    }


    recent.push(now);

    requestLog.set(ip, recent);


    return false;

}


/* =====================================================
   9. СОХРАНЕНИЕ СООБЩЕНИЙ
===================================================== */

async function saveMessage(message) {

    writeQueue = writeQueue.catch(() => {}).then(async () => {

        let messages = [];


        try {

            messages = JSON.parse(
                await fs.readFile(
                    MESSAGES_FILE,
                    "utf8"
                )
            );

            if (!Array.isArray(messages)) {

                messages = [];

            }

        } catch (error) {

            if (error.code !== "ENOENT") {

                throw error;

            }

        }


        // Добавляем новое сообщение.

        messages.push(message);


        // Создаём временный файл.

        const temporaryFile =

            `${MESSAGES_FILE}.` +
            `${crypto.randomUUID()}.tmp`;


        await fs.writeFile(

            temporaryFile,

            `${JSON.stringify(messages, null, 2)}\n`,

            { mode: 0o600 }

        );


        // Безопасно заменяем основной файл.

        await fs.rename(
            temporaryFile,
            MESSAGES_FILE
        );

    });


    return writeQueue;

}


/* =====================================================
   10. API САЙТА
===================================================== */

async function handleApi(req, res, pathname) {


    /* -----------------------------------------------
       Проверка работоспособности сервера
    ----------------------------------------------- */

    if (
        pathname === "/api/health" &&
        req.method === "GET"
    ) {

        return sendJson(res, 200, {

            ok: true,

            service: "shchelkovo-city-portal"

        });

    }


    /* -----------------------------------------------
       Получение информации о сайте
    ----------------------------------------------- */

    if (
        pathname === "/api/site-data" &&
        req.method === "GET"
    ) {

        try {

            const raw = await fs.readFile(
                SITE_DATA_FILE,
                "utf8"
            );


            res.writeHead(200, {

                "Content-Type": "application/json; charset=utf-8",

                "Cache-Control": "no-cache"

            });


            return res.end(raw);


        } catch (error) {

            return sendJson(res, 500, {

                error: "Не удалось загрузить данные сайта."

            });

        }

    }


    /* -----------------------------------------------
       Отправка сообщения из формы
    ----------------------------------------------- */

    if (
        pathname === "/api/feedback" &&
        req.method === "POST"
    ) {


        // Проверяем частоту запросов.

        const ip =
            req.socket.remoteAddress || "unknown";


        if (isRateLimited(ip)) {

            return sendJson(res, 429, {

                error: "Слишком много сообщений. Попробуйте позже."

            });

        }


        try {


            // Получаем данные формы.

            const body = await readJsonBody(req);


            // Проверяем и очищаем данные.

            const name = cleanText(
                body.name,
                60
            );

            const contact = cleanText(
                body.contact,
                120
            );

            const messageText = cleanText(
                body.message,
                1000
            );


            // Проверка имени.

            if (name.length < 2) {

                return sendJson(res, 400, {

                    error: "Укажите имя (не менее 2 символов)."

                });

            }


            // Проверка сообщения.

            if (messageText.length < 10) {

                return sendJson(res, 400, {

                    error: "Сообщение должно содержать не менее 10 символов."

                });

            }


            // Создаём объект сообщения.

            const message = {

                id: crypto.randomUUID(),

                name,

                contact,

                message: messageText,

                createdAt: new Date().toISOString()

            };


            // Записываем сообщение.

            await saveMessage(message);


            return sendJson(res, 201, {

                ok: true,

                message: "Сообщение сохранено."

            });


        } catch (error) {

            console.error(
                "Ошибка сохранения сообщения:",
                error.message
            );


            return sendJson(

                res,

                error.statusCode || 500,

                {

                    error: error.statusCode

                        ? error.message

                        : "Не удалось сохранить сообщение. Попробуйте позже."

                }

            );

        }

    }


    // Неизвестный API-маршрут.

    if (pathname.startsWith("/api/")) {

        return sendJson(res, 404, {

            error: "API-маршрут не найден."

        });

    }


    return false;

}


/* =====================================================
   11. РАЗДАЧА СТАТИЧЕСКИХ ФАЙЛОВ
===================================================== */

async function serveStatic(req, res, pathname) {


    // Запрещаем прямой доступ к сообщениям.

    if (

        pathname === "/data/messages.json" ||

        pathname.endsWith(".tmp")

    ) {

        res.writeHead(404);

        return res.end("Not found");

    }


    // Определяем путь к файлу.

    const relativePath = pathname === "/"

        ? "index.html"

        : pathname.replace(/^\/+/, "");


    const filePath = path.resolve(
        ROOT,
        relativePath
    );


    // Защита от выхода за пределы проекта.

    if (

        filePath !== ROOT &&

        !filePath.startsWith(`${ROOT}${path.sep}`)

    ) {

        res.writeHead(403);

        return res.end("Forbidden");

    }


    try {


        const stat = await fs.stat(filePath);


        if (!stat.isFile()) {

            res.writeHead(404);

            return res.end("Not found");

        }


        const body = await fs.readFile(filePath);


        const extension = path.extname(
            filePath
        ).toLowerCase();


        const contentType =

            MIME_TYPES[extension] ||

            "application/octet-stream";


        res.writeHead(200, {

            "Content-Type": contentType,

            "Content-Length": body.length,

            "Cache-Control":

                extension === ".html"

                    ? "no-cache"

                    : "public, max-age=3600"

        });


        if (req.method === "HEAD") {

            return res.end();

        }


        return res.end(body);


    } catch (error) {


        if (

            error.code === "ENOENT" ||

            error.code === "ENOTDIR"

        ) {

            res.writeHead(404, {

                "Content-Type": "text/plain; charset=utf-8"

            });

            return res.end(
                "Страница или файл не найдены."
            );

        }


        res.writeHead(500, {

            "Content-Type": "text/plain; charset=utf-8"

        });

        return res.end(
            "Внутренняя ошибка сервера."
        );

    }

}


/* =====================================================
   12. СОЗДАНИЕ HTTP-СЕРВЕРА
===================================================== */

const server = http.createServer(async (req, res) => {


    applySecurityHeaders(res);


    let pathname;


    try {

        pathname = decodeURIComponent(

            new URL(

                req.url,

                `http://${req.headers.host || "localhost"}`

            ).pathname

        );

    } catch (error) {

        return sendJson(res, 400, {

            error: "Некорректный URL."

        });

    }


    // Обрабатываем API.

    if (pathname.startsWith("/api/")) {


        if (

            req.method !== "GET" &&

            req.method !== "POST"

        ) {

            res.setHeader(
                "Allow",
                "GET, POST"
            );

            return sendJson(res, 405, {

                error: "Метод не поддерживается."

            });

        }


        const handled = await handleApi(
            req,
            res,
            pathname
        );


        if (handled !== false) {

            return handled;

        }

    }


    // Для обычных файлов разрешаем GET и HEAD.

    if (

        req.method !== "GET" &&

        req.method !== "HEAD"

    ) {

        res.setHeader(
            "Allow",
            "GET, HEAD"
        );

        return sendJson(res, 405, {

            error: "Метод не поддерживается."

        });

    }


    return serveStatic(
        req,
        res,
        pathname
    );

});


/* =====================================================
   13. ЗАПУСК СЕРВЕРА
===================================================== */

server.listen(PORT, HOST, () => {

    console.log("");

    console.log("====================================");

    console.log("     ГОРОДСКОЙ ПОРТАЛ ЩЁЛКОВО");

    console.log("====================================");

    console.log("");

    console.log(
        `Сайт доступен: http://${HOST}:${PORT}`
    );

    console.log("");

    console.log(
        `API: http://${HOST}:${PORT}/api/health`
    );

    console.log("");

    console.log(
        "Для остановки сервера нажмите Ctrl+C."
    );

    console.log("");

});


/* =====================================================
   14. ОБРАБОТКА ОШИБОК
===================================================== */

server.on("error", error => {

    console.error(
        "Не удалось запустить сервер:",
        error.message
    );

    process.exitCode = 1;

});