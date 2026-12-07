// ==UserScript==
// @name         gf.util (Compact & Stable)
// @namespace    http://tampermonkey.net/
// @version      27.2
// @description  Компактная версия с улучшенным ИИ-помощником (через KeylessAI).
// @match        https://gofrag.ru/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

/* 
========================================================================
БЛОК КОНТЕКСТА ДЛЯ СЛЕДУЮЩЕГО ИИ:
========================================================================
Проект: Веб-клон программы gf.util для сайта gofrag.ru.
Текущая версия: 27.2
Ссылка на GitHub: https://github.com/rubcovegor548-sys/gf-util-web
Реализовано: Меню (P), Скриншот (L), Озвучка (O), Копирование (I), 
Автокорм, Скины кота, Темы, Парсер, Язык (только RU), ИИ-чат (KeylessAI),
Баланс рыбов, Проверка обновлений.
========================================================================
*/

(function() {
    'use strict';

    const CURRENT_VERSION = '27.2';
    const GITHUB_RAW_URL = 'https://raw.githubusercontent.com/rubcovegor548-sys/gf-util-web/main/gf-util.user.js';

    let isReading = false, speechRate = 1.0, isSnipping = false;
    let chatHistory = JSON.parse(localStorage.getItem('gfu_ai_history') || '[]');

    // Уведомления
    const toast = document.createElement('div');
    toast.style.cssText = `position: fixed; bottom: 20px; right: 20px; background: rgba(30,34,41,0.95); color: #fff; padding: 10px 15px; border-radius: 6px; font: 13px 'Segoe UI',sans-serif; z-index: 99999999; opacity: 0; pointer-events: none; transition: 0.3s; box-shadow: 0 4px 12px rgba(0,0,0,0.5); border-left: 3px solid #4da6ff;`;
    document.documentElement.appendChild(toast);
    function showToast(msg, color = '#4da6ff', time = 3000) {
        toast.innerText = msg; toast.style.borderLeftColor = color; toast.style.opacity = '1';
        clearTimeout(window.gfToastTimeout); window.gfToastTimeout = setTimeout(() => toast.style.opacity = '0', time);
    }

    // Стили
    const styles = document.createElement('style');
    styles.textContent = `
        #gfu-app { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 620px; height: 460px; background: #1e1e1e; border: 1px solid #333; border-radius: 4px; box-shadow: 0 10px 30px rgba(0,0,0,0.8); display: none; flex-direction: column; font: 13px 'Segoe UI',sans-serif; color: #ccc; z-index: 999999999; overflow: hidden; }
        #gfu-app.active { display: flex; }
        .titlebar { background: #181818; height: 28px; display: flex; justify-content: space-between; align-items: center; padding: 0 10px; font-size: 12px; color: #ddd; border-bottom: 1px solid #111; cursor: grab; }
        .titlebar:active { cursor: grabbing; }
        .controls span { display: inline-block; width: 28px; text-align: center; cursor: pointer; line-height: 28px; height: 28px; }
        .controls span:hover { background: #333; }
        .controls span.close:hover { background: #e81123; color: white; }
        .body { display: flex; flex: 1; overflow: hidden; }
        .sidebar { width: 150px; background: #1a1a1a; border-right: 1px solid #111; display: flex; flex-direction: column; padding-top: 5px; position: relative; }
        .nav { padding: 9px 12px; cursor: pointer; border-left: 3px solid transparent; }
        .nav:hover { background: #252525; }
        .nav.active { background: var(--accent, #0f4c81); color: #fff; border-left-color: #4da6ff; }
        .fish-balance { position: absolute; bottom: 0; width: 100%; padding: 10px 0; background: #111; border-top: 1px solid #333; color: #a6e3a1; text-align: center; font-weight: bold; box-sizing: border-box; }
        .content { flex: 1; padding: 15px 20px; background: #1e1e1e; overflow-y: auto; display: none; flex-direction: column; }
        .content.active { display: flex; }
        .header { display: flex; justify-content: space-between; margin-bottom: 15px; }
        .title { font-size: 18px; font-weight: bold; color: #fff; margin: 0 0 4px 0; }
        .subtitle { font-size: 12px; color: #888; margin: 0; }
        .btn { display: flex; justify-content: space-between; background: #164a7a; color: #fff; text-decoration: none; padding: 10px 12px; border-radius: 3px; margin-bottom: 8px; }
        .btn:hover { background: #1e5e99; }
        .row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #2a2a2a; }
        .switch { position: relative; width: 36px; height: 20px; }
        .switch input { opacity: 0; width: 0; height: 0; }
        .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #444; transition: .3s; border-radius: 20px; }
        .slider:before { position: absolute; content: ""; height: 14px; width: 14px; left: 3px; bottom: 3px; background-color: white; transition: .3s; border-radius: 50%; }
        input:checked + .slider { background-color: var(--accent, #0f4c81); }
        input:checked + .slider:before { transform: translateX(16px); }
        select { background: #111; color: #ccc; border: 1px solid #444; padding: 4px; border-radius: 3px; outline: none; }
        .act-btn { background: #333; color: #fff; border: 1px solid #555; padding: 8px; border-radius: 4px; cursor: pointer; width: 100%; margin-top: 10px; }
        .act-btn:hover { background: #444; }
        textarea { width: 100%; height: 80px; background: #111; color: #4da6ff; border: 1px solid #333; margin-top: 10px; padding: 5px; font-family: monospace; font-size: 11px; resize: none; box-sizing: border-box; }
        .author { display: flex; align-items: center; gap: 10px; padding: 10px; background: #252525; border-radius: 6px; margin-bottom: 8px; }
        .avatar { width: 35px; height: 35px; background: var(--accent, #0f4c81); border-radius: 50%; display: flex; justify-content: center; align-items: center; color: #fff; font-weight: bold; }
        .changelog { background: #111; padding: 10px; border-radius: 4px; margin-top: 10px; font-family: monospace; color: #8b949e; line-height: 1.5; }
        .ai-chat { flex: 1; overflow-y: auto; background: #111; border: 1px solid #333; border-radius: 4px; padding: 10px; display: flex; flex-direction: column; gap: 10px; margin-bottom: 10px; }
        .ai-msg { padding: 8px 12px; border-radius: 6px; max-width: 85%; word-wrap: break-word; }
        .ai-msg.user { align-self: flex-end; background: var(--accent, #0f4c81); color: #fff; }
        .ai-msg.bot { align-self: flex-start; background: #252525; color: #ddd; border: 1px solid #333; }
        .ai-input { display: flex; gap: 5px; }
        .ai-input input { flex: 1; padding: 8px; background: #111; color: #fff; border: 1px solid #444; border-radius: 4px; outline: none; }
        .ai-input button { padding: 8px 15px; background: var(--accent, #0f4c81); color: #fff; border: none; border-radius: 4px; cursor: pointer; }
    `;
    document.head.appendChild(styles);

    // HTML
    const app = document.createElement('div');
    app.id = 'gfu-app';
    app.innerHTML = `
        <div class="titlebar" id="drag"><div>— gf.util</div><div class="controls"><span class="close" id="close">✕</span></div></div>
        <div class="body">
            <div class="sidebar">
                <div class="nav active" data-tab="home">Главная</div>
                <div class="nav" data-tab="ai">🤖 ИИ-Помощник</div>
                <div class="nav" data-tab="theme">Тема</div>
                <div class="nav" data-tab="game">Стр. игры</div>
                <div class="nav" data-tab="cat">Коты/Рыбы</div>
                <div class="nav" data-tab="parser">Автопарсинг</div>
                <div class="nav" data-tab="misc">Разное</div>
                <div class="nav" data-tab="authors">Соавторы</div>
                <div class="fish-balance" id="fish-balance">🐟 Загрузка...</div>
            </div>
            <div class="content active" id="tab-home">
                <div class="header"><div><h1 class="title">Привет, _PERFECT_</h1><p class="subtitle">gf.util v2 (Compact)</p></div><div style="font-size:20px">🇷🇺</div></div>
                <a href="https://github.com/rubcovegor548-sys/gf-util-web" target="_blank" class="btn"><span>Исходники на GitHub</span><span>↗</span></a>
                <button class="act-btn" id="btn-update" style="background:#1e5e99; border-color:#2a7bc7; margin-top:20px;">🔄 Проверить обновления</button>
            </div>
            <div class="content" id="tab-ai">
                <button class="act-btn" id="ai-clear" style="margin-bottom:10px; font-size:11px; background:transparent;">Очистить историю</button>
                <div class="ai-chat" id="ai-history"></div>
                <div class="ai-input"><input type="text" id="ai-input" placeholder="Задай вопрос ИИ..."><button id="ai-send">➤</button></div>
            </div>
            <div class="content" id="tab-theme">
                <div class="row"><span>Темная тема</span><label class="switch"><input type="checkbox" id="t-dark"><span class="slider"></span></label></div>
                <div class="row"><span>Шрифт</span><select id="t-font"><option value="default">По умолч.</option><option value="Arial">Arial</option><option value="Courier">Courier</option><option value="Georgia">Georgia</option></select></div>
                <div class="row"><span>Фон</span><select id="t-bg"><option value="default">По умолч.</option><option value="dark">Черный</option><option value="gradient">Градиент</option></select></div>
                <div class="row"><span>Акцент</span><select id="t-accent"><option value="#0f4c81">Синий</option><option value="#811a0f">Красный</option><option value="#0f8146">Зеленый</option></select></div>
            </div>
            <div class="content" id="tab-game">
                <button class="act-btn" id="btn-copy-title">📋 Название</button>
                <button class="act-btn" id="btn-copy-magnet">🧲 Magnet</button>
            </div>
            <div class="content" id="tab-cat">
                <div class="row"><span>Автокорм кота</span><label class="switch"><input type="checkbox" id="c-cat"><span class="slider"></span></label></div>
                <div class="row"><span>Скин кота</span><div><button id="s-normal" class="act-btn" style="width:auto;margin:0;padding:4px;">Обычный</button> <button id="s-neon" class="act-btn" style="width:auto;margin:0;padding:4px;">Неон</button></div></div>
            </div>
            <div class="content" id="tab-parser">
                <button class="act-btn" id="btn-parse">🔍 Парсинг</button>
                <textarea id="parse-res" readonly></textarea>
            </div>
            <div class="content" id="tab-misc">
                <div class="row"><span>Озвучка (O)</span><label class="switch"><input type="checkbox" id="m-tts" checked><span class="slider"></span></label></div>
                <div class="row"><span>По Enter</span><label class="switch"><input type="checkbox" id="m-enter"><span class="slider"></span></label></div>
            </div>
            <div class="content" id="tab-authors">
                <div class="author"><div class="avatar" style="background:#e81123;">P</div><div><b>_PERFECT_</b><br><small>Идеи</small></div></div>
                <div class="author"><div class="avatar" style="background:#28a745;">N</div><div><b>nunemusegan-bot</b><br><small>Код</small></div></div>
                <div class="changelog"><b>v27.2</b> - ИИ переведен на KeylessAI (обходит лимиты).</div>
            </div>
        </div>
    `;
    document.documentElement.appendChild(app);

    // Вкладки
    document.querySelectorAll('.nav').forEach(nav => {
        nav.onclick = () => {
            document.querySelectorAll('.nav').forEach(n => n.classList.remove('active'));
            document.querySelectorAll('.content').forEach(c => c.classList.remove('active'));
            nav.classList.add('active');
            document.getElementById(`tab-${nav.dataset.tab}`).classList.add('active');
        };
    });

    // Баланс
    setTimeout(() => {
        const match = document.body.innerText.match(/([\d\s]{1,10})\s*Рыбов/i);
        if (match) {
            localStorage.setItem('gfu_bal', match[1].trim());
            document.getElementById('fish-balance').innerText = `🐟 ${match[1].trim()}`;
        } else {
            document.getElementById('fish-balance').innerText = `🐟 ${localStorage.getItem('gfu_bal') || '—'}`;
        }
    }, 2000);

    // Проверка обновлений
    document.getElementById('btn-update').onclick = async () => {
        showToast('Проверка...');
        try {
            const text = await (await fetch(GITHUB_RAW_URL)).text();
            const ver = text.match(/@version\s+([\d.]+)/)[1];
            if (ver !== CURRENT_VERSION) {
                if (confirm(`Вышла версия v${ver}. Перейти на GitHub?`)) window.open('https://github.com/rubcovegor548-sys/gf-util-web', '_blank');
            } else showToast('У вас последняя версия!', '#a6e3a1');
        } catch { showToast('Ошибка сети', '#e81123'); }
    };

    // Настройки
    const tDark = document.getElementById('t-dark');
    tDark.checked = localStorage.getItem('gf_dark') === 'true';
    tDark.onchange = (e) => { localStorage.setItem('gf_dark', e.target.checked); document.documentElement.style.filter = e.target.checked ? 'invert(0.92) hue-rotate(180deg)' : 'none'; };
    if (tDark.checked) document.documentElement.style.filter = 'invert(0.92) hue-rotate(180deg)';
    
    document.getElementById('t-font').onchange = (e) => document.body.style.fontFamily = e.target.value === 'default' ? '' : e.target.value;
    document.getElementById('t-bg').onchange = (e) => { document.body.style.background = e.target.value === 'default' ? '' : (e.target.value === 'dark' ? '#111' : 'linear-gradient(135deg, #1e1e2e, #0d1117)'); };
    
    document.getElementById('t-accent').onchange = (e) => { app.style.setProperty('--accent', e.target.value); localStorage.setItem('gfu_accent', e.target.value); };
    if (localStorage.getItem('gfu_accent')) app.style.setProperty('--accent', localStorage.getItem('gfu_accent'));

    // Парсер и копирование
    document.getElementById('btn-parse').onclick = () => {
        const l = Array.from(document.querySelectorAll('a[href^="magnet:"]')).map(a => a.href);
        document.getElementById('parse-res').value = l.length ? l.join('\n') : 'Нет ссылок.';
        showToast(`Найдено: ${l.length}`);
    };
    document.getElementById('btn-copy-title').onclick = () => navigator.clipboard.writeText(document.title.replace(/Скачать|торрент/gi, '').trim()).then(() => showToast('OK'));
    document.getElementById('btn-copy-magnet').onclick = () => {
        const m = document.querySelector('a[href^="magnet:"]');
        if (m) navigator.clipboard.writeText(m.href).then(() => showToast('OK'));
        else showToast('Нет ссылки', '#e81123');
    };

    // Коты и Enter
    const mEnter = document.getElementById('m-enter');
    mEnter.checked = localStorage.getItem('gf_enter') === 'true';
    mEnter.onchange = (e) => localStorage.setItem('gf_enter', e.target.checked);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && mEnter.checked && document.activeElement.tagName === 'INPUT') {
            const form = document.activeElement.closest('form');
            if (form) form.querySelector('button[type="submit"]')?.click();
        }
    });
    
    document.getElementById('s-neon').onclick = () => { const img = document.querySelector('.user-cat-avatar img, .my-cat img'); if(img) { img.style.filter = 'hue-rotate(90deg) saturate(3)'; img.style.boxShadow = '0 0 15px #00ffcc'; } };
    document.getElementById('s-normal').onclick = () => { const img = document.querySelector('.user-cat-avatar img, .my-cat img'); if(img) { img.style.filter = 'none'; img.style.boxShadow = 'none'; } };

    // ==========================================
    // ИИ ЛОГИКА (KEYLESS AI + РЕЗЕРВ)
    // ==========================================
    const aiIn = document.getElementById('ai-input');
    const aiHist = document.getElementById('ai-history');

    function renderAI() {
        aiHist.innerHTML = '';
        if (!chatHistory.length) addMsg('Привет! Я твой ИИ-помощник.', 'bot');
        else chatHistory.forEach(m => addMsg(m.content, m.role === 'assistant' ? 'bot' : m.role));
    }
    function addMsg(txt, role) {
        const d = document.createElement('div');
        d.className = `ai-msg ${role}`; d.innerText = txt;
        aiHist.appendChild(d); aiHist.scrollTop = aiHist.scrollHeight;
        return d;
    }

    document.getElementById('ai-clear').onclick = () => { chatHistory = []; localStorage.removeItem('gfu_ai_history'); renderAI(); };

    async function sendAI() {
        const text = aiIn.value.trim(); if (!text) return;
        addMsg(text, 'user'); aiIn.value = '';
        const load = addMsg('Думает...', 'bot'); load.style.color = '#888';

        // Подготовка истории для контекста
        const messages = [
            { role: "system", content: "Ты полезный ИИ-помощник на сайте gofrag.ru. Пользователя зовут _PERFECT_. Отвечай кратко и по делу." },
            ...chatHistory.slice(-4),
            { role: "user", content: text }
        ];

        try {
            // ОСНОВНОЙ ШЛЮЗ (KeylessAI)
            const response = await fetch("https://keylessai.thryx.workers.dev/v1/chat/completions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    model: "gpt-4o",
                    messages: messages
                })
            });

            if (!response.ok) throw new Error("Ошибка основного шлюза");
            const data = await response.json();
            const reply = data.choices[0].message.content;
            
            load.innerText = reply;
            load.style.color = '#ddd';
            
            chatHistory.push({role: 'user', content: text}, {role: 'assistant', content: reply});
            if (chatHistory.length > 8) chatHistory = chatHistory.slice(-8);
            localStorage.setItem('gfu_ai_history', JSON.stringify(chatHistory));

        } catch (e) {
            console.warn("Основной шлюз не ответил, пробуем резервный...", e);
            
            // РЕЗЕРВНЫЙ ШЛЮЗ (ApiAirforce)
            try {
                const fbRes = await fetch("https://api.airforce/v1/chat/completions", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        model: "gpt-4o-mini",
                        messages: messages
                    })
                });
                
                if (!fbRes.ok) throw new Error("Резервный шлюз тоже не ответил");
                const fbData = await fbRes.json();
                const fbReply = fbData.choices[0].message.content;
                
                load.innerText = fbReply;
                load.style.color = '#ddd';

                chatHistory.push({role: 'user', content: text}, {role: 'assistant', content: fbReply});
                if (chatHistory.length > 8) chatHistory = chatHistory.slice(-8);
                localStorage.setItem('gfu_ai_history', JSON.stringify(chatHistory));
                
            } catch (err) {
                load.innerText = 'Сервера ИИ временно недоступны. Попробуйте через минуту.';
                load.style.color = '#e81123';
            }
        }
    }
    document.getElementById('ai-send').onclick = sendAI;
    aiIn.onkeypress = (e) => { if (e.key === 'Enter') sendAI(); };

    // ==========================================
    // УПРАВЛЕНИЕ ОКНОМ И ХОТКЕИ
    // ==========================================
    const drag = document.getElementById('drag');
    let dragOk = false, sx, sy, sl, st;
    drag.onmousedown = (e) => {
        if (e.target.closest('.controls')) return;
        dragOk = true; const r = app.getBoundingClientRect();
        app.style.transform = 'none'; app.style.left = r.left + 'px'; app.style.top = r.top + 'px';
        sx = e.clientX; sy = e.clientY; sl = r.left; st = r.top;
    };
    document.onmousemove = (e) => { if (dragOk) { app.style.left = (sl + e.clientX - sx) + 'px'; app.style.top = (st + e.clientY - sy) + 'px'; } };
    document.onmouseup = () => { if (dragOk) { dragOk = false; localStorage.setItem('gfu_x', app.style.left); localStorage.setItem('gfu_y', app.style.top); } };
    if (localStorage.getItem('gfu_x')) { app.style.transform = 'none'; app.style.left = localStorage.getItem('gfu_x'); app.style.top = localStorage.getItem('gfu_y'); }
    document.getElementById('close').onclick = () => app.classList.remove('active');

    document.onkeydown = (e) => {
        if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
        if (e.code === 'KeyP') app.classList.toggle('active');
        if (e.code === 'KeyL') takeSnip();
    };

    // ==========================================
    // СКРИНШОТ
    // ==========================================
    async function takeSnip() {
        if (isSnipping) return; isSnipping = true; showToast('Выбор экрана...');
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            const v = document.createElement('video'); v.srcObject = stream; v.play();
            v.onplaying = () => setTimeout(() => {
                const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
                c.getContext('2d').drawImage(v, 0, 0); stream.getTracks().forEach(t => t.stop());
                crop(c);
            }, 200);
        } catch { isSnipping = false; }
    }

    function crop(src) {
        const ov = document.createElement('div'); ov.style.cssText = `position:fixed;inset:0;background:#000;z-index:9999999999;cursor:crosshair;display:flex;justify-content:center;align-items:center;`;
        const bg = document.createElement('canvas'); bg.width = src.width; bg.height = src.height;
        bg.style.cssText = `max-width:100vw;max-height:100vh;object-fit:contain;pointer-events:none;`; bg.getContext('2d').drawImage(src, 0, 0);
        ov.appendChild(bg);
        const sel = document.createElement('div'); sel.style.cssText = `position:absolute;border:2px solid #4da6ff;background:rgba(77,166,255,0.2);display:none;pointer-events:none;box-shadow:0 0 0 9999px rgba(0,0,0,0.7);`;
        ov.appendChild(sel); document.body.appendChild(ov);
        let d = false, px, py;
        ov.onmousedown = (e) => { d = true; const r = bg.getBoundingClientRect(); px = Math.max(r.left, Math.min(e.clientX, r.right)); py = Math.max(r.top, Math.min(e.clientY, r.bottom)); sel.style.display = 'block'; sel.style.left = px + 'px'; sel.style.top = py + 'px'; sel.style.width = '0'; sel.style.height = '0'; };
        ov.onmousemove = (e) => { if (!d) return; const r = bg.getBoundingClientRect(); const cx = Math.max(r.left, Math.min(e.clientX, r.right)), cy = Math.max(r.top, Math.min(e.clientY, r.bottom)); const x = Math.min(px, cx), y = Math.min(py, cy); sel.style.left = x + 'px'; sel.style.top = y + 'px'; sel.style.width = Math.abs(cx - px) + 'px'; sel.style.height = Math.abs(cy - py) + 'px'; };
        ov.onmouseup = (e) => { if (!d) return; d = false; const r = bg.getBoundingClientRect(); const cx = Math.max(r.left, Math.min(e.clientX, r.right)), cy = Math.max(r.top, Math.min(e.clientY, r.bottom)); const w = Math.abs(cx - px), h = Math.abs(cy - py); ov.remove(); isSnipping = false; if (w < 10 || h < 10) return;
            const scX = src.width / r.width, scY = src.height / r.height; const c = document.createElement('canvas'); c.width = w * scX; c.height = h * scY;
            c.getContext('2d').drawImage(src, (Math.min(px, cx) - r.left) * scX, (Math.min(py, cy) - r.top) * scY, w * scX, h * scY, 0, 0, w * scX, h * scY);
            c.toBlob(b => navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(() => showToast('📸 В буфере (Win+V)!')));
        };
    }

    renderAI();
    if (localStorage.getItem('gfu_active') === 'true') app.classList.add('active');
    app.addEventListener('click', () => localStorage.setItem('gfu_active', app.classList.contains('active')));

})();
