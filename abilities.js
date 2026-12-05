
/* ==============================
   Ability score configuration
   ============================== */

const ABILITIES = [
    "STR", "DEX", "CON",
    "INT", "WIS", "CHA"
];

// Pip positions for each D6 face.
const DICE_FACES = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
};


/* ==============================
   Ability score state
   ============================== */

const abilityState = {
    diceCount: 0,
    diceValues: [],
    droppedDie: null,
    rolling: false,

    scores: [],
    selectedScore: null,

    assignments: {
        STR: null,
        DEX: null,
        CON: null,
        INT: null,
        WIS: null,
        CHA: null
    }
};

// Prevent old animations from interfering after reset.
let animationVersion = 0;
let animationTimers = [];


/* ==============================
   Utility functions
   ============================== */

// Roll a six-sided die.
function rollD6() {
    return Math.floor(Math.random() * 6) + 1;
}

// Calculate a standard D&D ability modifier.
function calculateModifier(score) {
    return Math.floor((score - 10) / 2);
}

// Format positive and negative numbers.
function signedNumber(value) {
    return value >= 0 ? `+${value}` : `${value}`;
}

// Return the current race's bonus for an attribute.
function getRacialBonus(ability) {
    return character.race?.bonuses?.[ability] || 0;
}

// Calculate the current dice total.
function getDiceTotal() {

    return abilityState.diceValues.reduce(
        (total, value, index) => {

            return index === abilityState.droppedDie
                ? total
                : total + value;

        },
        0
    );
}

// Check whether a saved score is already assigned.
function isScoreAssigned(index) {

    return Object.values(
        abilityState.assignments
    ).includes(index);

}

// Return unassigned score indexes.
function getRemainingScores() {

    return abilityState.scores
        .map((score, index) => index)
        .filter(index => !isScoreAssigned(index));

}

// Shuffle an array using Fisher-Yates.
function shuffleScores(array) {

    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
            [shuffled[j], shuffled[i]];

    }

    return shuffled;
}


/* ==============================
   Dice rendering
   ============================== */
function renderDiceFace(element, value) {

    create3DDie(element, value);

}

    element.innerHTML = "";

    const activePips = DICE_FACES[value];

    for (let i = 0; i < 9; i++) {

        const pip = document.createElement("span");

        pip.className = "pip";

        if (activePips.includes(i)) {
            pip.classList.add("active");
        }

        element.appendChild(pip);
    }

    element.setAttribute(
        "aria-label",
        `Die showing ${value}`
    );
}

function renderDice() {

    const area = document.getElementById("dice-area");

    area.innerHTML = "";

    const lowest = abilityState.diceValues.length
        ? Math.min(...abilityState.diceValues)
        : null;

    for (let i = 0; i < abilityState.diceCount; i++) {

        const die = document.createElement("button");

        die.type = "button";
        die.className = "die";

        const value = abilityState.diceValues[i] || 6;

        renderDiceFace(die, value);

        const discardable =
            !abilityState.rolling &&
            abilityState.diceValues.length === 4 &&
            value === lowest;

        die.disabled = !discardable;

        if (discardable) {

            die.classList.add("discardable");

            die.addEventListener("click", () => {
                discardDie(i);
            });

        }

        if (abilityState.droppedDie === i) {

            die.classList.add("dropped");

            die.setAttribute("aria-pressed", "true");

        } else if (discardable) {

            die.setAttribute("aria-pressed", "false");

        }

        area.appendChild(die);
    }
}


/* ==============================
   Add six-sided dice
   ============================== */

function addD6() {

    if (
        abilityState.diceCount >= 4 ||
        abilityState.rolling ||
        abilityState.scores.length >= 6 ||
        abilityState.diceValues.length > 0
    ) {
        return;
    }

    abilityState.diceCount++;

    renderDice();
    updateDiceControls();
}


/* ==============================
   Animated dice rolling
   ============================== */


async function rollAbilityDice() {

    // Verify that the dice are ready to roll.

    if (
        abilityState.diceCount !== 4 ||
        abilityState.rolling ||
        abilityState.diceValues.length > 0 ||
        abilityState.scores.length >= 6
    ) {
        return;
    }


    abilityState.rolling = true;
    abilityState.droppedDie = null;

    const version = ++animationVersion;


    // Generate the actual results before animation.

    const finalValues = Array.from(
        { length: 4 },
        rollD6
    );


    renderDice();
    updateDiceControls();


    // Retrieve the four constructed 3D dice.

    const dice = Array.from(
        document.querySelectorAll("#dice-area .die")
    );


    // Animate each die independently.

    await Promise.all(

        dice.map((die, index) => {

            return animate3DDie(
                die,
                finalValues[index],
                index
            );

        })

    );


    // Prevent an interrupted roll from restoring
    // old results after the player resets.

    if (version !== animationVersion) {
        return;
    }


    // Pass the completed results back to the
    // existing ability score system.

    finishDiceRoll(finalValues);

}


    if (
        abilityState.diceCount !== 4 ||
        abilityState.rolling ||
        abilityState.diceValues.length > 0 ||
        abilityState.scores.length >= 6
    ) {
        return;
    }

    abilityState.rolling = true;
    abilityState.droppedDie = null;

    const version = ++animationVersion;

    // Generate final results before animation begins.
    const finalValues = Array.from(
        { length: 4 },
        rollD6
    );

    renderDice();
    updateDiceControls();

    const dice = document.querySelectorAll(
        "#dice-area .die"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // Respect reduced-motion accessibility settings.
    if (reducedMotion) {

        finishDiceRoll(finalValues);
        return;

    }

    dice.forEach((die, index) => {

        die.classList.add("rolling");

        die.style.animationDelay = `${index * 55}ms`;

        // Rapidly cycle through temporary dice faces.
        const interval = setInterval(() => {

            renderDiceFace(die, rollD6());

        }, 80);

        animationTimers.push(interval);

        // Each die settles at a different time.
        const timeout = setTimeout(() => {

            clearInterval(interval);

            if (version !== animationVersion) {
                return;
            }

            die.classList.remove("rolling");

            renderDiceFace(
                die,
                finalValues[index]
            );

        }, 650 + index * 140);

        animationTimers.push(timeout);

    });

    // Complete the roll after all four dice settle.
    const finishTimer = setTimeout(() => {

        if (version !== animationVersion) {
            return;
        }

        finishDiceRoll(finalValues);

    }, 1150);

    animationTimers.push(finishTimer);
}

function finishDiceRoll(values) {

    abilityState.diceValues = values;
    abilityState.rolling = false;

    animationTimers = [];

    renderDice();
    updateDiceControls();
}


/* ==============================
   Discard the lowest die
   ============================== */

function discardDie(index) {

    if (
        abilityState.rolling ||
        abilityState.diceValues.length !== 4
    ) {
        return;
    }

    const lowest = Math.min(
        ...abilityState.diceValues
    );

    // Only allow a lowest-value die to be discarded.
    if (abilityState.diceValues[index] !== lowest) {
        return;
    }

    // Clicking the same die restores it.
    abilityState.droppedDie =
        abilityState.droppedDie === index
            ? null
            : index;

    renderDice();
    updateDiceControls();
}


/* ==============================
   Save completed ability score
   ============================== */

function keepAbilityScore() {

    if (
        abilityState.rolling ||
        abilityState.droppedDie === null ||
        abilityState.scores.length >= 6
    ) {
        return;
    }

    abilityState.scores.push(getDiceTotal());

    // Prepare the dice tray for the next roll.
    abilityState.diceCount = 0;
    abilityState.diceValues = [];
    abilityState.droppedDie = null;

    renderDice();
    updateDiceControls();
    renderAbilityScores();
}


/* ==============================
   Dice control states
   ============================== */

function updateDiceControls() {

    const full = abilityState.scores.length >= 6;

    const hasRolled =
        abilityState.diceValues.length === 4;

    display(
        "dice-count",
        `${abilityState.diceCount} / 4 Dice`
    );

    display(
        "pool-count",
        `${abilityState.scores.length} / 6 Scores Rolled`
    );

    enableButton(
        "add-d6",
        !full &&
        !abilityState.rolling &&
        !hasRolled &&
        abilityState.diceCount < 4
    );

    enableButton(
        "roll-dice",
        !full &&
        !abilityState.rolling &&
        !hasRolled &&
        abilityState.diceCount === 4
    );

    enableButton(
        "keep-score",
        !full &&
        !abilityState.rolling &&
        abilityState.droppedDie !== null
    );

    display(
        "score-label",
        abilityState.droppedDie !== null
            ? "Final Score"
            : "Dice Total"
    );

    display(
        "dice-total",
        hasRolled ? getDiceTotal() : "—"
    );

    let status;

    if (abilityState.rolling) {

        status = "Rolling dice...";

    } else if (full) {

        status = "All six ability scores have been rolled.";

    } else if (abilityState.droppedDie !== null) {

        status = "Lowest die discarded. Keep your score.";

    } else if (hasRolled) {

        status = "Select the lowest die to discard it.";

    } else if (abilityState.diceCount === 4) {

        status = "Ready to roll.";

    } else {

        status = "Add four six-sided dice to begin.";

    }

    display("dice-status", status);
}


/* ==============================
   Available score pool
   ============================== */

function renderScorePool() {

    const pool = document.getElementById(
        "available-scores"
    );

    pool.innerHTML = "";

    for (let i = 0; i < 6; i++) {

        const token = document.createElement("button");

        token.type = "button";
        token.className = "score-token";

        token.textContent =
            abilityState.scores[i] ?? "—";

        token.disabled =
            i >= abilityState.scores.length ||
            isScoreAssigned(i);

        if (isScoreAssigned(i)) {
            token.classList.add("assigned");
        }

        if (abilityState.selectedScore === i) {
            token.classList.add("selected");
        }

        token.setAttribute(
            "aria-pressed",
            String(abilityState.selectedScore === i)
        );

        token.setAttribute(
            "aria-label",
            `Saved score ${i + 1}: ${token.textContent}`
        );

        token.addEventListener("click", () => {

            abilityState.selectedScore =
                abilityState.selectedScore === i
                    ? null
                    : i;

            renderAbilityScores();

        });

        pool.appendChild(token);
    }
}


/* ==============================
   Manual score assignment
   ============================== */

function assignScore(ability) {

    const selected = abilityState.selectedScore;

    if (selected === null) {

        // Clicking an assigned attribute releases it.
        abilityState.assignments[ability] = null;

    } else if (!isScoreAssigned(selected)) {

        // Replacing an assignment returns its old
        // score to the available pool automatically.
        abilityState.assignments[ability] = selected;

    }

    abilityState.selectedScore = null;

    renderAbilityScores();
}


/* ==============================
   Randomly assign remaining
   ============================== */

function randomlyAssignRemaining() {

    const remaining = shuffleScores(
        getRemainingScores()
    );

    ABILITIES.forEach(ability => {

        // Preserve all existing assignments.
        if (
            abilityState.assignments[ability] === null &&
            remaining.length > 0
        ) {

            abilityState.assignments[ability] =
                remaining.shift();

        }

    });

    abilityState.selectedScore = null;

    renderAbilityScores();
}


/* ==============================
   Render ability score cards
   ============================== */

function renderAbilityScores() {

    renderScorePool();

    const grid = document.getElementById("ability-grid");

    grid.innerHTML = "";

    ABILITIES.forEach(ability => {

        const index = abilityState.assignments[ability];

        const bonus = getRacialBonus(ability);

        const assigned = index !== null;

        const base = assigned
            ? abilityState.scores[index]
            : null;

        const total = assigned
            ? base + bonus
            : null;

        const modifier = assigned
            ? calculateModifier(total)
            : null;

        const card = document.createElement("button");

        card.type = "button";
        card.className = "ability";

        if (abilityState.selectedScore !== null) {
            card.classList.add("ready");
        }

        const breakdown = assigned
            ? `Base ${base} | Race ${signedNumber(bonus)}`
            : `Race ${signedNumber(bonus)}`;

        card.innerHTML = `
            <span class="ability-name">
                ${ability}
            </span>

            <span class="ability-total">
                ${total ?? "—"}
            </span>

            <span class="ability-breakdown">
                ${breakdown}
            </span>

            <span class="ability-modifier">
                ${assigned
                    ? "MOD " + signedNumber(modifier)
                    : "Unassigned"}
            </span>
        `;

        card.addEventListener("click", () => {
            assignScore(ability);
        });

        grid.appendChild(card);
    });

    enableButton(
        "random-assign",
        abilityState.scores.length === 6 &&
        getRemainingScores().length > 0
    );

    enableButton(
        "clear-assignments",
        Object.values(
            abilityState.assignments
        ).some(index => index !== null)
    );
}


/* ==============================
   Clear assignments
   ============================== */

function clearAbilityAssignments() {

    ABILITIES.forEach(ability => {
        abilityState.assignments[ability] = null;
    });

    abilityState.selectedScore = null;

    renderAbilityScores();
}


/* ==============================
   Reset ability scores
   ============================== */

function resetAbilityScores() {

    // Invalidate any unfinished dice rolls.
    animationVersion++;

    // Cancel active 3D dice animations.
    cancel3DDiceAnimations();

    animationTimers.forEach(timer => {
        clearInterval(timer);
        clearTimeout(timer);
    });

    animationTimers = [];

    abilityState.diceCount = 0;
    abilityState.diceValues = [];
    abilityState.droppedDie = null;
    abilityState.rolling = false;

    abilityState.scores = [];
    abilityState.selectedScore = null;

    ABILITIES.forEach(ability => {
        abilityState.assignments[ability] = null;
    });

    renderDice();
    updateDiceControls();
    renderAbilityScores();
}


/* ==============================
   Quick randomize all abilities
   ============================== */


/* ==============================
   Roll all six ability scores
   ============================== */

function rollAllStats() {

    resetAbilityScores();

    // Generate six scores using 4D6, drop lowest.
    for (let i = 0; i < 6; i++) {

        const dice = Array.from(
            { length: 4 },
            rollD6
        );

        const score =
            dice.reduce((sum, value) => sum + value, 0)
            - Math.min(...dice);

        abilityState.scores.push(score);
    }

    // Display scores without assigning them.
    renderAbilityScores();
    updateDiceControls();
}


/* ==============================
   Fully automated ability scores
   ============================== */

function randomizeAllAbilities() {

    rollAllStats();
    randomlyAssignRemaining();

}


/* ==============================
   Button event listeners
   ============================== */

const abilityActions = {
    "add-d6": addD6,
    "roll-dice": rollAbilityDice,
    "keep-score": keepAbilityScore,
    "random-assign": randomlyAssignRemaining,
    "clear-assignments": clearAbilityAssignments,
    "reset-scores": resetAbilityScores
};

Object.entries(abilityActions).forEach(([id, action]) => {

    document.getElementById(id)
        .addEventListener("click", action);

});

// Initialize the ability score section.
resetAbilityScores();


/* ==============================
   Roll all ability scores
   ============================== */

document.getElementById("roll-all-stats")
    .addEventListener("click", rollAllStats);
