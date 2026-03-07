const i18n = {
    fr: {
        initDone: "INIT ÉXÉCUTÉ\nEN ATTENTE DES INSTRUCTIONS",
        alreadyDone: "INIT DÉJÀ ÉXÉCUTÉ\nEN ATTENTE DES INSTRUCTIONS",
        error: "ERREUR",
        placeholder: "[identité_email]",
        enter: "RUN"
    },
    en: {
        initDone: "INIT DONE\nSTANDBY FOR FURTHER INSTRUCTIONS",
        alreadyDone: "INIT ALREADY DONE\nSTANDBY FOR FURTHER INSTRUCTIONS",
        error: "ERROR",
        placeholder: "[email_identity]",
        enter: "RUN"
    }
};

const lang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
const locale = lang.startsWith('fr') ? 'fr' : 'en';
const t = i18n[locale];

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzdJMUC6yYWhIv4YpA3i7e59Teyo68gM6bxuDWmtymcsYqpklu3PvYJyiXx8nSXkKszHA/exec";
const SECRET_TOKEN = "sWWLpxh1fyBdnN28I1KoHvTXSf961j2crcMojmlqubD3z828XKJkWKP0pqbXVgVj";

document.addEventListener("DOMContentLoaded", () => {

    // **** GLITCH TITLE EFFECT ****
    function triggerGlitch() {
        const title = document.getElementById('glitch-title');
        if(!title) return;
        title.classList.add('glitch');
        setTimeout(() => {
            const randomDelay = Math.floor(Math.random() * (20000 - 10000 + 1)) + 10000;
            title.classList.remove('glitch');
            setTimeout(triggerGlitch, randomDelay);
        }, 450);
    }
    triggerGlitch();

    // **** LOCALIZED FORM TEXT & SUBMISSION HANDLING ****
    function setLocalizedText() {
        const input = document.querySelector('input[name="email"]');
        const button = document.querySelector('button[type="submit"]');
        if(input) input.placeholder = t.placeholder;
        if(button) button.innerHTML = '&#x21E2; ' + t.enter;
    }
    setLocalizedText();

    // **** FORM SUBMISSION LOGIC ****
    const form = document.getElementById("identityForm");
    const terminalCmd = document.getElementById("identityFormCmd");
    const pageLoadedAt = Date.now();

    function displayForm() {
        form.classList.remove("hidden");
    }

    function displayResponse(message) {
        form.classList.add("hide-inputs");
        terminalCmd.classList.add("response");
        terminalCmd.textContent = message;
    }

    function playBeepError() {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = "square";
        oscillator.frequency.value = 40;
        gain.gain.value = 0.1;
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.1);
    }

    function shake(el) {
        el.classList.remove("shake");
        void el.offsetWidth;
        el.classList.add("shake");
        setTimeout(() => el.classList.remove("shake"), 800);
    }

    let originalCmdText = terminalCmd.textContent;

    function startLoadingDots() {
        originalCmdText = terminalCmd.textContent;
        terminalCmd.textContent = "";
        terminalCmd.classList.add("dots");
    }

    function stopLoadingDots() {
        terminalCmd.classList.remove("dots");
        terminalCmd.textContent = originalCmdText;
    }

    const alreadySubmitted = localStorage.getItem("emailSubmitted");
    if (alreadySubmitted) displayResponse(t.alreadyDone);

    displayForm();

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Honeypot & Safety Delay
        if(e.target.name.value) return;
        if(Date.now() - pageLoadedAt < 2500) return;

        const email = e.target.email.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            shake(e.target.email);
            playBeepError();
            return;
        }

        displayResponse("");
        startLoadingDots();

        // On conserve ton délai de 2.5s pour l'effet terminal
        setTimeout(async () => {

            // Préparation des données pour Apps Script
            const formData = new FormData();
            formData.append('email', email);
            formData.append('token', SECRET_TOKEN);

            try {
                const response = await fetch(SCRIPT_URL, {
                    method: 'POST',
                    body: formData
                });

                const result = await response.json();

                stopLoadingDots();

                if (result.result === 'success') {
                    localStorage.setItem("emailSubmitted", "true");
                    displayResponse(t.initDone);
                } else {
                    console.error("ERROR:", result.error);
                    displayResponse(t.error);
                }
            } catch (err) {
                stopLoadingDots();
                console.error("CONNECTION ERROR:", err);
                displayResponse(t.error);
            }
        }, 2500);
    });
});
