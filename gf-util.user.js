    async function sendAI() {
        const text = aiIn.value.trim(); if (!text) return;
        addMsg(text, 'user'); aiIn.value = '';
        const load = addMsg('Думает...', 'bot'); load.style.color = '#888';

        // Собираем историю сообщений в формат OpenAI
        const messages = [
            { role: "system", content: "Ты полезный ИИ-помощник на сайте gofrag.ru. Пользователя зовут _PERFECT_. Отвечай кратко и по делу." },
            ...chatHistory.slice(-4), // Берем 4 последних для контекста
            { role: "user", content: text }
        ];

        try {
            // Используем KeylessAI (объединяет несколько бесплатных провайдеров)
            const response = await fetch("https://keylessai.thryx.workers.dev/v1/chat/completions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    model: "gpt-4o", // KeylessAI сам перенаправит на доступную бесплатную модель
                    messages: messages
                })
            });

            if (!response.ok) throw new Error("HTTP error " + response.status);
            
            const data = await response.json();
            const reply = data.choices[0].message.content;
            
            load.innerText = reply;
            load.style.color = '#ddd';
            
            chatHistory.push({role: 'user', content: text}, {role: 'bot', content: reply});
            if (chatHistory.length > 8) chatHistory = chatHistory.slice(-8);
            localStorage.setItem('gfu_ai_history', JSON.stringify(chatHistory));

        } catch (e) {
            console.warn("KeylessAI failed, trying direct ApiAirforce...", e);
            
            // Резервный метод: напрямую через ApiAirforce (тоже бесплатный)
            try {
                const fallbackRes = await fetch("https://api.airforce/v1/chat/completions", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        model: "gpt-4o-mini",
                        messages: messages
                    })
                });
                
                if (!fallbackRes.ok) throw new Error("Fallback HTTP error");
                const fallbackData = await fallbackRes.json();
                const fallbackReply = fallbackData.choices[0].message.content;
                
                load.innerText = fallbackReply;
                load.style.color = '#ddd';
            } catch (err) {
                load.innerText = 'Все бесплатные шлюзы ИИ временно недоступны. Попробуйте позже.';
                load.style.color = '#e81123';
            }
        }
    }
