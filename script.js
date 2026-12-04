
/* ==============================
   Current character
   ============================== */

const character = {
    race: null,
    class: null,
    magic: null,
    armor: null,
    weapon: null,
    weaponQuantity: 1,
    magicalWeapon: false
};


/* ==============================
   Utility functions
   ============================== */

// Select a random entry from an array.
function randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// Simulate a 50/50 coin flip.
function coinFlip() {
    return Math.random() < 0.5;
}

// Update an element's displayed text.
function display(id, value) {
    document.getElementById(id).textContent = value;
}


/* ==============================
   Race randomizer
   ============================== */

function rollRace() {
    character.race = randomItem(RACES);

    display("race-result", character.race.name);

    // Format racial ability bonuses.
    const bonuses = Object.entries(character.race.bonuses)
        .map(([ability, value]) => {
            return `${ability} ${value > 0 ? "+" : ""}${value}`;
        })
        .join(" | ");

    display("race-bonuses", bonuses);
}


/* ==============================
   Class randomizer
   ============================== */

function rollClass() {
    character.class = randomItem(CLASSES);

    display("class-result", character.class.name);

    updateMagicEligibility();
}


/* ==============================
   Armor randomizer
   ============================== */

function rollArmor() {
    character.armor = randomItem(ARMOR);

    display("armor-result", character.armor);
}


/* ==============================
   Weapon randomizer
   ============================== */

function rollWeapon() {
    character.weapon = randomItem(WEAPONS);

    // Flip a coin for eligible dual-wield weapons.
    character.weaponQuantity =
        character.weapon.dual && coinFlip() ? 2 : 1;

    // Determine whether the weapon is magical.
    character.magicalWeapon =
        character.weapon.magic === "always" ||
        (character.weapon.magic === "chance" && coinFlip());

    display("weapon-result", character.weapon.name);

    const details = [];

    if (character.weaponQuantity === 2) {
        details.push("Dual Wield");
    }

    if (character.magicalWeapon) {
        details.push("Magical");
    } else if (character.weapon.name === "Staff") {
        details.push("Non-magical");
    }

    display("weapon-details", details.join(" | "));

    updateMagicEligibility();
}


/* ==============================
   Magic randomizer
   ============================== */

// Check whether the class or weapon grants magic.
function canUseMagic() {
    return Boolean(
        character.class?.magic ||
        character.magicalWeapon
    );
}

// Enable or disable magic based on eligibility.
function updateMagicEligibility() {
    const eligible = canUseMagic();
    const button = document.getElementById("roll-magic");

    button.disabled = !eligible;

    if (!eligible) {
        character.magic = null;

        display(
            "magic-result",
            character.class || character.weapon
                ? "Not Applicable"
                : "—"
        );

        display("magic-details", "");
        return;
    }

    const sources = [];

    if (character.class?.magic) {
        sources.push("Class");
    }

    if (character.magicalWeapon) {
        sources.push("Weapon");
    }

    display("magic-details", "Source: " + sources.join(" & "));

    display(
        "magic-result",
        character.magic || "Ready to Roll"
    );
}

// Randomly select a magic type.
function rollMagic() {
    if (!canUseMagic()) {
        return;
    }

    character.magic = randomItem(MAGIC);

    display("magic-result", character.magic);
}


/* ==============================
   Randomize all categories
   ============================== */

function randomizeAll() {
    character.magic = null;

    rollRace();
    rollClass();
    rollArmor();
    rollWeapon();
    rollMagic();
}


/* ==============================
   Reset character
   ============================== */

function resetAll() {
    character.race = null;
    character.class = null;
    character.magic = null;
    character.armor = null;
    character.weapon = null;
    character.weaponQuantity = 1;
    character.magicalWeapon = false;

    const results = [
        "race-result",
        "class-result",
        "magic-result",
        "armor-result",
        "weapon-result"
    ];

    results.forEach(id => display(id, "—"));

    display("race-bonuses", "");
    display("magic-details", "");
    display("weapon-details", "");

    document.getElementById("roll-magic").disabled = true;
}


/* ==============================
   Button event listeners
   ============================== */

document.getElementById("roll-race")
    .addEventListener("click", rollRace);

document.getElementById("roll-class")
    .addEventListener("click", rollClass);

document.getElementById("roll-magic")
    .addEventListener("click", rollMagic);

document.getElementById("roll-armor")
    .addEventListener("click", rollArmor);

document.getElementById("roll-weapon")
    .addEventListener("click", rollWeapon);

document.getElementById("randomize-all")
    .addEventListener("click", randomizeAll);

document.getElementById("reset-all")
    .addEventListener("click", resetAll);
