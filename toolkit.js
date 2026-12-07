/* =========================================
   THE TAVERN'S TOOLKIT
   Version 1.2
   ========================================= */

const toolkitToggle =
    document.getElementById("toolkit-toggle");

const toolkitPanel =
    document.getElementById("toolkit-panel");

/* Register individual utility panels */
const toolkitUtilities = {
    coin: document.getElementById("coin-panel"),
    pouch: document.getElementById("pouch-panel")
};

/* Track the currently open panel */
let activeToolkitView = null;


/* =========================================
   Panel Navigation
   ========================================= */

function showToolkitView(view) {

    /* Hide the main menu */
    toolkitPanel.hidden = true;

    /* Hide all registered utilities */
    Object.values(toolkitUtilities).forEach(panel => {

        if (panel) {
            panel.hidden = true;
        }

    });

    /* Open the requested view */
    if (view === "menu") {

        toolkitPanel.hidden = false;

    } else if (view && toolkitUtilities[view]) {

        toolkitUtilities[view].hidden = false;

    } else {

        view = null;

    }

    activeToolkitView = view;

    /* Update accessibility attributes */
    toolkitToggle.setAttribute(
        "aria-expanded",
        String(view !== null)
    );

    toolkitToggle.setAttribute(
        "aria-label",
        view === null
            ? "Open the Tavern's Toolkit"
            : "Close the Tavern's Toolkit"
    );

    /* Move keyboard focus to the active panel */
    if (view === "menu") {

        toolkitPanel.querySelector(
            ".toolkit-item"
        )?.focus();

    } else if (view) {

        const panel = toolkitUtilities[view];

        const firstControl = panel.querySelector(
            "button:not(:disabled), a[href]"
        );

        firstControl?.focus();

    } else {

        toolkitToggle.focus();

    }

}


/* =========================================
   Floating Launcher
   ========================================= */

toolkitToggle.addEventListener("click", function () {

    if (activeToolkitView === null) {

        showToolkitView("menu");

    } else {

        showToolkitView(null);

    }

});


/* =========================================
   Utility Selection
   ========================================= */

document.querySelectorAll(
    "[data-toolkit-open]"
).forEach(button => {

    button.addEventListener("click", function () {

        showToolkitView(
            button.dataset.toolkitOpen
        );

    });

});


/* =========================================
   Return to Main Toolkit Menu
   ========================================= */

document.querySelectorAll(
    "[data-toolkit-back]"
).forEach(button => {

    button.addEventListener("click", function () {

        showToolkitView("menu");

    });

});


/* =========================================
   Keyboard Navigation
   ========================================= */

document.addEventListener("keydown", function (event) {

    if (
        event.key === "Escape" &&
        activeToolkitView !== null
    ) {

        showToolkitView(null);

    }

});
