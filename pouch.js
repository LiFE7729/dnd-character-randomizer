
/* =========================================
   DICE POUCH
   Version 1.3
   3D D20 Integration
   ========================================= */

const POUCH_MAX_DICE = 12;

const POUCH_DICE_TYPES = [
    4, 6, 8, 10, 12, 20, 100
];


/* =========================================
   Dice Pouch State
   ========================================= */

const pouchState = {
    dice: [],
    rolling: false
};


/* =========================================
   Interface References
   ========================================= */

const pouchSelector = document.getElementById("pouch-selector");
const pouchTray = document.getElementById("pouch-tray");
const pouchCount = document.getElementById("pouch-count");
const pouchTotal = document.getElementById("pouch-total");
const pouchFormula = document.getElementById("pouch-formula");
const pouchStatus = document.getElementById("pouch-status");
const pouchRollButton = document.getElementById("pouch-roll");
const pouchClearButton = document.getElementById("pouch-clear");


/* =========================================
   SVG Dice Artwork
   ========================================= */

const POUCH_DICE_SHAPES = {

    4: {
        outline: "50,8 94,85 6,85",
        edges: "M50 8L50 65L6 85M50 65L94 85",
        labelY: 62
    },

    6: {
        outline: "12,25 50,7 88,25 88,73 50,93 12,73",
        edges: "M12 25L50 45L88 25M50 45V93",
        labelY: 37
    },

    8: {
        outline: "50,5 92,50 50,95 8,50",
        edges: "M50 5L29 50L50 95L71 50Z M8 50H92",
        labelY: 46
    },

    10: {
        outline: "50,5 90,34 82,72 50,95 18,72 10,34",
        edges: "M50 5L25 43L50 95L75 43Z M10 34L25 43L75 43L90 34",
        labelY: 65
    },

    12: {
        outline: "50,5 78,14 95,40 88,75 65,94 35,94 12,75 5,40 22,14",
        edges: "M50 24L77 44L67 76H33L23 44Z M50 5V24M95 40L77 44M65 94L67 76M35 94L33 76M5 40L23 44",
        labelY: 60
    },

    20: {
        outline: "50,5 90,27 90,73 50,95 10,73 10,27",
        edges: "M50 5L25 33H75Z M25 33L50 77L75 33M10 27L25 33L10 73L50 77L90 73L75 33L90 27M50 77V95",
        labelY: 56
    },

    100: {
        outline: "50,5 90,34 82,72 50,95 18,72 10,34",
        edges: "M50 5L25 43L50 95L75 43Z M10 34L25 43L75 43L90 34",
        labelY: 61
    }

};


/* Generate an SVG for the specified die */

function createPouchDieSVG(sides, value) {

    const shape = POUCH_DICE_SHAPES[sides];

    const label = String(value);

    const fontSize = label.length >= 3
        ? 17
        : label.length === 2
            ? 23
            : 30;

    return `

        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 100 100"
            aria-hidden="true"
        >

            <polygon
                points="${shape.outline}"
                fill="#91613a"
                stroke="#d9a450"
                stroke-width="2.5"
                stroke-linejoin="round"
            />

            <path
                d="${shape.edges}"
                fill="none"
                stroke="#d9a450"
                stroke-width="1.5"
                stroke-linejoin="round"
            />

            <text
                x="50"
                y="${shape.labelY}"
                text-anchor="middle"
                font-family="Georgia, serif"
                font-weight="bold"
                font-size="${fontSize}"
                fill="#eedcc0"
                stroke="#38271b"
                stroke-width="2"
                paint-order="stroke fill"
            >${label}</text>

        </svg>

    `;

}


/* =========================================
   Dice Selection
   ========================================= */

/* Build the seven dice selection buttons */

function renderPouchSelector() {

    pouchSelector.innerHTML = "";

    POUCH_DICE_TYPES.forEach(sides => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "pouch-add-die";

        button.setAttribute(
            "aria-label",
            `Add a D${sides}`
        );

        button.innerHTML = `
            ${createPouchDieSVG(sides, sides)}
            <span>+ D${sides}</span>
        `;

        button.addEventListener("click", function () {

            addPouchDie(sides);

        });

        pouchSelector.appendChild(button);

    });

}


/* Add a die to the pouch */

function addPouchDie(sides) {

    if (
        pouchState.rolling ||
        !POUCH_DICE_TYPES.includes(sides) ||
        pouchState.dice.length >= POUCH_MAX_DICE
    ) {
        return;
    }

    pouchState.dice.push({
        sides: sides,
        value: null
    });

    /* A changed selection requires a new roll */

    resetPouchResults();

    renderDicePouch();

}


/* Remove an individual die */

function removePouchDie(index) {

    if (
        pouchState.rolling ||
        index < 0 ||
        index >= pouchState.dice.length
    ) {
        return;
    }

    // Remove only the selected die.
    pouchState.dice.splice(index, 1);

    // Preserve remaining dice results and recalculate total.
    renderDicePouch();

}

/* Reset previous results without removing dice */

function resetPouchResults() {

    pouchState.dice.forEach(die => {

        die.value = null;

    });

}


/* =========================================
   Rolling and Clearing Dice
   ========================================= */

/* Roll every selected die independently */

async function rollPouchDice() {

    if (
        pouchState.rolling ||
        pouchState.dice.length === 0
    ) {
        return;
    }

    pouchState.rolling = true;


    /* Determine all final results before animation */

    const values = pouchState.dice.map(die =>

        Math.floor(Math.random() * die.sides) + 1

    );


    /* Lock controls during the roll */

    pouchTray.classList.add("pouch-rolling");

    pouchSelector.querySelectorAll("button")
        .forEach(button => {

            button.disabled = true;

        });

    pouchTray.querySelectorAll("button")
        .forEach(button => {

            button.disabled = true;

        });

    pouchRollButton.disabled = true;
    pouchClearButton.disabled = true;

    pouchTotal.textContent = "...";
    pouchStatus.textContent = "Rolling dice...";


    try {

        const buttons = Array.from(

            pouchTray.querySelectorAll(
                ".pouch-selected-die"
            )

        );


        /* Animate the supported 3D dice */

        await Promise.all(

            pouchState.dice.map((die, index) => {

                /* Three-dimensional D20 */

                if (die.sides === 20) {

                    const canvas = buttons[index]
                        .querySelector("canvas");

                    return PolyhedralDice.animateD20(
                        canvas,
                        values[index],
                        index
                    );

                }


                /* Other dice remain instantaneous
                   until their geometry is implemented. */

                return Promise.resolve();

            })

        );

    } catch (error) {

        console.warn(
            "Dice Pouch animation interrupted.",
            error
        );

    } finally {

        /* Preserve the correct results */

        pouchState.dice.forEach((die, index) => {

            die.value = values[index];

        });


        /* Unlock the Dice Pouch */

        pouchState.rolling = false;

        pouchTray.classList.remove("pouch-rolling");

        renderDicePouch();

    }

}


/* Empty the dice tray completely */

function clearPouchDice() {

    if (pouchState.rolling) {
        return;
    }

    pouchState.dice = [];

    renderDicePouch();

}


/* =========================================
   Display Helpers
   ========================================= */

/* Generate a grouped formula such as 2D6 + 1D20 */

function getPouchFormula() {

    return POUCH_DICE_TYPES

        .map(sides => {

            const count = pouchState.dice.filter(
                die => die.sides === sides
            ).length;

            return count > 0
                ? `${count}D${sides}`
                : null;

        })

        .filter(Boolean)
        .join(" + ");

}


/* Calculate the combined result */

function getPouchTotal() {

    if (
        pouchState.dice.length === 0 ||
        pouchState.dice.some(die => die.value === null)
    ) {
        return null;
    }

    return pouchState.dice.reduce(
        (total, die) => total + die.value,
        0
    );

}


/* =========================================
   Render the Dice Pouch
   ========================================= */

function renderDicePouch() {

    pouchTray.innerHTML = "";

    const count = pouchState.dice.length;


    /* Empty tray message */

    if (count === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "pouch-empty";

        emptyMessage.textContent =
            "Your dice tray is empty.";

        pouchTray.appendChild(emptyMessage);

    } else {

        /* Render each selected die */

        pouchState.dice.forEach((die, index) => {

            const button = document.createElement("button");

            button.type = "button";

            button.className = "pouch-selected-die";

            button.title = `Remove D${die.sides}`;

            button.disabled = pouchState.rolling;

            button.setAttribute(

                "aria-label",

                `Remove D${die.sides}, ${
                    die.value === null
                        ? "not rolled"
                        : `result ${die.value}`
                }`

            );


            /* Remove indicator */

            const remove = document.createElement("span");

            remove.className = "pouch-remove";

            remove.setAttribute("aria-hidden", "true");

            remove.textContent = "×";

            button.appendChild(remove);


            /* Render the 3D D20 */

            if (die.sides === 20) {

                const canvas = PolyhedralDice.createD20(
                    die.value ?? 20
                );

                button.appendChild(canvas);

            } else {

                /* Retain SVG artwork for dice that
                   do not yet have 3D geometry. */

                button.insertAdjacentHTML(

                    "beforeend",

                    createPouchDieSVG(
                        die.sides,
                        die.value ?? "?"
                    )

                );

            }


            /* Individual result */

            const result = document.createElement("span");

            result.className = "pouch-die-value";

            result.textContent = die.value ?? "—";

            button.appendChild(result);


            /* Dice type label */

            const type = document.createElement("span");

            type.className = "pouch-die-type";

            type.textContent = `D${die.sides}`;

            button.appendChild(type);


            /* Remove the selected die */

            button.addEventListener("click", function () {

                removePouchDie(index);

            });

            pouchTray.appendChild(button);

        });

    }


    /* Update dice count */

    pouchCount.textContent =
        `${count} / ${POUCH_MAX_DICE}`;


    /* Update roll formula */

    pouchFormula.textContent = getPouchFormula();


    /* Update combined total */

    const total = getPouchTotal();

    pouchTotal.textContent =
        total === null ? "—" : total;


    /* Enforce the maximum dice limit */

    pouchSelector.querySelectorAll(
        ".pouch-add-die"
    ).forEach(button => {

        button.disabled =

            pouchState.rolling ||
            count >= POUCH_MAX_DICE;

    });


    /* Update control availability */

    pouchRollButton.disabled =
        pouchState.rolling || count === 0;

    pouchClearButton.disabled =
        pouchState.rolling || count === 0;


    /* Display tray status */

    pouchStatus.textContent =

        pouchState.rolling
            ? "Rolling dice..."
            : count >= POUCH_MAX_DICE
                ? "Your dice tray is full."
                : "";

}


/* =========================================
   Event Listeners
   ========================================= */

pouchRollButton.addEventListener(
    "click",
    rollPouchDice
);

pouchClearButton.addEventListener(
    "click",
    clearPouchDice
);


/* =========================================
   Initialize Dice Pouch
   ========================================= */

renderPouchSelector();
renderDicePouch();
