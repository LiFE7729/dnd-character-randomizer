
/* =========================================
   DICE POUCH
   Version 1.3
   3D D20 and Selective Rolling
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
const pouchTotalLabel = document.getElementById("pouch-total-label");
const pouchFormula = document.getElementById("pouch-formula");
const pouchStatus = document.getElementById("pouch-status");

const pouchRollButton = document.getElementById("pouch-roll");
const pouchClearButton = document.getElementById("pouch-clear");
const pouchRerollButton = document.getElementById("pouch-reroll");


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


/* Add a die without clearing previous results */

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

    renderDicePouch();

}


/* Remove only the selected die */

function removePouchDie(index) {

    if (
        pouchState.rolling ||
        index < 0 ||
        index >= pouchState.dice.length
    ) {
        return;
    }

    pouchState.dice.splice(index, 1);

    renderDicePouch();

}


/* =========================================
   Dice State Helpers
   ========================================= */

/* Count dice awaiting their first roll */

function getPouchUnrolledCount() {

    return pouchState.dice.filter(
        die => die.value === null
    ).length;

}


/* Count dice with existing results */

function getPouchRolledCount() {

    return pouchState.dice.filter(
        die => die.value !== null
    ).length;

}


/* =========================================
   Selective Rolling
   ========================================= */

/* Roll only unrolled dice unless rerollAll
   is explicitly enabled. */

async function rollPouchDice(rerollAll = false) {

    if (
        pouchState.rolling ||
        pouchState.dice.length === 0
    ) {
        return;
    }


    /* Identify which dice should be rolled */

    const targets = pouchState.dice

        .map((die, index) => ({
            die: die,
            index: index
        }))

        .filter(item =>
            rerollAll || item.die.value === null
        )

        .map(item => ({

            index: item.index,
            sides: item.die.sides,

            value:
                Math.floor(
                    Math.random() * item.die.sides
                ) + 1

        }));


    /* Nothing new to roll */

    if (targets.length === 0) {
        return;
    }


    pouchState.rolling = true;


    /* Lock controls during animation */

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
    pouchRerollButton.disabled = true;


    /* Preserve the existing subtotal during
       selective rolls. */

    if (rerollAll) {

        pouchTotal.textContent = "...";

    }

    pouchStatus.textContent = rerollAll
        ? "Rerolling all dice..."
        : "Rolling new dice...";


    try {

        const buttons = Array.from(

            pouchTray.querySelectorAll(
                ".pouch-selected-die"
            )

        );


        /* Animate only the selected roll targets */

        const animations = targets.map(
            async (target, animationIndex) => {

                const button = buttons[target.index];

                /* Hide the previous result for
                   dice currently being rolled. */

                const result = button.querySelector(
                    ".pouch-die-value"
                );

                if (result) {
                    result.textContent = "...";
                }


                /* Three-dimensional D20 */

                if (target.sides === 20) {

                    const canvas = button.querySelector(
                        "canvas"
                    );

                    await PolyhedralDice.animateD20(
                        canvas,
                        target.value,
                        animationIndex
                    );

                }


                /* Other dice remain instantaneous
                   until their geometry is implemented. */

            }
        );


        /* Wait for all animations, even if
           an individual animation fails. */

        const animationResults =
            await Promise.allSettled(animations);

        animationResults.forEach(result => {

            if (result.status === "rejected") {

                console.warn(
                    "Dice Pouch animation interrupted.",
                    result.reason
                );

            }

        });

    } finally {

        /* Update only the dice that were rolled.
           All other results remain untouched. */

        targets.forEach(target => {

            pouchState.dice[target.index].value =
                target.value;

        });


        /* Unlock the Dice Pouch */

        pouchState.rolling = false;

        pouchTray.classList.remove("pouch-rolling");

        renderDicePouch();

    }

}


/* Roll every die in the tray */

function rerollAllPouchDice() {

    return rollPouchDice(true);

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


/* Calculate the total of all rolled dice.
   Unrolled dice do not contribute. */

function getPouchTotal() {

    if (getPouchRolledCount() === 0) {
        return null;
    }

    return pouchState.dice.reduce(

        (total, die) =>
            total + (die.value ?? 0),

        0

    );

}


/* =========================================
   Render the Dice Pouch
   ========================================= */

function renderDicePouch() {

    pouchTray.innerHTML = "";

    const count = pouchState.dice.length;

    const unrolledCount = getPouchUnrolledCount();

    const rolledCount = getPouchRolledCount();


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


            /* Identify unrolled dice */

            if (die.value === null) {

                button.classList.add("pouch-unrolled");

            }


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


    /* Distinguish partial and completed totals */

    pouchTotalLabel.textContent =

        unrolledCount > 0 && rolledCount > 0
            ? "Current Total"
            : "Roll Total";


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
        pouchState.rolling || unrolledCount === 0;

    pouchClearButton.disabled =
        pouchState.rolling || count === 0;

    pouchRerollButton.disabled =
        pouchState.rolling || rolledCount === 0;


    /* Display tray status */

    const messages = [];

    if (pouchState.rolling) {

        messages.push("Rolling dice...");

    } else {

        if (count >= POUCH_MAX_DICE) {

            messages.push("Your dice tray is full.");

        }

        if (unrolledCount > 0) {

            messages.push(

                unrolledCount === 1
                    ? "1 die awaiting roll."
                    : `${unrolledCount} dice awaiting roll.`

            );

        }

    }

    pouchStatus.textContent = messages.join(" ");

}


/* =========================================
   Event Listeners
   ========================================= */

/* Roll only newly added dice */

pouchRollButton.addEventListener("click", function () {

    rollPouchDice(false);

});


/* Reroll every selected die */

pouchRerollButton.addEventListener("click", function () {

    rerollAllPouchDice();

});


/* Clear the dice tray */

pouchClearButton.addEventListener(
    "click",
    clearPouchDice
);


/* =========================================
   Initialize Dice Pouch
   ========================================= */

renderPouchSelector();
renderDicePouch();
