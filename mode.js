
/* =========================================
   THE ADVENTURER'S TAVERN
   Version 2.0
   Campaign Mode Controller
   ========================================= */

const TavernMode = (() => {

    const STORAGE_KEY = "tavern-campaign-mode";

    const MODES = {
        DND: "dnd",
        SKYRIM: "skyrim"
    };

    let currentMode = MODES.DND;

    const toggle = document.getElementById("mode-toggle");
    const icon = document.getElementById("mode-toggle-icon");

    const heading = document.querySelector(".header-text h1");
    const subtitle = document.querySelector(".header-text p");


    /* =====================================
       Saved Mode Preference
       ===================================== */

    function loadMode() {

        try {

            const savedMode =
                localStorage.getItem(STORAGE_KEY);

            return savedMode === MODES.SKYRIM
                ? MODES.SKYRIM
                : MODES.DND;

        } catch (error) {

            return MODES.DND;

        }

    }


    function saveMode(mode) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                mode
            );

        } catch (error) {

            // Mode switching remains available
            // when browser storage is unavailable.

        }

    }


    /* =====================================
       Update Mode Appearance
       ===================================== */

    function updateInterface() {

        const isSkyrim =
            currentMode === MODES.SKYRIM;

        document.documentElement.dataset.mode =
            currentMode;


        /* Switch header and browser branding with the campaign. */
        const emblemPath = isSkyrim
            ? "assets/branding/skyrim-emblem.svg"
            : "assets/branding/tavern-emblem.svg";

        document.getElementById("campaign-emblem").src = emblemPath;
        document.getElementById("campaign-favicon").href = emblemPath;

        // Keep the legacy ICO fallback exclusive to D&D.
        const fallback = document.getElementById("fallback-favicon");
        fallback.href = isSkyrim ? emblemPath : "favicon.ico";
        fallback.type = isSkyrim ? "image/svg+xml" : "image/x-icon";

        /* Switch coin artwork and labels without changing its saved state. */
        const coinPrefix = isSkyrim ? "septim" : "coin";
        const headsPath = `assets/coin/${coinPrefix}-heads.webp`;
        const tailsPath = `assets/coin/${coinPrefix}-tails.webp`;
        const coinItem = document.querySelector('[data-toolkit-open="coin"]');
        coinItem.querySelector("img").src = headsPath;
        coinItem.querySelector(".toolkit-item-title").textContent = isSkyrim
            ? "Septim of Nocturnal" : "Coin of Fate";
        document.querySelector(".coin-heads img").src = headsPath;
        document.querySelector(".coin-tails img").src = tailsPath;
        document.getElementById("coin-heading").textContent = isSkyrim
            ? "The Septim of Nocturnal" : "The Coin of Fate";
        document.getElementById("flip-coin").textContent = isSkyrim
            ? "Flip the Septim" : "Flip Coin";

        /* Campaign heading and subtitle. */

        document.title = isSkyrim
            ? "Skyrim Character Randomizer"
            : "D&D Character Randomizer";

        heading.textContent = isSkyrim
            ? "Skyrim Character Randomizer"
            : "D&D Character Randomizer";

        subtitle.textContent = isSkyrim
            ? "The Elder Scrolls — Skyrim"
            : "Dungeons & Dragons — 5th Edition";


        /* Display the destination mode. */

        const destination = isSkyrim
            ? "Dungeons & Dragons"
            : "Skyrim";

        toggle.title = `Switch to ${destination}`;

        toggle.setAttribute(
            "aria-label",
            `Switch to ${destination}`
        );


/* Display the destination campaign's logo. */

const switchLogo = document.createElement("img");

switchLogo.src = isSkyrim
    ? "assets/branding/dnd-switch.svg"
    : "assets/branding/skyrim-switch.svg";

switchLogo.alt = "";
switchLogo.setAttribute("aria-hidden", "true");

icon.replaceChildren(switchLogo);

    }


    /* =====================================
       Mode Switching
       ===================================== */

    function setMode(mode) {

        if (!Object.values(MODES).includes(mode)) {
            return false;
        }

        const previousMode = currentMode;

        currentMode = mode;

        updateInterface();
        saveMode(currentMode);


        /* Notify future campaign-specific systems
           when the active mode changes. */

        if (previousMode !== currentMode) {

            document.dispatchEvent(
                new CustomEvent("tavern:modechange", {

                    detail: {
                        previousMode: previousMode,
                        mode: currentMode
                    }

                })
            );

        }

        return true;

    }


    function toggleMode() {

        return setMode(

            currentMode === MODES.DND
                ? MODES.SKYRIM
                : MODES.DND

        );

    }


    /* =====================================
       Public Mode Helpers
       ===================================== */

    function getMode() {

        return currentMode;

    }


    function isSkyrim() {

        return currentMode === MODES.SKYRIM;

    }


    function isDND() {

        return currentMode === MODES.DND;

    }


    /* =====================================
       Initialization
       ===================================== */

    currentMode = loadMode();

    updateInterface();

    toggle.addEventListener(
        "click",
        toggleMode
    );


    /* Public API for other website systems. */

    return Object.freeze({

        MODES,
        getMode,
        setMode,
        toggleMode,
        isSkyrim,
        isDND

    });

})();
