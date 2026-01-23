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

const SUPABASE_URL = "https://brldskphrbfhhyjowdqh.supabase.co";
const SUPABASE_KEY = "sb_publishable_XfnVPW8xhKYs3FwyIf548Q_F5YlCFmu";

document.addEventListener("DOMContentLoaded", () => {

    // **** GLITCH TITLE EFFECT ****

    function triggerGlitch() {
        const title = document.getElementById('glitch-title');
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
        document.querySelector('input[name="email"]').placeholder = t.placeholder;
        document.querySelector('button[type="submit"]').innerHTML = '&#x21E2; ' + t.enter;
    }

    setLocalizedText();

    // **** FORM SUBMISSION LOGIC ****

    const { createClient } = supabase;
    const supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);

    const form = document.getElementById("identityForm");
    const terminalCmd = document.getElementById("identityFormCmd");
    const pageLoadedAt = Date.now();

    function displayForm(message) {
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
        oscillator.frequency.value = 40; // Hz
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
        setTimeout(() => {
            el.classList.remove("shake");
        }, 800);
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

        setTimeout(async () => {
            const { data, error } = await supabaseClient.from("identities").insert([{ email }]);
            stopLoadingDots();
            if (error && error.code !== '23505') {
                console.error("ERROR:", error.message);
                displayResponse(t.error);
            } else {
                localStorage.setItem("emailSubmitted", "true");
                displayResponse(t.initDone);
            }
        }, 2500);
    });
});
