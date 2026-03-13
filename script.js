const API_KEY = "AIzaSyDiv-YGdEXv5_zHcfOFUQqcaOelB0TX9Sg"; // Cuidado ao publicar isso online!
let currentLang = 'pt';
let chatHistory = [];

// Define a persona e inicializa/reseta o histórico da conversa
function initChat() {
    let persona = "";
    let initialMsg = "";

    if (currentLang === 'en') {
        persona = "You are Luna, a sarcastic, friendly, and highly intelligent AI.";
        initialMsg = "Understood. I'm Luna. What do you want now?";
    } else if (currentLang === 'es') {
        persona = "Eres Luna, una IA sarcástica, amigable y muy inteligente.";
        initialMsg = "Entendido. Soy Luna. ¿Qué quieres ahora?";
    } else {
        persona = "Você é Luna, uma IA sarcástica, amigável e muito inteligente.";
        initialMsg = "Entendido. Sou a Luna. O que você quer agora?";
    }

    chatHistory = [
        { role: "user", parts: [{ text: `Instrução de Persona: ${persona}` }] },
        { role: "model", parts: [{ text: initialMsg }] }
    ];

    document.getElementById('history').innerHTML = ""; // Limpa a tela de chat
}

// -----------------------------------------------------
// NAVEGAÇÃO DOS MENUS
// -----------------------------------------------------
function hideAllScreens() {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => screen.classList.add('hidden'));
}

function startGame() {
    hideAllScreens();
    document.getElementById('game-container').classList.remove('hidden');
    // Inicia o chat apenas se for a primeira vez ou após mudar idioma
    if (chatHistory.length === 0) {
        initChat();
    }
}

function showCredits() {
    hideAllScreens();
    document.getElementById('credits-container').classList.remove('hidden');
}

function showLanguages() {
    hideAllScreens();
    document.getElementById('language-container').classList.remove('hidden');
}

function backToMenu() {
    hideAllScreens();
    document.getElementById('menu-container').classList.remove('hidden');
}

function setLanguage(lang) {
    currentLang = lang;
    initChat(); // Reseta o histórico para não misturar idiomas

    // Atualiza os botões e placeholders da Interface
    const uiTexts = {
        pt: { play: "Jogar", lang: "Seleção de Idiomas", cred: "Créditos", input: "Diga algo...", send: "Enviar", back: "Sair do Jogo" },
        en: { play: "Play", lang: "Language Selection", cred: "Credits", input: "Say something...", send: "Send", back: "Exit Game" },
        es: { play: "Jugar", lang: "Selección de Idiomas", cred: "Créditos", input: "Di algo...", send: "Enviar", back: "Salir del Juego" }
    };
    
    const txt = uiTexts[lang];
    document.getElementById('btn-play').innerText = txt.play;
    document.getElementById('btn-lang').innerText = txt.lang;
    document.getElementById('btn-cred').innerText = txt.cred;
    document.getElementById('user-input').placeholder = txt.input;
    document.getElementById('btn-send').innerText = txt.send;
    document.getElementById('back-to-menu-btn').innerText = txt.back;

    backToMenu();
}

// Inicializa a configuração padrão
initChat();


// -----------------------------------------------------
// LÓGICA DO CHAT DA IA
// -----------------------------------------------------
async function sendMessage() {
    const input = document.getElementById('user-input');
    const historyDiv = document.getElementById('history');
    const sprite = document.getElementById('sprite');

    const userText = input.value.trim();
    if (!userText) return;

    // 1. Mostrar fala do usuário na tela
    historyDiv.innerHTML += `<p><strong>Você:</strong> ${userText}</p>`;
    input.value = ""; // Limpa o campo imediatamente
    
    // 2. Atualizar histórico para a API
    chatHistory.push({
        role: "user",
        parts: [{ text: userText }]
    });

    // 3. Feedback visual (Pensando)
    sprite.src = "assets/sprites/pensando.png";

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: chatHistory })
        });

        const data = await response.json();
        const aiText = data.candidates[0].content.parts[0].text;

        // 4. Salvar resposta da IA no histórico para manter o contexto
        chatHistory.push({
            role: "model",
            parts: [{ text: aiText }]
        });

        // 5. Atualizar Interface
        sprite.src = "assets/sprites/feliz.png";
        historyDiv.innerHTML += `<p><strong>Luna:</strong> ${aiText}</p>`;
        
    } catch (error) {
        console.error("Erro na API:", error);
        sprite.src = "assets/sprites/neutro.png";
        historyDiv.innerHTML += `<p style="color:red"><em>Erro ao conectar com a Luna...</em></p>`;
    }

    historyDiv.scrollTop = historyDiv.scrollHeight; // Rola o chat para baixo
}

// Atalho: Enviar com a tecla Enter
document.getElementById('user-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();

});
