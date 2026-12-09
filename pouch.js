
/* =========================================
   DICE POUCH
   Version 1.3
   Complete Eight-Dice Collection
   ========================================= */

const POUCH_MAX_DICE = 12;

const POUCH_DICE_TYPES = [
    4, 6, 8, 10, 12, 20, "percentile", 100
];


/* =========================================
   Dice Type and Value Formatting
   ========================================= */

function getPouchDieLabel(sides) {

    return sides === "percentile"
        ? "D%"
        : `D${sides}`;

}


function formatPouchDieValue(sides, value) {

    if (value === null) {
        return "—";
    }

    return sides === "percentile"
        ? String(value).padStart(2, "0")
        : String(value);

}


function generatePouchDieValue(sides) {

    if (sides === "percentile") {

        return Math.floor(
            Math.random() * 10
        ) * 10;

    }

    return Math.floor(
        Math.random() * sides
    ) + 1;

}


/* =========================================
   Dice Pouch State
   ========================================= */

/* Prevent unfinished rolls from affecting another campaign. */

let pouchRollVersion = 0;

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
   Individually Shaded Brass Faces
   ========================================= */

const POUCH_BRASS = {

    highlight: "#c5aa7b",
    primary: "#b88642",
    secondary: "#91613a",
    shaded: "#795124",
    shadow: "#634019",
    deep: "#50321e",
    edge: "#d9a450",
    text: "#eedcc0",
    textOutline: "#38271b"

};


/* =========================================
   Individual Dice Face Geometry
   ========================================= */

const POUCH_DICE_SHAPES = {

    /* D4 — Tetrahedron */

    4: {

        labelX: 43,
        labelY: 62,

        faces: [

            ["M50 7L95 85H5Z", "primary"],

            ["M50 7L70 70L95 85Z", "shaded"],

            ["M5 85L70 70L95 85Z", "shadow"],

            ["M50 7L70 70L5 85Z", "highlight"]

        ]

    },


    /* D6 — Cube */

    6: {

        labelX: 50,
        labelY: 37,

        faces: [

            ["M50 7L91 29L50 50L9 29Z", "highlight"],

            ["M9 29L50 50V95L9 73Z", "secondary"],

            ["M50 50L91 29V73L50 95Z", "shaded"]

        ]

    },


    /* D8 — Octahedron */

    8: {

        labelX: 50,
        labelY: 64,

        faces: [

            ["M50 5L91 32L94 77L50 98L6 77L9 32Z",
                "shaded"],

            ["M50 5L9 32L6 77Z", "secondary"],

            ["M50 5L91 32L94 77Z", "shaded"],

            ["M50 5L6 77H94Z", "primary"],

            ["M6 77H94L50 98Z", "shadow"]

        ]

    },


    /* D10 — Pentagonal Trapezohedron */

    10: {

        labelX: 50,
        labelY: 59,

        faces: [

            ["M50 5L96 40V63L50 96L4 63V40Z",
                "shaded"],

            ["M50 5L4 40V63H21Z", "secondary"],

            ["M50 5L96 40V63H79Z", "shaded"],

            ["M50 5L79 63L50 78L21 63Z", "primary"],

            ["M4 63L21 63L50 78L50 96Z", "shadow"],

            ["M96 63H79L50 78V96Z", "deep"]

        ]

    },


    /* D12 — Dodecahedron */

    12: {

        labelX: 50,
        labelY: 60,

        faces: [

            ["M50 4L78 14L95 40L88 75L65 94H35L12 75L5 40L22 14Z",
                "shaded"],

            ["M50 4L78 14L95 40L77 44L50 24Z",
                "secondary"],

            ["M50 4L22 14L5 40L23 44L50 24Z",
                "highlight"],

            ["M50 24L77 44L67 76H33L23 44Z",
                "primary"],

            ["M33 76H67L65 94H35Z",
                "shadow"],

            ["M77 44L95 40L88 75L65 94L67 76Z",
                "shaded"],

            ["M23 44L5 40L12 75L35 94L33 76Z",
                "secondary"]

        ]

    },


    /* D20 — Icosahedron */

    20: {

        labelX: 50,
        labelY: 56,

        faces: [

            ["M50 5L90 27V73L50 95L10 73V27Z",
                "shaded"],

            ["M50 5L25 33H75Z",
                "highlight"],

            ["M25 33H75L50 77Z",
                "primary"],

            ["M10 27L50 5L25 33Z",
                "secondary"],

            ["M90 27L50 5L75 33Z",
                "secondary"],

            ["M10 27L25 33L10 73Z",
                "shaded"],

            ["M90 27L75 33L90 73Z",
                "shadow"],

            ["M10 73L25 33L50 77Z",
                "secondary"],

            ["M90 73L75 33L50 77Z",
                "shaded"],

            ["M10 73L50 77L50 95Z",
                "shadow"],

            ["M90 73L50 77L50 95Z",
                "deep"]

        ]

    }

};


/* D% — Percentile tens die
   Reuse the approved brass D10 artwork. */

POUCH_DICE_SHAPES.percentile =
    POUCH_DICE_SHAPES[10];


/* D100 — Spherical brass selection icon */

POUCH_DICE_SHAPES[100] = {

    labelX: 50,
    labelY: 59,

    faces: [

        [
            "M50 5 A45 45 0 1 1 50 95 A45 45 0 1 1 50 5Z",
            "shaded"
        ],

        [
            "M50 5 A45 45 0 0 0 50 95 Q-5 50 50 5Z",
            "secondary"
        ],

        [
            "M50 5 Q105 50 50 95 Q-5 50 50 5Z",
            "primary"
        ],

        [
            "M50 5 Q20 15 13 36 Q30 23 50 5Z",
            "highlight"
        ]

    ]

};


/* =========================================
   Generate Shaded Brass SVG
   ========================================= */

function createPouchDieSVG(sides, value) {

    const shape = POUCH_DICE_SHAPES[sides];

    const label = String(value);


    /* Adjust font size for longer numbers */

    const fontSize = label.length >= 3
        ? 21
        : label.length === 2
            ? 25
            : 30;


    /* Render each individually shaded face */

    const faces = shape.faces.map(
        ([path, color]) => `

            <path
                d="${path}"
                fill="${POUCH_BRASS[color]}"
                stroke="${POUCH_BRASS.edge}"
                stroke-width="1.5"
                stroke-linejoin="round"
            />

        `
    ).join("");


    /* Construct the complete dice icon */

    return `

        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 100 100"
            aria-hidden="true"
        >

            ${faces}

            <text
                x="${shape.labelX}"
                y="${shape.labelY}"
                text-anchor="middle"
                font-family="Georgia, serif"
                font-weight="bold"
                font-size="${fontSize}"
                fill="${POUCH_BRASS.text}"
                stroke="${POUCH_BRASS.textOutline}"
                stroke-width="1.5"
                paint-order="stroke fill"
            >${label}</text>

        </svg>

    `;

}


/* =========================================
   Numbered 3D D6 Construction
   ========================================= */

function createPouchD6(value = 6) {

    /* Reserve the same visual space as
       the other three-dimensional dice. */

    const stage = document.createElement("span");

    stage.className = "pouch-cube-stage";

    stage.setAttribute("aria-hidden", "true");


    /* Create an independent cube container. */

    const container = document.createElement("span");

    container.className = "pouch-cube-container";


    /* Reuse the existing numbered D6 engine. */

    create3DDie(container, value);

    stage.appendChild(container);

    return stage;

}


/* =========================================
   Spherical D100 Engine
   ========================================= */

/* Update the displayed sphere numeral. */

function setPouchD100Number(number, value) {

    number.textContent = value;

    number.classList.toggle(
        "pouch-three-digit",
        String(value).length >= 3
    );

}


/* Construct the ivory spherical die. */

function createPouchD100(value = 100) {

    const stage = document.createElement("span");

    stage.className = "pouch-sphere-stage";

    stage.setAttribute("aria-hidden", "true");


    /* Decorative ground shadow. */

    const shadow = document.createElement("span");

    shadow.className = "pouch-sphere-shadow";

    stage.appendChild(shadow);


    /* Ivory sphere. */

    const sphere = document.createElement("span");

    sphere.className = "pouch-sphere";


    /* Displayed numeral. */

    const number = document.createElement("span");

    number.className = "pouch-sphere-number";

    setPouchD100Number(number, value);

    sphere.appendChild(number);

    stage.appendChild(sphere);

    return stage;

}


/* Animate the spherical D100. */

async function animatePouchD100(
    stage,
    value,
    index = 0
) {

    const sphere = stage.querySelector(
        ".pouch-sphere"
    );

    const number = stage.querySelector(
        ".pouch-sphere-number"
    );

    const shadow = stage.querySelector(
        ".pouch-sphere-shadow"
    );


    /* Respect reduced-motion preferences. */

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
        reducedMotion ||
        typeof sphere.animate !== "function"
    ) {

        setPouchD100Number(number, value);

        return;

    }


    /* Randomize the rotation direction. */

    const direction =
        Math.random() < 0.5 ? -1 : 1;

    const duration =
        1000 + Math.random() * 180 + index * 25;

    const animations = [];

    let numberTimer;


    try {

        /* Simulate changing visible numbers.
           These do not determine the result. */

        numberTimer = setInterval(() => {

            const temporaryValue =
                Math.floor(Math.random() * 100) + 1;

            setPouchD100Number(
                number,
                temporaryValue
            );

        }, 75);


        /* Vertical bounce and settling. */

        animations.push(

            sphere.animate([

                {
                    transform: "translateY(0px)",
                    offset: 0,
                    easing: "ease-out"
                },

                {
                    transform: "translateY(-22px)",
                    offset: 0.30,
                    easing: "ease-in"
                },

                {
                    transform: "translateY(0px)",
                    offset: 0.65,
                    easing: "ease-out"
                },

                {
                    transform: "translateY(-6px)",
                    offset: 0.78,
                    easing: "ease-in"
                },

                {
                    transform: "translateY(0px)",
                    offset: 0.90
                },

                {
                    transform: "translateY(-2px)",
                    offset: 0.95
                },

                {
                    transform: "translateY(0px)",
                    offset: 1
                }

            ], {

                duration: duration,
                easing: "linear",
                fill: "forwards"

            })

        );


        /* Simulated spherical rotation. */

        animations.push(

            number.animate([

                {
                    transform:
                        "rotate(0deg) scaleX(1)"
                },

                {
                    transform:
                        `rotate(${direction * 180}deg)
                         scaleX(0.45)`
                },

                {
                    transform:
                        `rotate(${direction * 360}deg)
                         scaleX(1)`
                },

                {
                    transform:
                        `rotate(${direction * 540}deg)
                         scaleX(0.45)`
                },

                {
                    transform:
                        `rotate(${direction * 720}deg)
                         scaleX(1)`
                }

            ], {

                duration: duration,
                easing: "ease-out",
                fill: "forwards"

            })

        );


        /* Dynamic ground shadow. */

        animations.push(

            shadow.animate([

                {
                    transform: "scale(1)",
                    opacity: 1,
                    offset: 0
                },

                {
                    transform: "scale(0.55)",
                    opacity: 0.3,
                    offset: 0.30
                },

                {
                    transform: "scale(1)",
                    opacity: 1,
                    offset: 0.65
                },

                {
                    transform: "scale(0.85)",
                    opacity: 0.7,
                    offset: 0.78
                },

                {
                    transform: "scale(1)",
                    opacity: 1,
                    offset: 1
                }

            ], {

                duration: duration,
                easing: "linear",
                fill: "forwards"

            })

        );


        /* Wait for all animation layers. */

        await Promise.allSettled(

            animations.map(
                animation => animation.finished
            )

        );

    } finally {

        /* Stop temporary numeral changes. */

        clearInterval(numberTimer);


        /* Display the actual predetermined result. */

        setPouchD100Number(number, value);


        /* Remove completed animation effects. */

        animations.forEach(
            animation => animation.cancel()
        );

    }

}


/* =========================================
   Dice Selection
   ========================================= */

/* Build all eight dice selection buttons. */

function renderPouchSelector() {

    pouchSelector.innerHTML = "";

    POUCH_DICE_TYPES.forEach(sides => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "pouch-add-die";

        const label = getPouchDieLabel(sides);

        const iconValue =
            sides === "percentile"
                ? "00"
                : sides;

        button.setAttribute(
            "aria-label",
            `Add a ${label}`
        );

        button.innerHTML = `
            ${createPouchDieSVG(sides, iconValue)}
            <span>+ ${label}</span>
        `;

        button.addEventListener("click", function () {

            addPouchDie(sides);

        });

        pouchSelector.appendChild(button);

    });

}


/* Add a die without clearing previous results. */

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


/* Remove only the selected die. */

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

function getPouchUnrolledCount() {

    return pouchState.dice.filter(
        die => die.value === null
    ).length;

}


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


    /* Identify which dice should be rolled. */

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

            value: generatePouchDieValue(
                item.die.sides
            )

        }));


    /* Nothing new to roll. */

    if (targets.length === 0) {
        return;
    }

const version = ++pouchRollVersion;

pouchState.rolling = true;

    /* Lock controls during animation. */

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


    /* Preserve existing subtotal during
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


        /* Animate only the selected roll targets. */

        const animations = targets.map(
            async (target, animationIndex) => {

                const button = buttons[target.index];

                const result = button.querySelector(
                    ".pouch-die-value"
                );

                if (result) {
                    result.textContent = "...";
                }


                /* Animate the numbered D6 using
                   our existing cube engine. */

                if (target.sides === 6) {

                    const container = button.querySelector(
                        ".pouch-cube-container"
                    );

                    await animate3DDie(
                        container,
                        target.value,
                        animationIndex % 3
                    );

                }


                /* Animate supported polyhedral dice,
                   including the D% tens die. */

                else if (
                    PolyhedralDice.supports(target.sides)
                ) {

                    const canvas = button.querySelector(
                        "canvas"
                    );

                    await PolyhedralDice.animateDie(
                        canvas,
                        target.value,
                        animationIndex
                    );

                }


                /* Animate the spherical D100. */

                else if (target.sides === 100) {

                    const stage = button.querySelector(
                        ".pouch-sphere-stage"
                    );

                    await animatePouchD100(
                        stage,
                        target.value,
                        animationIndex
                    );

                }

            }
        );


        /* Wait for every animation to settle. */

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

    /* Ignore completion from a previous campaign. */

    if (version !== pouchRollVersion) {
        return;
    }

    /* Update only the dice that were rolled. */
        targets.forEach(target => {

            pouchState.dice[target.index].value =
                target.value;

        });


        /* Unlock the Dice Pouch. */

        pouchState.rolling = false;

        pouchTray.classList.remove("pouch-rolling");

        renderDicePouch();

    }

}


/* =========================================
   Restore Campaign Dice Pouch
   ========================================= */

/* Restore a campaign tray and invalidate any
   unfinished roll from the previous campaign. */

function restorePouchState(dice = []) {

    pouchRollVersion++;

    /* Create independent copies of selected dice. */

    pouchState.dice = dice.map(die => ({
        ...die
    }));

    pouchState.rolling = false;


    /* Remove any previous rolling indicators. */

    pouchTray.classList.remove("pouch-rolling");


    /* Rebuild the restored campaign's dice tray. */

    renderDicePouch();

}


/* Roll every die in the tray. */

function rerollAllPouchDice() {

    return rollPouchDice(true);

}


/* Empty the dice tray completely. */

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

/* Generate a grouped dice formula. */

function getPouchFormula() {

    return POUCH_DICE_TYPES

        .map(sides => {

            const count = pouchState.dice.filter(
                die => die.sides === sides
            ).length;

            return count > 0
                ? `${count}${getPouchDieLabel(sides)}`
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


    /* Empty tray message. */

    if (count === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "pouch-empty";

        emptyMessage.textContent =
            "Your dice tray is empty.";

        pouchTray.appendChild(emptyMessage);

    } else {

        /* Render each selected die. */

        pouchState.dice.forEach((die, index) => {

            const button = document.createElement("button");

            const label = getPouchDieLabel(die.sides);

            button.type = "button";

            button.className = "pouch-selected-die";

            button.title = `Remove ${label}`;

            button.disabled = pouchState.rolling;


            /* Identify unrolled dice. */

            if (die.value === null) {

                button.classList.add("pouch-unrolled");

            }


            /* Accessible dice description. */

            button.setAttribute(

                "aria-label",

                `Remove ${label}, ${
                    die.value === null
                        ? "not rolled"
                        : `result ${
                            formatPouchDieValue(
                                die.sides,
                                die.value
                            )
                        }`
                }`

            );


            /* Remove indicator. */

            const remove = document.createElement("span");

            remove.className = "pouch-remove";

            remove.setAttribute("aria-hidden", "true");

            remove.textContent = "×";

            button.appendChild(remove);


            /* Render the numbered three-dimensional D6. */

            if (die.sides === 6) {

                const cube = createPouchD6(
                    die.value ?? 6
                );

                button.appendChild(cube);

            }


            /* Render supported polyhedral dice,
               including the percentile tens die. */

            else if (
                PolyhedralDice.supports(die.sides)
            ) {

                const defaultValue =
                    die.sides === "percentile"
                        ? 0
                        : die.sides;

                const canvas = PolyhedralDice.createDie(

                    die.sides,

                    die.value ?? defaultValue

                );

                button.appendChild(canvas);

            }


            /* Render the spherical ivory D100. */

            else if (die.sides === 100) {

                const sphere = createPouchD100(
                    die.value ?? 100
                );

                button.appendChild(sphere);

            }


            /* Individual result. */

            const result = document.createElement("span");

            result.className = "pouch-die-value";

            result.textContent = formatPouchDieValue(
                die.sides,
                die.value
            );

            button.appendChild(result);


            /* Dice type label. */

            const type = document.createElement("span");

            type.className = "pouch-die-type";

            type.textContent = label;

            button.appendChild(type);


            /* Remove the selected die. */

            button.addEventListener("click", function () {

                removePouchDie(index);

            });

            pouchTray.appendChild(button);

        });

    }


    /* Update dice count. */

    pouchCount.textContent =
        `${count} / ${POUCH_MAX_DICE}`;


    /* Update roll formula. */

    pouchFormula.textContent = getPouchFormula();


    /* Update combined total. */

    const total = getPouchTotal();

    pouchTotal.textContent =
        total === null ? "—" : total;


    /* Distinguish partial and completed totals. */

    pouchTotalLabel.textContent =

        unrolledCount > 0 && rolledCount > 0
            ? "Current Total"
            : "Roll Total";


    /* Enforce the maximum dice limit. */

    pouchSelector.querySelectorAll(
        ".pouch-add-die"
    ).forEach(button => {

        button.disabled =

            pouchState.rolling ||
            count >= POUCH_MAX_DICE;

    });


    /* Update control availability. */

    pouchRollButton.disabled =
        pouchState.rolling || unrolledCount === 0;

    pouchClearButton.disabled =
        pouchState.rolling || count === 0;

    pouchRerollButton.disabled =
        pouchState.rolling || rolledCount === 0;


    /* Display tray status. */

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

/* Roll only newly added dice. */

pouchRollButton.addEventListener("click", function () {

    rollPouchDice(false);

});


/* Reroll every selected die. */

pouchRerollButton.addEventListener("click", function () {

    rerollAllPouchDice();

});


/* Clear the dice tray. */

pouchClearButton.addEventListener(
    "click",
    clearPouchDice
);


/* =========================================
   Initialize Dice Pouch
   ========================================= */

renderPouchSelector();
renderDicePouch();
