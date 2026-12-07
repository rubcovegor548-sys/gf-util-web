// ==UserScript==
// @name         gf.util (Ultimate Web Clone + AI)
// @namespace    http://tampermonkey.net/
// @version      26.0
// @description  Полный клон gf.util v2 со встроенным ИИ, балансом рыбов и проверкой обновлений.
// @match        https://gofrag.ru/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

/* 
========================================================================
БЛОК КОНТЕКСТА ДЛЯ СЛЕДУЮЩЕГО ИИ:
========================================================================
Проект: Веб-клон программы gf.util для сайта gofrag.ru.
Текущая версия: 26.0
Ссылка на GitHub: https://github.com/rubcovegor548-sys/gf-util-web

Что реализовано:
1. Меню на клавишу 'P' (перетаскиваемое, запоминает позицию).
2. Скриншот на 'L' (выделение области, копирование в буфер Win+V).
3. Озвучка текста на 'O' (русский акцент, эмоции).
4. Копирование текста на 'I'.
5. Автокормление кота и поглотителя рыб.
6. Смена скина кота (визуально).
7. Смена темы сайта (Инверсия, шрифт, фон, акцент).
8. Автопарсинг Magnet-ссылок.
9. Отправка сообщений по Enter.
10. Смена языка интерфейса (RU/EN).
11. Вкладка Соавторы и Журнал обновлений.
12. Встроенный ИИ-чат (через text.pollinations.ai). Включает память диалога (историю).
13. Виджет баланса рыбов в меню (парсит страницу + кэш).
14. Кнопка проверки обновлений (сверяется с файлом на GitHub).
========================================================================
*/

(function() {
    'use strict';

    console.log("✅ gf.util (V26.0) загружен!");

    const CURRENT_VERSION = '26.0';
    const GITHUB_RAW_URL = 'https://raw.githubusercontent.com/rubcovegor548-sys/gf-util-web/main/gf-util.user.js';

    const LANGS = {
        ru: {
            title: "— gf.util", navHome: "Главная", navWindow: "Окно", navTheme: "Тема", navGame: "Стр. игры", navCat: "Коты/Рыбы", navParser: "Автопарсинг", navMisc: "Разное", navAuthors: "Соавторы", navAi: "🤖 ИИ-Помощник",
            hello: "Привет, _PERFECT_", sub: "gf.util v2 (Web + AI)", btnTg: "Telegram-канал", btnGh: "Исходники на GitHub",
            btnUpdate: "🔄 Проверить обновления", resetPos: "Сбросить позицию окна", reset: "Сброс", opacity: "Прозрачность окна",
            themeDark: "Темная тема сайта", themeFont: "Шрифт сайта", themeBg: "Фон сайта", themeAccent: "Цвет акцента меню",
            gameInfo: "Инструменты для текущей страницы", catAutoFish: "Автокормление поглотителя", catAutoCat: "Автокормление кота", catSkin: "Внешний вид кота", parserInfo: "Сбор Magnet-ссылок", parserBtn: "🔍 Начать парсинг",
            miscTts: "Озвучка (O)", miscEnter: "Отправка по Enter", miscLang: "Язык (Language)", authorsTitle: "Разработчики", changelogTitle: "📜 Журнал обновлений",
            aiTitle: "🤖 Встроенный ИИ", aiPlaceholder: "Задай вопрос ИИ...", aiClear: "Очистить историю", aiGreeting: "Привет! Я твой ИИ-помощник на GoFrag. Могу подсказать игру или помочь с сайтом."
        },
        en: {
            title: "— gf.util", navHome: "Home", navWindow: "Window", navTheme: "Theme", navGame: "Game Page", navCat: "Cats/Fish", navParser: "Auto-Parser", navMisc: "Misc", navAuthors: "Authors", navAi: "🤖 AI Assistant",
            hello: "Hello, _PERFECT_", sub: "gf.util v2 (Web + AI)", btnTg: "Telegram Channel", btnGh: "Sources on GitHub",
            btnUpdate: "🔄 Check for updates", resetPos: "Reset window position", reset: "Reset", opacity: "Window opacity",
            themeDark: "Dark site theme", themeFont: "Site Font", themeBg: "Site Background", themeAccent: "Menu Accent Color",
            gameInfo: "Tools for current page", catAutoFish: "Auto-feed Fish Absorber", catAutoCat: "Auto-feed Cat", catSkin: "Cat Appearance", parserInfo: "Collect Magnet links", parserBtn: "🔍 Start Parsing",
            miscTts: "Text-to-Speech (O)", miscEnter: "Send via Enter", miscLang: "Interface Language", authorsTitle: "Developers", changelogTitle: "📜 Changelog",
            aiTitle: "🤖 Built-in AI", aiPlaceholder: "Ask AI a question...", aiClear: "Clear History", aiGreeting: "Hello! I am your AI assistant on GoFrag. I can help you find games or navigate."
        }
    };

    let currentLang = localStorage.getItem('gfu_lang') || 'ru';
    let isReading = false, speechRate = 1.0, isSnipping = false;
    let fishInterval = null, catInterval = null;

    // Уведомления
    const toast = document.createElement('div');
    toast.style.cssText = `position: fixed; bottom: 20px; right: 20px; background: rgba(30, 34, 41, 0.95); color: #fff; padding: 10px 15px; border-radius: 6px; font-family: 'Segoe UI', sans-serif; font-size: 13px; z-index: 99999999; opacity: 0; pointer-events: none; transition: opacity 0.3s; box-shadow: 0 4px 12px rgba(0,0,0,0.5); border-left: 3px solid #4da6ff;`;
    document.documentElement.appendChild(toast);

    function showToast(msg, color = '#4da6ff', time = 3000) {
        toast.innerText = msg; toast.style.borderLeftColor = color; toast.style.opacity = '1';
        clearTimeout(window.gfToastTimeout); window.gfToastTimeout = setTimeout(() => toast.style.opacity = '0', time);
    }

    // Стили
    const styles = document.createElement('style');
    styles.textContent = `
        #gfu-app { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 650px; height: 480px; background: #1e1e1e; border: 1px solid #333; border-radius: 4px; box-shadow: 0 10px 30px rgba(0,0,0,0.8); display: none; flex-direction: column; font-family: 'Segoe UI', sans-serif; color: #ccc; z-index: 999999999; overflow: hidden; }
        #gfu-app.active { display: flex; }
        .gfu-titlebar { background: #181818; height: 28px; display: flex; justify-content: space-between; align-items: center; padding: 0 10px; font-size: 12px; color: #ddd; border-bottom: 1px solid #111; cursor: grab; }
        .gfu-titlebar:active { cursor: grabbing; }
        .gfu-controls span { display: inline-block; width: 28px; text-align: center; cursor: pointer; line-height: 28px; height: 28px; }
        .gfu-controls span:hover { background: #333; }
        .gfu-controls span.close:hover { background: #e81123; color: white; }
        .gfu-body { display: flex; flex: 1; overflow: hidden; }
        
        .gfu-sidebar { width: 150px; background: #1a1a1a; border-right: 1px solid #111; display: flex; flex-direction: column; padding-top: 5px; overflow-y: auto; position: relative; }
        .gfu-nav { padding: 9px 12px; cursor: pointer; font-size: 13px; color: #ccc; transition: background 0.1s; border-left: 3px solid transparent; }
        .gfu-nav:hover { background: #252525; }
        .gfu-nav.active { background: var(--accent, #0f4c81); color: #fff; border-left-color: #4da6ff; }
        
        /* Баланс рыбов */
        .gfu-fish-balance { position: absolute; bottom: 0; left: 0; right: 0; padding: 10px; background: #111; border-top: 1px solid #333; font-size: 12px; color: #a6e3a1; text-align: center; font-weight: bold; }

        .gfu-content { flex: 1; padding: 15px 20px; background: #1e1e1e; overflow-y: auto; display: none; flex-direction: column; }
        .gfu-content.active { display: flex; }
        .gfu-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px; }
        .gfu-title { font-size: 18px; font-weight: bold; color: #fff; margin: 0 0 4px 0; }
        .gfu-subtitle { font-size: 12px; color: #888; margin: 0; }
        .gfu-flags { font-size: 20px; }
        .gfu-btn { display: flex; justify-content: space-between; align-items: center; background: #164a7a; color: #fff; text-decoration: none; padding: 10px 12px; border-radius: 3px; margin-bottom: 8px; font-size: 13px; }
        .gfu-btn:hover { background: #1e5e99; }
        .gfu-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #2a2a2a; font-size: 13px; }
        .gfu-switch { position: relative; display: inline-block; width: 36px; height: 20px; }
        .gfu-switch input { opacity: 0; width: 0; height: 0; }
        .gfu-slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #444; transition: .3s; border-radius: 20px; }
        .gfu-slider:before { position: absolute; content: ""; height: 14px; width: 14px; left: 3px; bottom: 3px; background-color: white; transition: .3s; border-radius: 50%; }
        input:checked + .gfu-slider { background-color: var(--accent, #0f4c81); }
        input:checked + .gfu-slider:before { transform: translateX(16px); }
        .gfu-select { background: #111; color: #ccc; border: 1px solid #444; padding: 4px 8px; border-radius: 3px; font-size: 12px; outline: none; }
        .gfu-action-btn { background: #333; color: #fff; border: 1px solid #555; padding: 8px; border-radius: 4px; cursor: pointer; font-size: 13px; width: 100%; margin-top: 10px; }
        .gfu-action-btn:hover { background: #444; }
        .gfu-textarea { width: 100%; height: 80px; background: #111; color: #4da6ff; border: 1px solid #333; margin-top: 10px; padding: 5px; font-family: monospace; font-size: 11px; resize: none; }
        .author-card { display: flex; align-items: center; gap: 15px; padding: 12px; background: #252525; border-radius: 6px; margin-bottom: 10px; border: 1px solid #333; }
        .author-avatar { width: 40px; height: 40px; background: var(--accent, #0f4c81); border-radius: 50%; display: flex; justify-content: center; align-items: center; font-size: 20px; color: #fff; font-weight: bold; }
        .author-info { display: flex; flex-direction: column; }
        .author-name { font-weight: bold; color: #fff; font-size: 14px; }
        .author-role { font-size: 12px; color: #aaa; margin-top: 2px; }
        .changelog-box { background: #111; border: 1px solid #333; padding: 10px; border-radius: 4px; margin-top: 15px; font-family: monospace; font-size: 12px; color: #8b949e; line-height: 1.6; }
        .changelog-box b { color: #4da6ff; }
        .btn-group { display: flex; gap: 5px; margin-top: 5px; }
        .btn-group button { flex: 1; padding: 4px; font-size: 11px; background: #333; color: #fff; border: 1px solid #555; border-radius: 3px; cursor: pointer; }
        
        /* ИИ */
        .ai-chat-box { flex: 1; overflow-y: auto; background: #111; border: 1px solid #333; border-radius: 4px; padding: 10px; display: flex; flex-direction: column; gap: 10px; margin-bottom: 10px; }
        .ai-msg { padding: 8px 12px; border-radius: 6px; max-width: 85%; font-size: 13px; line-height: 1.4; word-wrap: break-word; }
        .ai-msg.user { align-self: flex-end; background: var(--accent, #0f4c81); color: #fff; }
        .ai-msg.bot { align-self: flex-start; background: #252525; color: #ddd; border: 1px solid #333; }
        .ai-input-area { display: flex; gap: 5px; margin-bottom: 5px; }
        #ai-input { flex: 1; padding: 8px; background: #111; color: #fff; border: 1px solid #444; border-radius: 4px; outline: none; }
        #ai-send-btn { padding: 8px 15px; background: var(--accent, #0f4c81); color: #fff; border: none; border-radius: 4px; cursor: pointer; }
        #ai-send-btn:hover { opacity: 0.8; }
        .ai-clear-btn { font-size: 11px; background: transparent; border: 1px solid #555; color: #aaa; padding: 4px; border-radius: 4px; cursor: pointer; width: 100%; margin-bottom: 5px; }
        .ai-clear-btn:hover { color: #fff; border-color: #888; }
    `;
    document.head.appendChild(styles);

    // HTML
    const app = document.createElement('div');
    app.id = 'gfu-app';
    app.innerHTML = `
        <div class="gfu-titlebar" id="gfu-drag">
            <div id="lbl-title">— gf.util</div>
            <div class="gfu-controls"><span class="min">_</span><span class="close" id="gfu-close">✕</span></div>
        </div>
        <div class="gfu-body">
            <div class="gfu-sidebar" id="gfu-nav-container">
                <div class="gfu-nav active" data-target="home" id="nav-home">Главная</div>
                <div class="gfu-nav" data-target="ai" id="nav-ai">🤖 ИИ-Помощник</div>
                <div class="gfu-nav" data-target="window" id="nav-window">Окно</div>
                <div class="gfu-nav" data-target="theme" id="nav-theme">Тема</div>
                <div class="gfu-nav" data-target="game" id="nav-game">Стр. игры</div>
                <div class="gfu-nav" data-target="cat" id="nav-cat">Коты/Рыбы</div>
                <div class="gfu-nav" data-target="parser" id="nav-parser">Автопарсинг</div>
                <div class="gfu-nav" data-target="misc" id="nav-misc">Разное</div>
                <div class="gfu-nav" data-target="authors" id="nav-authors">Соавторы</div>
                
                <div class="gfu-fish-balance" id="fish-balance-display">🐟 Загрузка...</div>
            </div>
            
            <div class="gfu-content active" id="tab-home">
                <div class="gfu-header">
                    <div><h1 class="gfu-title" id="lbl-hello">Привет, _PERFECT_</h1><p class="gfu-subtitle" id="lbl-sub">gf.util v2 (Web+AI)</p></div>
                    <div class="gfu-flags">🇷🇺 🇺🇸</div>
                </div>
                <a href="https://t.me/" target="_blank" class="gfu-btn"><span id="lbl-tg">Telegram-канал</span><span>↗</span></a>
                <a href="https://github.com/rubcovegor548-sys/gf-util-web" target="_blank" class="gfu-btn"><span id="lbl-gh">Исходники на GitHub</span><span>↗</span></a>
                
                <button class="gfu-action-btn" id="btn-check-update" style="margin-top: 20px; background: #1e5e99; border-color: #2a7bc7;">🔄 Проверить обновления</button>
            </div>

            <!-- Вкладка ИИ -->
            <div class="gfu-content" id="tab-ai">
                <button class="ai-clear-btn" id="ai-clear">Очистить историю диалога</button>
                <div class="ai-chat-box" id="ai-chat-history"></div>
                <div class="ai-input-area">
                    <input type="text" id="ai-input" placeholder="Задай вопрос ИИ...">
                    <button id="ai-send-btn">➤</button>
                </div>
            </div>

            <div class="gfu-content" id="tab-window">
                <div class="gfu-row"><span id="lbl-reset">Сбросить позицию</span><button class="gfu-action-btn" style="width: auto; margin:0; padding: 4px 10px;" id="btn-reset-pos">Сброс</button></div>
                <div class="gfu-row"><span id="lbl-opacity">Прозрачность</span><input type="range" id="win-opacity" min="50" max="100" value="100"></div>
            </div>

            <div class="gfu-content" id="tab-theme">
                <div class="gfu-row"><span id="lbl-theme-dark">Темная тема</span><label class="gfu-switch"><input type="checkbox" id="t-dark"><span class="gfu-slider"></span></label></div>
                <div class="gfu-row"><span id="lbl-theme-font">Шрифт</span><select class="gfu-select" id="t-font"><option value="default">По умолч.</option><option value="Arial">Arial</option><option value="'Courier New'">Courier</option><option value="Georgia">Georgia</option></select></div>
                <div class="gfu-row"><span id="lbl-theme-bg">Фон</span><select class="gfu-select" id="t-bg"><option value="default">По умолч.</option><option value="dark">Черный</option><option value="gradient">Градиент</option></select></div>
                <div class="gfu-row"><span id="lbl-theme-accent">Акцент</span><select class="gfu-select" id="t-accent"><option value="#0f4c81">Синий</option><option value="#811a0f">Красный</option><option value="#0f8146">Зеленый</option></select></div>
            </div>

            <div class="gfu-content" id="tab-game">
                <p style="font-size:12px; color:#aaa;" id="lbl-game-info">Инструменты страницы</p>
                <button class="gfu-action-btn" id="btn-copy-title">📋 Название</button>
                <button class="gfu-action-btn" id="btn-copy-magnet">🧲 Magnet</button>
            </div>

            <div class="gfu-content" id="tab-cat">
                <div class="gfu-row"><span id="lbl-cat-fish">Автокорм рыбы</span><label class="gfu-switch"><input type="checkbox" id="c-fish"><span class="gfu-slider"></span></label></div>
                <div class="gfu-row"><span id="lbl-cat-cat">Автокорм кота</span><label class="gfu-switch"><input type="checkbox" id="c-cat"><span class="gfu-slider"></span></label></div>
                <div class="gfu-row" style="flex-direction: column; align-items: flex-start;"><span id="lbl-cat-skin">Скин кота</span><div class="btn-group" style="width: 100%;"><button id="skin-normal">Обычный</button><button id="skin-neon">Неон</button><button id="skin-matrix">Матрица</button></div></div>
            </div>

            <div class="gfu-content" id="tab-parser">
                <p style="font-size:12px; color:#aaa;" id="lbl-parser-info">Сбор ссылок</p>
                <button class="gfu-action-btn" id="btn-parse">🔍 Парсинг</button>
                <textarea class="gfu-textarea" id="parse-result" readonly></textarea>
            </div>

            <div class="gfu-content" id="tab-misc">
                <div class="gfu-row"><span id="lbl-misc-tts">Озвучка (O)</span><label class="gfu-switch"><input type="checkbox" id="m-tts" checked><span class="gfu-slider"></span></label></div>
                <div class="gfu-row"><span id="lbl-misc-enter">По Enter</span><label class="gfu-switch"><input type="checkbox" id="m-enter"><span class="gfu-slider"></span></label></div>
                <div class="gfu-row"><span id="lbl-misc-lang">Язык</span><select class="gfu-select" id="m-lang"><option value="ru">Русский</option><option value="en">English</option></select></div>
            </div>

            <div class="gfu-content" id="tab-authors">
                <h2 style="margin-top:0; color:#fff; font-size: 16px;" id="lbl-authors-title">Разработчики</h2>
                <div class="author-card"><div class="author-avatar" style="background: #e81123;">P</div><div class="author-info"><span class="author-name">Пуфыстик (_PERFECT_)</span><span class="author-role">Идеи и тесты</span></div></div>
                <div class="author-card"><div class="author-avatar" style="background: #28a745;">N</div><div class="author-info"><span class="author-name">nunemusegan-bot</span><span class="author-role">Код и парсер</span></div></div>
                <h3 style="color:#fff; margin-top:20px; font-size:14px;" id="lbl-changelog-title">📜 Журнал</h3>
                <div class="changelog-box">
                    <b>v26.0</b> - Добавлен виджет рыбов, память для ИИ, кнопка обновления.<br>
                    <b>v25.0</b> - Вживлен ИИ-помощник (чат через text.pollinations.ai).<br>
                    <b>v24.1</b> - Добавлен блок контекста для ИИ.<br>
                    <b>v24.0</b> - Функции из таблицы gf.util v2.
                </div>
            </div>
        </div>
    `;
    document.documentElement.appendChild(app);

    // Обновление языка
    function updateLanguage(lang) {
        currentLang = lang; localStorage.setItem('gfu_lang', lang);
        const t = LANGS[lang];
        document.getElementById('lbl-title').innerText = t.title;
        document.getElementById('lbl-hello').innerText = t.hello;
        document.getElementById('lbl-sub').innerText = t.sub;
        document.getElementById('lbl-tg').innerText = t.btnTg;
        document.getElementById('lbl-gh').innerText = t.btnGh;
        document.getElementById('nav-home').innerText = t.navHome;
        document.getElementById('nav-ai').innerText = t.navAi;
        document.getElementById('nav-window').innerText = t.navWindow;
        document.getElementById('nav-theme').innerText = t.navTheme;
        document.getElementById('nav-game').innerText = t.navGame;
        document.getElementById('nav-cat').innerText = t.navCat;
        document.getElementById('nav-parser').innerText = t.navParser;
        document.getElementById('nav-misc').innerText = t.navMisc;
        document.getElementById('nav-authors').innerText = t.navAuthors;
        document.getElementById('lbl-reset').innerText = t.resetPos;
        document.getElementById('lbl-opacity').innerText = t.opacity;
        document.getElementById('lbl-theme-dark').innerText = t.themeDark;
        document.getElementById('lbl-theme-font').innerText = t.themeFont;
        document.getElementById('lbl-theme-bg').innerText = t.themeBg;
        document.getElementById('lbl-theme-accent').innerText = t.themeAccent;
        document.getElementById('lbl-game-info').innerText = t.gameInfo;
        document.getElementById('lbl-cat-fish').innerText = t.catAutoFish;
        document.getElementById('lbl-cat-cat').innerText = t.catAutoCat;
        document.getElementById('lbl-cat-skin').innerText = t.catSkin;
        document.getElementById('lbl-parser-info').innerText = t.parserInfo;
        document.getElementById('btn-parse').innerText = t.parserBtn;
        document.getElementById('lbl-misc-tts').innerText = t.miscTts;
        document.getElementById('lbl-misc-enter').innerText = t.miscEnter;
        document.getElementById('lbl-misc-lang').innerText = t.miscLang;
        document.getElementById('lbl-authors-title').innerText = t.authorsTitle;
        document.getElementById('lbl-changelog-title').innerText = t.changelogTitle;
        document.getElementById('ai-input').placeholder = t.aiPlaceholder;
        document.getElementById('ai-clear').innerText = t.aiClear;
        document.getElementById('btn-check-update').innerText = t.btnUpdate;
        document.getElementById('m-lang').value = lang;
    }

    // Вкладки
    const navs = app.querySelectorAll('.gfu-nav');
    const tabs = app.querySelectorAll('.gfu-content');
    navs.forEach(nav => {
        nav.onclick = () => {
            navs.forEach(n => n.classList.remove('active'));
            tabs.forEach(t => t.classList.remove('active'));
            nav.classList.add('active');
            document.getElementById(`tab-${nav.dataset.target}`).classList.add('active');
        };
    });

    // Баланс рыбов
    function updateFishBalance() {
        const pageText = document.body.innerText;
        const match = pageText.match(/([\d\s]{1,10})\s*Рыбов/i);
        if (match) {
            const bal = match[1].trim();
            localStorage.setItem('gfu_fish_balance', bal);
            document.getElementById('fish-balance-display').innerText = `🐟 ${bal}`;
        } else {
            const cached = localStorage.getItem('gfu_fish_balance');
            document.getElementById('fish-balance-display').innerText = cached ? `🐟 ${cached} (кэш)` : `🐟 Нет данных`;
        }
    }
    setTimeout(updateFishBalance, 2000);

    // Проверка обновлений
    document.getElementById('btn-check-update').onclick = async () => {
        showToast('Проверка обновлений...', '#4da6ff');
        try {
            const res = await fetch(GITHUB_RAW_URL);
            const text = await res.text();
            const match = text.match(/\/\/\s*@version\s+([\d.]+)/);
            
            if (match && match[1]) {
                const remoteVersion = match[1];
                if (remoteVersion !== CURRENT_VERSION) {
                    showToast(`Доступна новая версия: v${remoteVersion}!`, '#a6e3a1', 5000);
                    if (confirm(`Вышла новая версия (v${remoteVersion}). Перейти на GitHub для обновления?`)) {
                        window.open('https://github.com/rubcovegor548-sys/gf-util-web', '_blank');
                    }
                } else {
                    showToast('У вас установлена последняя версия!', '#a6e3a1');
                }
            } else {
                showToast('Не удалось прочитать версию', '#e81123');
            }
        } catch (e) {
            showToast('Ошибка соединения с GitHub', '#e81123');
        }
    };

    // Остальные настройки (Окно, Тема, Игра, Кот, Парсер, Разное)
    document.getElementById('btn-reset-pos').onclick = () => {
        app.style.transform = 'translate(-50%, -50%)'; app.style.left = '50%'; app.style.top = '50%';
        localStorage.removeItem('gfu_x'); localStorage.removeItem('gfu_y'); showToast('Позиция сброшена');
    };
    document.getElementById('win-opacity').oninput = (e) => { app.style.opacity = e.target.value / 100; };
    
    const tDark = document.getElementById('t-dark');
    tDark.checked = localStorage.getItem('gf_dark') === 'true';
    tDark.onchange = (e) => {
        localStorage.setItem('gf_dark', e.target.checked);
        document.documentElement.style.filter = e.target.checked ? 'invert(0.92) hue-rotate(180deg)' : 'none';
    };
    if (tDark.checked) document.documentElement.style.filter = 'invert(0.92) hue-rotate(180deg)';
    
    document.getElementById('t-font').onchange = (e) => { document.body.style.fontFamily = e.target.value === 'default' ? '' : e.target.value; };
    document.getElementById('t-bg').onchange = (e) => {
        if (e.target.value === 'default') document.body.style.background = '';
        else if (e.target.value === 'dark') document.body.style.background = '#111';
        else if (e.target.value === 'gradient') document.body.style.background = 'linear-gradient(135deg, #1e1e2e, #0d1117)';
    };
    
    const tAccent = document.getElementById('t-accent');
    tAccent.onchange = (e) => { app.style.setProperty('--accent', e.target.value); localStorage.setItem('gfu_accent', e.target.value); };
    if (localStorage.getItem('gfu_accent')) { app.style.setProperty('--accent', localStorage.getItem('gfu_accent')); tAccent.value = localStorage.getItem('gfu_accent'); }

    document.getElementById('btn-copy-title').onclick = () => navigator.clipboard.writeText(document.title.replace(/Скачать|торрент/gi, '').trim()).then(() => showToast('OK!'));
    document.getElementById('btn-copy-magnet').onclick = () => {
        const mag = document.querySelector('a[href^="magnet:"]');
        if (mag) navigator.clipboard.writeText(mag.href).then(() => showToast('OK!'));
        else showToast('Not found', '#e81123');
    };

    function findBtn(type) {
        const btns = Array.from(document.querySelectorAll('button, a.btn, .btn'));
        return btns.find(b => {
            const txt = (b.innerText || b.value || '').toLowerCase();
            if (type === 'fish') return txt.includes('поглотител') || txt.includes('кормить рыб');
            if (type === 'cat') return txt.includes('покормить') || txt.includes('кормить кот');
            return false;
        });
    }
    const cFish = document.getElementById('c-fish');
    cFish.checked = localStorage.getItem('gf_auto_fish') === 'true';
    cFish.onchange = (e) => {
        localStorage.setItem('gf_auto_fish', e.target.checked);
        if (e.target.checked) fishInterval = setInterval(() => { const b = findBtn('fish'); if (b) b.click(); }, 60000);
        else clearInterval(fishInterval);
    };
    if (cFish.checked) fishInterval = setInterval(() => { const b = findBtn('fish'); if (b) b.click(); }, 60000);

    const cCat = document.getElementById('c-cat');
    cCat.checked = localStorage.getItem('gf_auto_cat') === 'true';
    cCat.onchange = (e) => {
        localStorage.setItem('gf_auto_cat', e.target.checked);
        if (e.target.checked) catInterval = setInterval(() => { const b = findBtn('cat'); if (b) b.click(); }, 60000);
        else clearInterval(catInterval);
    };
    if (cCat.checked) catInterval = setInterval(() => { const b = findBtn('cat'); if (b) b.click(); }, 60000);

    function applyCatSkin(skin) {
        const catImg = document.querySelector('.user-cat-avatar img, .my-cat img, img[src*="cat"]');
        if (!catImg) return showToast('Аватар кота не найден', '#e81123');
        catImg.style.transition = 'filter 0.3s';
        if (skin === 'normal') { catImg.style.filter = 'none'; catImg.style.boxShadow = 'none'; }
        else if (skin === 'neon') { catImg.style.filter = 'hue-rotate(90deg) saturate(3)'; catImg.style.boxShadow = '0 0 15px #00ffcc'; }
        else if (skin === 'matrix') { catImg.style.filter = 'hue-rotate(270deg) contrast(200%)'; catImg.style.boxShadow = '0 0 15px #00ff00'; }
        localStorage.setItem('gfu_cat_skin', skin);
    }
    document.getElementById('skin-normal').onclick = () => applyCatSkin('normal');
    document.getElementById('skin-neon').onclick = () => applyCatSkin('neon');
    document.getElementById('skin-matrix').onclick = () => applyCatSkin('matrix');
    setTimeout(() => { const s = localStorage.getItem('gfu_cat_skin'); if (s) applyCatSkin(s); }, 2000);

    document.getElementById('btn-parse').onclick = () => {
        const links = Array.from(document.querySelectorAll('a[href^="magnet:"]')).map(a => a.href);
        document.getElementById('parse-result').value = links.length ? links.join('\n') : 'Ссылок не найдено.';
        showToast(`Найдено: ${links.length}`);
    };

    const mTts = document.getElementById('m-tts');
    mTts.checked = localStorage.getItem('gf_tts') !== 'false';
    mTts.onchange = (e) => localStorage.setItem('gf_tts', e.target.checked);
    const mEnter = document.getElementById('m-enter');
    mEnter.checked = localStorage.getItem('gf_enter') === 'true';
    mEnter.onchange = (e) => localStorage.setItem('gf_enter', e.target.checked);
    document.getElementById('m-lang').onchange = (e) => updateLanguage(e.target.value);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && mEnter.checked) {
            const active = document.activeElement;
            if (active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT')) {
                e.preventDefault(); const form = active.closest('form');
                if (form) { const btn = form.querySelector('button[type="submit"]'); if (btn) btn.click(); }
            }
        }
    });

    // ИИ ЛОГИКА С ПАМЯТЬЮ
    const aiInput = document.getElementById('ai-input');
    const aiSendBtn = document.getElementById('ai-send-btn');
    const aiHistoryBox = document.getElementById('ai-chat-history');
    const aiClearBtn = document.getElementById('ai-clear');

    let chatHistory = JSON.parse(localStorage.getItem('gfu_ai_history') || '[]');

    function addAiMessage(text, sender) {
        const msg = document.createElement('div');
        msg.className = `ai-msg ${sender}`;
        msg.innerText = text;
        aiHistoryBox.appendChild(msg);
        aiHistoryBox.scrollTop = aiHistoryBox.scrollHeight;
        return msg;
    }

    function renderHistory() {
        aiHistoryBox.innerHTML = '';
        if (chatHistory.length === 0) {
            addAiMessage(LANGS[currentLang].aiGreeting, 'bot');
        } else {
            chatHistory.forEach(msg => addAiMessage(msg.content, msg.role === 'user' ? 'user' : 'bot'));
        }
    }

    aiClearBtn.onclick = () => {
        chatHistory = [];
        localStorage.removeItem('gfu_ai_history');
        renderHistory();
        showToast('История очищена');
    };

    async function sendToAI() {
        const text = aiInput.value.trim();
        if (!text) return;
        
        addAiMessage(text, 'user');
        chatHistory.push({ role: 'user', content: text });
        aiInput.value = '';
        
        const loadingMsg = addAiMessage('Думает...', 'bot');
        loadingMsg.style.color = '#888';

        // Берем последние 5 сообщений для контекста
        const recentHistory = chatHistory.slice(-5).map(m => `${m.role === 'user' ? 'Пользователь' : 'ИИ'}: ${m.content}`).join('\n');

        try {
            const prompt = encodeURIComponent(`Ты встроенный ИИ-помощник в программе gf.util для торрент-сайта gofrag.ru. Пользователя зовут _PERFECT_. Отвечай кратко и по делу. История диалога:\n${recentHistory}\nОтветь на последнее сообщение.`);
            const response = await fetch(`https://text.pollinations.ai/${prompt}`);
            
            if (!response.ok) throw new Error('Network error');
            const data = await response.text();
            
            loadingMsg.innerText = data;
            loadingMsg.style.color = '#ddd';
            
            chatHistory.push({ role: 'assistant', content: data });
            localStorage.setItem('gfu_ai_history', JSON.stringify(chatHistory.slice(-10))); // Храним только 10 последних

        } catch (e) {
            console.error(e);
            loadingMsg.innerText = 'Ошибка подключения к ИИ. Попробуйте позже.';
            loadingMsg.style.color = '#e81123';
        }
    }

    aiSendBtn.onclick = sendToAI;
    aiInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendToAI(); });

    // Перетаскивание
    const dragBar = document.getElementById('gfu-drag');
    let isDragging = false, startX, startY, startLeft, startTop;
    dragBar.addEventListener('mousedown', (e) => {
        if (e.target.closest('.gfu-controls')) return;
        isDragging = true; const rect = app.getBoundingClientRect();
        app.style.transform = 'none'; app.style.left = rect.left + 'px'; app.style.top = rect.top + 'px';
        startX = e.clientX; startY = e.clientY; startLeft = rect.left; startTop = rect.top;
    });
    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        app.style.left = (startLeft + e.clientX - startX) + 'px';
        app.style.top = (startTop + e.clientY - startY) + 'px';
    });
    document.addEventListener('mouseup', () => {
        if (isDragging) { isDragging = false; localStorage.setItem('gfu_x', app.style.left); localStorage.setItem('gfu_y', app.style.top); }
    });
    const savedX = localStorage.getItem('gfu_x'); const savedY = localStorage.getItem('gfu_y');
    if (savedX && savedY) { app.style.transform = 'none'; app.style.left = savedX; app.style.top = savedY; }
    document.getElementById('gfu-close').onclick = () => app.classList.remove('active');

    // Озвучка, скриншот
    function applyRuAccent(text) {
        const map = { a:'а', b:'б', c:'к', d:'д', e:'е', f:'ф', g:'г', h:'х', i:'и', j:'дж', k:'к', l:'л', m:'м', n:'н', o:'о', p:'п', q:'к', r:'р', s:'с', t:'т', u:'у', v:'в', w:'в', x:'кс', y:'и', z:'з', A:'А', B:'Б', C:'К', D:'Д', E:'Е', F:'Ф', G:'Г', H:'Х', I:'И', J:'Дж', K:'К', L:'Л', M:'М', N:'Н', O:'О', P:'П', Q:'К', R:'Р', S:'С', T:'Т', U:'У', V:'В', W:'В', X:'Кс', Y:'И', Z:'З' };
        return text.replace(/\b[a-zA-Z]{2,}\b/g, (word) => {
            let w = word.toLowerCase().replace(/sh/g, 'ш').replace(/ch/g, 'ч').replace(/th/g, 'т').replace(/ph/g, 'ф').replace(/oo/g, 'у').replace(/ee/g, 'и').replace(/ea/g, 'и').replace(/ay/g, 'ей').replace(/ey/g, 'ей').replace(/ck/g, 'к').replace(/qu/g, 'кв');
            let res = ''; for (let i = 0; i < w.length; i++) res += map[w[i]] || w[i];
            if (word[0] === word[0].toUpperCase()) res = res.charAt(0).toUpperCase() + res.slice(1);
            return res;
        });
    }

    function startEmotionalTTS(text) {
        window.speechSynthesis.cancel(); isReading = true;
        const accentedText = applyRuAccent(text);
        const sentences = accentedText.match(/[^.!?]+[.!?]+/g) || [accentedText];
        const voices = window.speechSynthesis.getVoices();
        const ruVoice = voices.find(v => v.lang.includes('ru') || v.name.includes('Russian'));
        let finishedCount = 0;
        sentences.forEach(sentence => {
            const chunk = sentence.trim(); if (!chunk) { finishedCount++; return; }
            const ut = new SpeechSynthesisUtterance(chunk);
            ut.lang = 'ru-RU'; ut.volume = 1.0; if (ruVoice) ut.voice = ruVoice;
            let rMod = 1.0, pMod = 1.0;
            if (chunk.includes('!')) { rMod = 1.15; pMod = 1.2; }
            else if (chunk.includes('?')) { rMod = 0.95; pMod = 1.15; }
            else if (chunk.includes('...')) { rMod = 0.85; pMod = 0.9; }
            ut.rate = speechRate * rMod; ut.pitch = pMod;
            ut.onend = () => { finishedCount++; if (finishedCount === sentences.length) { isReading = false; showToast('TTS Done'); } };
            window.speechSynthesis.speak(ut);
        });
    }

    document.addEventListener('keydown', (e) => {
        const activeEl = document.activeElement;
        if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable)) {
            if (e.key === 'Escape') { window.speechSynthesis.cancel(); app.classList.remove('active'); }
            return;
        }
        if (e.code === 'KeyP') app.classList.toggle('active');
        if (e.code === 'KeyI') { const text = window.getSelection().toString().trim(); if (text) navigator.clipboard.writeText(text).then(() => showToast('Copied!')); }
        if (e.code === 'KeyO') {
            if (!mTts.checked) return;
            if (isReading) { window.speechSynthesis.cancel(); isReading = false; return; }
            const text = window.getSelection().toString().trim(); if (text) startEmotionalTTS(text);
        }
        if (e.code === 'KeyL') takeScreenshot();
    });

    async function takeScreenshot() {
        if (isSnipping) return; isSnipping = true; showToast('Select screen...');
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            const video = document.createElement('video'); video.srcObject = stream; video.play();
            video.onplaying = () => {
                setTimeout(() => {
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
                    canvas.getContext('2d').drawImage(video, 0, 0);
                    stream.getTracks().forEach(t => t.stop());
                    cropImage(canvas);
                }, 200);
            };
        } catch { isSnipping = false; showToast('Cancelled'); }
    }

    function cropImage(sourceCanvas) {
        const overlay = document.createElement('div');
        overlay.style.cssText = `position:fixed;top:0;left:0;width:100vw;height:100vh;background:#000;z-index:9999999999;cursor:crosshair;display:flex;justify-content:center;align-items:center;`;
        const bg = document.createElement('canvas');
        bg.width = sourceCanvas.width; bg.height = sourceCanvas.height;
        bg.style.cssText = `max-width:100vw;max-height:100vh;object-fit:contain;pointer-events:none;`;
        bg.getContext('2d').drawImage(sourceCanvas, 0, 0); overlay.appendChild(bg);
        const sel = document.createElement('div');
        sel.style.cssText = `position:absolute;border:2px solid #4da6ff;background:rgba(77,166,255,0.2);display:none;pointer-events:none;box-shadow:0 0 0 9999px rgba(0,0,0,0.7);`;
        overlay.appendChild(sel); document.body.appendChild(overlay);
        let isDraw = false, sx, sy;
        overlay.onmousedown = (e) => { isDraw = true; const r = bg.getBoundingClientRect(); sx = Math.max(r.left, Math.min(e.clientX, r.right)); sy = Math.max(r.top, Math.min(e.clientY, r.bottom)); sel.style.display = 'block'; sel.style.left = sx + 'px'; sel.style.top = sy + 'px'; sel.style.width = '0px'; sel.style.height = '0px'; };
        overlay.onmousemove = (e) => { if (!isDraw) return; const r = bg.getBoundingClientRect(); const cx = Math.max(r.left, Math.min(e.clientX, r.right)), cy = Math.max(r.top, Math.min(e.clientY, r.bottom)); const x = Math.min(sx, cx), y = Math.min(sy, cy), w = Math.abs(cx - sx), h = Math.abs(cy - sy); sel.style.left = x + 'px'; sel.style.top = y + 'px'; sel.style.width = w + 'px'; sel.style.height = h + 'px'; };
        overlay.onmouseup = (e) => { if (!isDraw) return; isDraw = false; const r = bg.getBoundingClientRect(); const cx = Math.max(r.left, Math.min(e.clientX, r.right)), cy = Math.max(r.top, Math.min(e.clientY, r.bottom)); const x = Math.min(sx, cx), y = Math.min(sy, cy), w = Math.abs(cx - sx), h = Math.abs(cy - sy); overlay.remove(); isSnipping = false; if (w < 10 || h < 10) return; const scaleX = sourceCanvas.width / r.width, scaleY = sourceCanvas.height / r.height; const cropCanvas = document.createElement('canvas'); cropCanvas.width = w * scaleX; cropCanvas.height = h * scaleY; cropCanvas.getContext('2d').drawImage(sourceCanvas, (x-r.left)*scaleX, (y-r.top)*scaleY, w*scaleX, h*scaleY, 0, 0, w*scaleX, h*scaleY); cropCanvas.toBlob(blob => { const item = new ClipboardItem({ 'image/png': blob }); navigator.clipboard.write([item]).then(() => showToast('📸 Photo in clipboard (Win+V)!')); }); };
    }

    // Инициализация
    updateLanguage(currentLang);
    renderHistory(); // Отрисовать историю ИИ
    if (localStorage.getItem('gfu_active') === 'true') app.classList.add('active');
    app.addEventListener('click', () => localStorage.setItem('gfu_active', app.classList.contains('active')));

})();
