/* ==============================
   Current character
   ============================== */




const character = {
    race: null,
    guardianStone: null,
    class: null,
    classMagic: null,
    knownSpells: null,

    faction: null,
    supernaturalFlip: null,
    supernaturalCondition: null,

    armor: null,

    primaryWeapon: null,
    dualWield: null,
    secondaryWeapon: null,

    primaryMagic: null,
    secondaryMagic: null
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

// Enable or disable a button.
function enableButton(id, enabled) {
    document.getElementById(id).disabled = !enabled;
}

// Create a reusable expandable information section.

function createExpandableDetails(id, label, content, anchor) {

    let details = document.getElementById(id);

    if (details) {
        return details;
    }

    details = document.createElement("details");
    details.id = id;
    details.className = "skyrim-disclosure";

    const summary = document.createElement("summary");

    summary.textContent = label;

    details.append(summary, content);

    // Place expandable information below the roll button.

    anchor.after(details);

    return details;

}


// Update an expandable section's label and visibility.

function updateExpandableDetails(id, label, visible) {

    const details = document.getElementById(id);

    if (!details) {
        return;
    }

    details.querySelector("summary").textContent = label;

    details.hidden = !visible;

    if (!visible) {
        details.open = false;
    }

}


/* ==============================
   Campaign Race Randomizer
   ============================== */

// Return the active campaign's race pool.
function getActiveRacePool() {

    return TavernMode.isSkyrim()
        ? SKYRIM_RACES
        : RACES;

}


// Render the current race and its bonuses.
function renderRace() {

    const race = character.race;

    display(
        "race-result",
        race?.name || "—"
    );


    // Display racial ability score bonuses.

    const bonuses = Object.entries(
        race?.bonuses || {}
    )

    .map(([ability, value]) => {

        return `${ability} ${
            value > 0 ? "+" : ""
        }${value}`;

    })

    .join(" | ");

    display("race-bonuses", bonuses);


    // Render campaign-specific passive traits.

    renderRacialTraits();

}


// Display Skyrim's passive racial traits.
function renderRacialTraits() {

    const bonuses = document.getElementById(
        "race-bonuses"
    );

    let container = document.getElementById(
        "race-traits"
    );


    // Create the trait container only once.

    if (!container) {

        container = document.createElement("div");

        container.id = "race-traits";
        container.className = "racial-traits";

createExpandableDetails(
    "race-traits-disclosure",
    "Racial Traits",
    container,
    document.getElementById("roll-race")
);
    }


    // Clear previously displayed traits.

    container.replaceChildren();

    const traits = character.race?.traits || [];

    container.hidden =
        !TavernMode.isSkyrim() ||
        traits.length === 0;

updateExpandableDetails(
    "race-traits-disclosure",
    `Racial Traits (${traits.length})`,
    !container.hidden
);

    if (container.hidden) {
        return;
    }


    // Display each passive racial trait.

    traits.forEach(trait => {

        const item = document.createElement("div");

        item.className = "racial-trait";


        const name = document.createElement("span");

        name.className = "racial-trait-name";
        name.textContent = trait.name;


        const description = document.createElement("span");

        description.className = "racial-trait-description";
        description.textContent = trait.description;


        item.append(name, description);

        container.appendChild(item);

    });

}


// Randomize a race from the active campaign.
function rollRace() {

    character.race = randomItem(
        getActiveRacePool()
    );

    renderRace();


    // Recalculate assigned ability scores.

    if (typeof renderAbilityScores === "function") {

        renderAbilityScores();

    }

}

/* ==============================
   Guardian Stone Randomizer
   ============================== */

// Determine whether Skyrim mode is active.
// Safe during initial page loading.

function isSkyrimCampaign() {

    return typeof TavernMode !== "undefined" &&
        TavernMode.isSkyrim();

}


// Create the Guardian Stone panel once.

function createGuardianStonePanel() {

    let panel = document.getElementById(
        "guardian-stone-panel"
    );

    if (panel) {
        return panel;
    }


    // Locate the existing class panel.

    const classResult = document.getElementById(
        "class-result"
    );

    const classPanel = Array.from(
        document.querySelector(".character-grid").children
    ).find(element => element.contains(classResult));


    // Reuse the existing panel's visual styling.

    panel = document.createElement(
        classPanel.tagName.toLowerCase()
    );

    panel.id = "guardian-stone-panel";

    panel.className =
        classPanel.className + " guardian-stone-panel";

    panel.hidden = true;


    // Construct the Guardian Stone interface.

    panel.innerHTML = `
        <h2>Guardian Stone</h2>

        <div class="guardian-stone-result"
             id="guardian-stone-result">
            —
        </div>

        <div class="guardian-stone-details"
             id="guardian-stone-details">
        </div>

        <button type="button"
                id="roll-guardian-stone">
            Randomize Stone
        </button>
    `;


    // Insert immediately before the class panel.

    classPanel.before(panel);


    // Register the randomization button.

    document.getElementById("roll-guardian-stone")
        .addEventListener("click", rollGuardianStone);

    return panel;

}


// Display the active Guardian Stone.

function renderGuardianStone() {

    const panel = createGuardianStonePanel();

    const isSkyrim = isSkyrimCampaign();

    panel.hidden = !isSkyrim;


    // D&D classes remain unrestricted.

    enableButton(
        "roll-class",
        !isSkyrim || Boolean(character.guardianStone)
    );


    if (!isSkyrim) {
        return;
    }


    const stone = character.guardianStone;

    display(
        "guardian-stone-result",
        stone?.name || "—"
    );

    display(
        "guardian-stone-details",
        stone?.description || "Randomize a Guardian Stone to unlock its classes."
    );

}


// Randomize one of the three Guardian Stones.

function rollGuardianStone() {

    if (!isSkyrimCampaign()) {
        return;
    }

    character.guardianStone = randomItem(
        SKYRIM_STONES
    );


    // Clear previous dependent selections.

    character.class = null;
    character.classMagic = null;
    character.knownSpells = null;

    // Refresh the Stone and class panels.

renderGuardianStone();
renderClass();
updateClassMagic();
// Remove equipped spells that are no longer known.

validateEquippedSpells();

}

/* ==============================
   Class randomizer
   ============================== */


// Return the active campaign's eligible classes.

function getActiveClassPool() {

    if (!isSkyrimCampaign()) {
        return CLASSES;
    }


    // A Guardian Stone must be selected first.

    if (!character.guardianStone) {
        return [];
    }


    // Only return classes belonging to that Stone.

    return SKYRIM_CLASSES.filter(
        entry =>
            entry.stone === character.guardianStone.name
    );

}


// Render the current class.

function renderClass() {

    const awaitingStone =
        isSkyrimCampaign() &&
        !character.guardianStone;

    display(
        "class-result",

        awaitingStone
            ? "Awaiting Guardian Stone"
            : character.class?.name || "—"
    );

    enableButton(
        "roll-class",
        !awaitingStone
    );

}


// Randomize a class from the eligible pool.

function rollClass() {

    const pool = getActiveClassPool();

    if (pool.length === 0) {
        return;
    }


    character.class = randomItem(pool);


    // Clear previous class magic.

    character.classMagic = null;
    character.knownSpells = null;


renderClass();
updateClassMagic();
// Remove equipped spells that are no longer known.

validateEquippedSpells();

}


/* ==============================
   Class magic randomizer
   ============================== */


// Return the current class's eligible magic schools.

function getEligibleMagicSchools() {

    if (!character.class?.magic) {
        return [];
    }

    if (!isSkyrimCampaign()) {
        return MAGIC;
    }

    return character.class.schools || [];

}


/* ==============================
   Universal Skyrim Spells
   ============================== */

// Spells available to every Skyrim character.

function getUniversalSpells() {

    if (!isSkyrimCampaign()) {
        return [];
    }

    return [

        SKYRIM_MAGIC.Destruction.find(
            spell => spell.name === "Flames"
        ),

        SKYRIM_MAGIC.Restoration.find(
            spell => spell.name === "Healing"
        )

    ].filter(Boolean);

}


// Combine universal and randomized class spells.

function getAllKnownSpells() {

    if (!isSkyrimCampaign()) {
        return [];
    }

    const spells = [

        ...getUniversalSpells(),
        ...(character.knownSpells || [])

    ];


    // Prevent duplicate spells.

    return spells.filter((spell, index) =>

        spells.findIndex(
            entry => entry.name === spell.name
        ) === index

    );

}

/* ==============================
   Known Spell Interface
   ============================== */

// Create the known spell container only once.

function createKnownSpellContainer() {

    let container = document.getElementById(
        "known-spells"
    );

    if (container) {
        return container;
    }

    container = document.createElement("div");

    container.id = "known-spells";
    container.className = "known-spells";
    container.hidden = true;

createExpandableDetails(
    "known-spells-disclosure",
    "Known Spells",
    container,
    document.getElementById("roll-class-magic")
);
    return container;

}


// Display the character's known starting spells.


// Display universal and randomized class spells.

function renderKnownSpells() {

    const container = createKnownSpellContainer();

    container.replaceChildren();

    const universal = getUniversalSpells();

    const classSpells = character.knownSpells || [];

    const allSpells = getAllKnownSpells();


    // Universal spells become available
    // once a Skyrim class has been selected.

    container.hidden =
        !isSkyrimCampaign() ||
        !character.class ||
        allSpells.length === 0;


    updateExpandableDetails(

        "known-spells-disclosure",

        `Known Spells (${allSpells.length})`,

        !container.hidden

    );


    if (container.hidden) {
        return;
    }


    // Construct a spell card.

    function createSpellCard(spell, index, fixed) {

        const card = document.createElement("div");

        card.className = "known-spell";


        const information = document.createElement("div");

        information.className = "known-spell-information";


        const name = document.createElement("span");

        name.className = "known-spell-name";
        name.textContent = spell.name;


        const description = document.createElement("span");

        description.className = "known-spell-description";
        description.textContent = spell.description;


        information.append(name, description);

        card.appendChild(information);


        // Universal spells cannot be rerolled.

        if (fixed) {

            card.classList.add("universal-spell");

            const indicator = document.createElement("span");

            indicator.className = "universal-spell-indicator";

            indicator.textContent = "Fixed";

            indicator.title = "Universal starting spell";

            card.appendChild(indicator);

        }


        // Class spells retain individual reroll buttons.

        else {

            const reroll = document.createElement("button");

            reroll.type = "button";
            reroll.className = "spell-reroll";
            reroll.textContent = "↻";

            reroll.title = `Reroll ${spell.name}`;

            reroll.setAttribute(
                "aria-label",
                `Reroll ${spell.name}`
            );

            reroll.addEventListener("click", () => {

                rerollKnownSpell(index);

            });

            card.appendChild(reroll);

        }

        return card;

    }


    // Universal spell heading.

    const universalHeading = document.createElement("div");

    universalHeading.className = "spell-group-heading";

    universalHeading.textContent = "Universal Spells";

    container.appendChild(universalHeading);


    universal.forEach(spell => {

        container.appendChild(
            createSpellCard(spell, null, true)
        );

    });


    // Display additional class spells when applicable.

    if (classSpells.length > 0) {

        const classHeading = document.createElement("div");

        classHeading.className = "spell-group-heading";

        classHeading.textContent =
            `Class Spells (${classSpells.length})`;

        container.appendChild(classHeading);


        classSpells.forEach((spell, index) => {

            container.appendChild(
                createSpellCard(spell, index, false)
            );

        });

    }

}


    // Display the known spell heading.

    const heading = document.createElement("div");

    heading.className = "known-spells-heading";

    heading.textContent =
        `Known Spells (${spells.length})`;

    container.appendChild(heading);


    // Construct each individual spell card.

    spells.forEach((spell, index) => {

        const card = document.createElement("div");

        card.className = "known-spell";


        const information = document.createElement("div");

        information.className = "known-spell-information";


        const name = document.createElement("span");

        name.className = "known-spell-name";
        name.textContent = spell.name;


        const description = document.createElement("span");

        description.className = "known-spell-description";
        description.textContent = spell.description;


        information.append(name, description);


        // Individual spell reroll button.

        const reroll = document.createElement("button");

        reroll.type = "button";
        reroll.className = "spell-reroll";
        reroll.textContent = "↻";

        reroll.title = `Reroll ${spell.name}`;

        reroll.setAttribute(
            "aria-label",
            `Reroll ${spell.name}`
        );

        reroll.addEventListener("click", () => {

            rerollKnownSpell(index);

        });


        card.append(information, reroll);

        container.appendChild(card);

    });

}


/* ==============================
   Starting Spell Generation
   ============================== */

// Generate unique spells from a selected school.

function generateStartingSpells(school, count) {

// Exclude spells already granted universally.

const universalNames = getUniversalSpells().map(
    spell => spell.name
);

const available = (
    SKYRIM_MAGIC[school] || []
).filter(spell =>

    !universalNames.includes(spell.name)

);
    const selected = [];


    // Randomly select without replacement.

    while (
        selected.length < count &&
        available.length > 0
    ) {

        const index = Math.floor(
            Math.random() * available.length
        );

        selected.push(
            available.splice(index, 1)[0]
        );

    }

    return selected;

}


// Reroll one known spell without changing the others.

function rerollKnownSpell(index) {

    if (
        !isSkyrimCampaign() ||
        !character.classMagic ||
        !character.knownSpells ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= character.knownSpells.length
    ) {
        return;
    }


    // Exclude every currently known spell,
    // including the spell being replaced.

const knownNames = getAllKnownSpells().map(
    spell => spell.name
);

    const available = (
        SKYRIM_MAGIC[character.classMagic] || []
    ).filter(spell =>

        !knownNames.includes(spell.name)

    );


    if (available.length === 0) {
        return;
    }


    // Replace only the selected spell.

    character.knownSpells[index] =
        randomItem(available);


    renderKnownSpells();
    validateEquippedSpells();

}


/* ==============================
   Class Magic Rendering
   ============================== */

function updateClassMagic() {

    const eligible = Boolean(
        character.class?.magic
    );

    const skyrim = isSkyrimCampaign();

    const schools = getEligibleMagicSchools();


    enableButton(
        "roll-class-magic",
        eligible && schools.length > 0
    );


    // No class has been selected.

    if (!character.class) {

        display("class-magic-result", "—");
        display("class-magic-details", "");

    }



// Classes without specialized magic.

else if (!eligible) {

    display(

        "class-magic-result",

        skyrim
            ? "Basic Magic"
            : "Not Applicable"

    );

    display(

        "class-magic-details",

        skyrim
            ? "2 universal starting spells"
            : "Non-spellcasting class"

    );

}


    // Skyrim school of magic.

    else if (skyrim) {

        display(
            "class-magic-result",
            character.classMagic || "Ready to Roll"
        );

        if (character.classMagic) {

            const count =
                character.knownSpells?.length || 0;

            display(
                "class-magic-details",
`${count} class spells + 2 universal`            );

        } else {

            display(
                "class-magic-details",
                "Eligible: " + schools.join(" | ")
            );

        }

    }


    // Preserve original D&D behavior.

    else {

        display(
            "class-magic-result",
            character.classMagic || "Ready to Roll"
        );

        display(
            "class-magic-details",
            "Spellcasting class"
        );

    }


    renderKnownSpells();

}


/* ==============================
   Class Magic Randomization
   ============================== */

function rollClassMagic() {

    const schools = getEligibleMagicSchools();

    if (schools.length === 0) {
        return;
    }


    // Skyrim selects a school and unique spells.

    if (isSkyrimCampaign()) {

        character.classMagic = randomItem(schools);

        character.knownSpells = generateStartingSpells(

            character.classMagic,

            character.class.spellCount

        );

    }


    // D&D retains its original magic system.

    else {

        character.classMagic = randomItem(MAGIC);

        character.knownSpells = null;

    }


    updateClassMagic();
    validateEquippedSpells();

}

/* ==============================
   Skyrim Faction Randomizer
   ============================== */

// Create the faction panel only once.

function createFactionPanel() {

    let panel = document.getElementById(
        "faction-panel"
    );

    if (panel) {
        return panel;
    }


    // Locate the existing armor panel.

    const armorResult = document.getElementById(
        "armor-result"
    );

    const armorPanel = Array.from(
        document.querySelector(".character-grid").children
    ).find(element => element.contains(armorResult));


    // Inherit the existing panel styling.

    panel = document.createElement(
        armorPanel.tagName.toLowerCase()
    );

    panel.id = "faction-panel";

    panel.className =
        armorPanel.className + " faction-panel";

    panel.hidden = true;


    // Construct the faction interface.

    panel.innerHTML = `

        <h2>Faction</h2>

        <div class="faction-result"
             id="faction-result">
            —
        </div>

        <div class="faction-details"
             id="faction-details">
        </div>

        <button type="button"
                id="roll-faction">
            Randomize Faction
        </button>

        <div id="supernatural-section"
             class="supernatural-section"
             hidden>

            <h3 id="supernatural-title"></h3>

            <div id="supernatural-coin"
                 class="supernatural-coin"
                 aria-hidden="true">
                ?
            </div>

            <div id="supernatural-coin-result"
                 class="supernatural-coin-result">
            </div>

            <div id="supernatural-result"
                 class="supernatural-result"
                 aria-live="polite">
            </div>

            <div id="supernatural-traits"
                 class="supernatural-traits">
            </div>

            <button type="button"
                    id="roll-supernatural">
                Flip the Septim
            </button>

        </div>

    `;


    // Faction selection precedes armor.

    armorPanel.before(panel);


// Place supernatural information inside an expandable section.

createExpandableDetails(
    "supernatural-disclosure",
    "Supernatural Status",
    document.getElementById("supernatural-section"),
    document.getElementById("roll-faction")
);


    // Register the new controls.

    document.getElementById("roll-faction")
        .addEventListener("click", rollFaction);

    document.getElementById("roll-supernatural")
        .addEventListener("click", rollSupernatural);

    return panel;

}


// Display the current faction.

function renderFaction() {

    const panel = createFactionPanel();

    panel.hidden = !isSkyrimCampaign();

    if (panel.hidden) {

        renderSupernatural();

        return;

    }


    display(
        "faction-result",
        character.faction?.name || "—"
    );

    display(
        "faction-details",
        character.faction?.description ||
        "Discover your faction affiliation."
    );


    renderSupernatural();

}


// Randomize an independent faction affiliation.


// Randomize an independent faction affiliation.

function rollFaction() {

    if (!isSkyrimCampaign()) {
        return;
    }


    character.faction = randomItem(
        SKYRIM_FACTIONS
    );


    // Clear previous supernatural results.

    character.supernaturalFlip = null;
    character.supernaturalCondition = null;


    renderFaction();


    // Revalidate faction-exclusive armor.

    validateArmorSelection();

}


/* ==============================
   Supernatural Conditions
   ============================== */

// Display the selected supernatural condition.

function renderSupernatural() {

    const section = document.getElementById(
        "supernatural-section"
    );

    const traits = document.getElementById(
        "supernatural-traits"
    );


    // Determine faction eligibility.

    const eligibleCondition =
        character.faction?.condition;


    section.hidden =
        !isSkyrimCampaign() ||
        !eligibleCondition;


// Keep the supernatural outcome visible in the toggle.

const supernaturalLabel =
    character.supernaturalFlip === null
        ? "Supernatural — Awaiting Flip"
        : character.supernaturalCondition ||
          "No Affliction";

updateExpandableDetails(
    "supernatural-disclosure",
    supernaturalLabel,
    !section.hidden
);


    // Remove previous supernatural traits.

    traits.replaceChildren();

    if (section.hidden) {
        return;
    }


    const condition =
        SKYRIM_CONDITIONS[eligibleCondition];


    display(
        "supernatural-title",
        condition.title
    );


    // No coin flip has been performed.

    if (character.supernaturalFlip === null) {

        display("supernatural-coin", "?");

        display(
            "supernatural-coin-result",
            "50% chance"
        );

        display(
            "supernatural-result",
            "Awaiting Coin Flip"
        );

        return;

    }


    // Display the completed coin outcome.

    display(
        "supernatural-coin",
        character.supernaturalFlip ? "H" : "T"
    );

    display(
        "supernatural-coin-result",
        character.supernaturalFlip
            ? "Heads"
            : "Tails"
    );


    // Tails: remain unafflicted.

    if (!character.supernaturalCondition) {

        display(
            "supernatural-result",
            "No Affliction"
        );

        return;

    }


    // Heads: acquire the faction's condition.

    const acquiredCondition = SKYRIM_CONDITIONS[
        character.supernaturalCondition
    ];

    display(
        "supernatural-result",
        acquiredCondition.name
    );


    // Display all associated supernatural traits.

    acquiredCondition.traits.forEach(trait => {

        const item = document.createElement("div");

        item.className = "racial-trait";


        const name = document.createElement("span");

        name.className = "racial-trait-name";
        name.textContent = trait.name;


        const description = document.createElement("span");

        description.className = "racial-trait-description";
        description.textContent = trait.description;


        item.append(name, description);

        traits.appendChild(item);

    });

}


// Determine supernatural status with a fair coin flip.

function rollSupernatural() {

    if (
        !isSkyrimCampaign() ||
        !character.faction?.condition
    ) {
        return;
    }


    // Heads grants the condition.
    // Tails leaves the character unafflicted.

    character.supernaturalFlip = coinFlip();

    character.supernaturalCondition =
        character.supernaturalFlip
            ? character.faction.condition
            : null;


    renderSupernatural();

}


/* ==============================
   Armor randomizer
   ============================== */



// Return the active campaign's eligible armor.

function getActiveArmorPool() {

    // D&D retains its original unrestricted pool.

    if (!isSkyrimCampaign()) {
        return ARMOR;
    }


    // Skyrim requires a faction selection.

    if (!character.faction) {
        return [];
    }


    const factionName = character.faction.name;


    // All armor categories are available to all classes.
    // Only faction-exclusive armor is restricted.

    return SKYRIM_ARMOR.filter(armor =>

        armor.faction === null ||
        armor.faction === factionName

    );

}


// Create the armor details container once.

function createArmorDetails() {

    let details = document.getElementById(
        "armor-details"
    );

    if (!details) {

        details = document.createElement("div");

        details.id = "armor-details";
        details.className = "armor-details";
        details.hidden = true;

        document.getElementById("armor-result")
            .insertAdjacentElement("afterend", details);

    }

    return details;

}


// Render the current armor selection.

function renderArmor() {

    const details = createArmorDetails();

    details.replaceChildren();

    details.hidden = !isSkyrimCampaign();


    // Preserve the original D&D behavior.

    if (!isSkyrimCampaign()) {

        display(
            "armor-result",
            character.armor || "—"
        );

        enableButton("roll-armor", true);

        return;

    }


    // Require a class and faction before rolling.

    const pool = getActiveArmorPool();

    enableButton(
        "roll-armor",
        pool.length > 0
    );


if (!character.faction) {

    display("armor-result", "—");

    details.textContent =
        "Randomize your faction first.";

    return;

}

    // Display the selected armor.

    display(
        "armor-result",
        character.armor || "—"
    );


    const selectedArmor = pool.find(
        armor => armor.name === character.armor
    );


    // Display available armor categories
    // when no armor has been selected.

if (!selectedArmor) {

    details.textContent =
        "Eligible: Clothing | Light | Heavy";

    return;

}

    // Display the selected armor category.

    const category = document.createElement("span");

    category.className = "armor-category";

    category.textContent =
        selectedArmor.type === "Clothing"
            ? "Clothing"
            : `${selectedArmor.type} Armor`;

    details.appendChild(category);


    // Identify faction-exclusive equipment.

    if (selectedArmor.faction) {

        const faction = document.createElement("span");

        faction.className = "armor-faction-exclusive";

        faction.textContent =
            `Faction Exclusive — ${selectedArmor.faction}`;

        details.appendChild(faction);

    }

}


// Validate armor after class or faction changes.

function validateArmorSelection() {

    if (isSkyrimCampaign() && character.armor) {

        const eligible = getActiveArmorPool().some(
            armor => armor.name === character.armor
        );


        // Clear armor only when it is no longer eligible.

        if (!eligible) {

            character.armor = null;

        }

    }

    renderArmor();

}


// Randomize armor from the eligible pool.

function rollArmor() {

    const pool = getActiveArmorPool();

    if (pool.length === 0) {
        return;
    }

    const selected = randomItem(pool);


    // Store the armor name in both campaigns
    // to preserve summary compatibility.

    character.armor = isSkyrimCampaign()
        ? selected.name
        : selected;


    renderArmor();

}


/* ==============================
   Campaign Equipment Pools
   ============================== */

// Convert known spells into equippable items.


// Convert all known spells into equippable items.

function getEquippableSpells() {

    if (!isSkyrimCampaign() || !character.class) {
        return [];
    }

    return getAllKnownSpells().map(spell => ({

        name: spell.name,
        description: spell.description,

        type: "Spell",
        dual: true,
        secondaryRule: "any",
        magic: "none"

    }));

}


// Return the active primary equipment pool.

function getPrimaryEquipmentPool() {

    if (!isSkyrimCampaign()) {
        return WEAPONS;
    }

    return [

        ...SKYRIM_WEAPONS,
        ...getEquippableSpells()

    ];

}


// Return the eligible secondary equipment pool.

function getSecondaryEquipmentPool() {

    const primary = character.primaryWeapon;

    if (!primary?.dual) {
        return [];
    }


    // Preserve original D&D behavior.

    if (!isSkyrimCampaign()) {

        return WEAPONS.filter(
            weapon => weapon.dual
        );

    }


    const spells = getEquippableSpells();


    // Unarmed characters may receive
    // a shield or a known spell.

    if (primary.secondaryRule === "shield") {

        return [

            SKYRIM_SHIELD,
            ...spells

        ];

    }


    // Standard one-handed equipment pool.

    return [

        ...SKYRIM_SECONDARY_WEAPONS,
        ...spells

    ];

}


/* ==============================
   Equipped Spell Validation
   ============================== */

// Remove equipped spells that are no longer known.

function validateEquippedSpells() {

    if (!isSkyrimCampaign()) {
        return;
    }


const knownNames = new Set(

    getAllKnownSpells().map(
        spell => spell.name
    )

);

    // An invalid primary spell clears
    // all dependent equipment results.

    if (

        character.primaryWeapon?.type === "Spell" &&

        !knownNames.has(character.primaryWeapon.name)

    ) {

        character.primaryWeapon = null;
        character.primaryMagic = null;

        character.dualWield = null;
        character.secondaryWeapon = null;
        character.secondaryMagic = null;

    }


    // An invalid secondary spell clears
    // only the secondary equipment.

    else if (

        character.secondaryWeapon?.type === "Spell" &&

        !knownNames.has(character.secondaryWeapon.name)

    ) {

        character.secondaryWeapon = null;
        character.secondaryMagic = null;

    }


    // Refresh the equipment interface.

    display(
        "weapon-result",
        character.primaryWeapon?.name || "—"
    );

    updateDualWield();
    updateSecondaryWeapon();
    updateWeaponMagic();

}


/* ==============================
   Primary weapon randomizer
   ============================== */


function rollWeapon() {

    const pool = getPrimaryEquipmentPool();

    if (pool.length === 0) {
        return;
    }


    character.primaryWeapon = randomItem(pool);


    // Clear all dependent equipment results.

    character.dualWield = null;
    character.secondaryWeapon = null;
    character.primaryMagic = null;
    character.secondaryMagic = null;


    display(
        "weapon-result",
        character.primaryWeapon.name
    );


    updateDualWield();
    updateSecondaryWeapon();
    updateWeaponMagic();

}


/* ==============================
   Dual-wield randomizer
   ============================== */


function updateDualWield() {

    const weapon = character.primaryWeapon;

    const skyrim = isSkyrimCampaign();


    enableButton(

        "roll-dual-wield",

        Boolean(weapon?.dual)

    );


    // No primary equipment selected.

    if (!weapon) {

        display("dual-wield-result", "—");
        display("dual-wield-details", "");

    }


    // Two-handed or ranged equipment.

    else if (!weapon.dual) {

        display(
            "dual-wield-result",
            "Not Applicable"
        );

        display(

            "dual-wield-details",

            skyrim
                ? "Requires both hands."
                : "Weapon is not eligible for dual wielding."

        );

    }


    // Awaiting the coin flip.

    else if (character.dualWield === null) {

        display(
            "dual-wield-result",
            "Ready to Roll"
        );

        display(
            "dual-wield-details",
            "50% chance"
        );

    }


    // Secondary equipment granted.

    else if (character.dualWield) {

        display("dual-wield-result", "Yes");

        display(

            "dual-wield-details",

            skyrim
                ? "Secondary hand unlocked"
                : "Two weapons"

        );

    }


    // Secondary equipment not granted.

    else {

        display("dual-wield-result", "No");

        display(

            "dual-wield-details",

            skyrim
                ? "Secondary hand empty"
                : "Single weapon"

        );

    }

}
function rollDualWield() {

    if (!character.primaryWeapon?.dual) {
        return;
    }

    // Determine whether the character gets a second weapon.
    character.dualWield = coinFlip();

    // Clear the previous secondary weapon and its magic.
    character.secondaryWeapon = null;
    character.secondaryMagic = null;

    updateDualWield();
    updateSecondaryWeapon();
    updateWeaponMagic();
}


/* ==============================
   Secondary weapon randomizer
   ============================== */


function updateSecondaryWeapon() {

    const skyrim = isSkyrimCampaign();


    enableButton(

        "roll-secondary-weapon",

        character.dualWield === true &&
        getSecondaryEquipmentPool().length > 0

    );


    if (!character.primaryWeapon) {

        display(
            "secondary-weapon-result",
            "—"
        );

    }


    else if (

        !character.primaryWeapon.dual ||
        character.dualWield === false

    ) {

        display(
            "secondary-weapon-result",
            "Not Applicable"
        );

    }


    else if (character.dualWield === null) {

        display(

            "secondary-weapon-result",

            skyrim
                ? "Awaiting Coin Flip"
                : "Awaiting Dual Wield"

        );

    }


    else {

        display(

            "secondary-weapon-result",

            character.secondaryWeapon?.name ||
            "Ready to Roll"

        );

    }

}



function rollSecondaryWeapon() {

    if (character.dualWield !== true) {
        return;
    }


    const pool = getSecondaryEquipmentPool();

    if (pool.length === 0) {
        return;
    }


    // Skyrim's special unarmed equipment rule.

    if (

        isSkyrimCampaign() &&

        character.primaryWeapon?.secondaryRule === "shield"

    ) {

        const spells = getEquippableSpells();


        // Equal chance of receiving a shield
        // or a randomly selected known spell.

        if (spells.length > 0 && coinFlip()) {

            character.secondaryWeapon =
                randomItem(spells);

        } else {

            character.secondaryWeapon =
                SKYRIM_SHIELD;

        }

    }


    // Standard equipment randomization.

    else {

        character.secondaryWeapon = randomItem(pool);

    }


    // Clear only the secondary enchantment.

    character.secondaryMagic = null;


    updateSecondaryWeapon();
    updateWeaponMagic();

}


/* ==============================
   Weapon magic randomizers
   ============================== */

// Determine whether a weapon can possess magic.
function canWeaponHaveMagic(weapon) {

    return Boolean(
        weapon &&
        (
            weapon.magic === "always" ||
            weapon.magic === "chance"
        )
    );
}

// Independently determine a weapon's magic.

function generateWeaponMagic(weapon) {

    if (!canWeaponHaveMagic(weapon)) {
        return null;
    }


    // Skyrim staffs always possess magic.

    if (isSkyrimCampaign()) {

        return randomItem(
            SKYRIM_STAFF_MAGIC
        ).name;

    }


    // Original D&D staff coin flip.

    if (

        weapon.magic === "chance" &&
        !coinFlip()

    ) {

        return "Non-magical";

    }


    // Original D&D magical weapon pool.

    return randomItem(MAGIC);

}

// Display an individual weapon's magic status.

function updateIndividualWeaponMagic(

    weapon,
    magic,
    prefix

) {

    const skyrim = isSkyrimCampaign();


    display(

        `${prefix}-magic-weapon`,

        weapon?.name || "—"

    );


    enableButton(

        `roll-${prefix}-magic`,

        canWeaponHaveMagic(weapon)

    );


    // No equipment selected.

    if (!weapon) {

        display(
            `${prefix}-magic-result`,
            "—"
        );

    }


    // Equipment does not require an enchantment.

    else if (!canWeaponHaveMagic(weapon)) {

        display(

            `${prefix}-magic-result`,

            skyrim
                ? "Not Applicable"
                : "Non-magical"

        );

    }


    // Magical weapon awaiting its enchantment.

    else {

        display(

            `${prefix}-magic-result`,

            magic || "Ready to Roll"

        );

    }

}

// Update both weapon magic sections.
function updateWeaponMagic() {

    updateIndividualWeaponMagic(
        character.primaryWeapon,
        character.primaryMagic,
        "primary"
    );

    updateIndividualWeaponMagic(
        character.secondaryWeapon,
        character.secondaryMagic,
        "secondary"
    );

    enableButton(
        "roll-weapon-magic",
        canWeaponHaveMagic(character.primaryWeapon) ||
        canWeaponHaveMagic(character.secondaryWeapon)
    );
}

// Roll primary weapon magic independently.
function rollPrimaryMagic() {

    if (!canWeaponHaveMagic(character.primaryWeapon)) {
        return;
    }

    character.primaryMagic = generateWeaponMagic(
        character.primaryWeapon
    );

    updateWeaponMagic();
}

// Roll secondary weapon magic independently.
function rollSecondaryMagic() {

    if (!canWeaponHaveMagic(character.secondaryWeapon)) {
        return;
    }

    character.secondaryMagic = generateWeaponMagic(
        character.secondaryWeapon
    );

    updateWeaponMagic();
}

// Roll magic for both weapons.
function rollWeaponMagic() {

    rollPrimaryMagic();
    rollSecondaryMagic();
}


/* ==============================
   Randomize all categories
   ============================== */


function randomizeAll() {

    rollRace();

    // Skyrim selects a Guardian Stone before its class.

    if (isSkyrimCampaign()) {
        rollGuardianStone();
    }

rollClass();
rollClassMagic();


// Skyrim determines faction affiliation
// before selecting starting armor.

if (isSkyrimCampaign()) {

    rollFaction();
    rollSupernatural();

}

rollArmor();

    rollWeapon();
    rollDualWield();
    rollSecondaryWeapon();

    rollWeaponMagic();

    // Generate and assign all six ability scores.
    if (typeof randomizeAllAbilities === "function") {
        randomizeAllAbilities();
    }
}


/* ==============================
   Reset character
   ============================== */


function resetAll() {

    // Clear all character data.
    Object.keys(character).forEach(key => {
        character[key] = null;
    });

// Reset race information and passive traits.

if (typeof TavernMode !== "undefined") {

    renderRace();

} else {

    display("race-result", "—");
    display("race-bonuses", "");

}    // Reset Guardian Stone and class information.

renderGuardianStone();
renderClass();

// Reset faction and supernatural information.

renderFaction();

// Reset armor and its eligibility information.

renderArmor();    display("weapon-result", "—");

    // Reset dependent character sections.
    updateClassMagic();
    updateDualWield();
    updateSecondaryWeapon();
    updateWeaponMagic();

    // Reset the ability score roller.
    if (typeof resetAbilityScores === "function") {
        resetAbilityScores();
    }
}


/* ==============================
   Campaign Equipment Terminology
   ============================== */

// Update a panel heading using its result element.

function setEquipmentPanelHeading(resultId, title) {

    const result = document.getElementById(resultId);

    if (!result) {
        return;
    }


    const grid = document.querySelector(
        ".character-grid"
    );

    if (!grid) {
        return;
    }


    const panel = Array.from(grid.children).find(
        element => element.contains(result)
    );

    const heading = panel?.querySelector("h2");

    if (heading) {

        heading.textContent = title;

    }

}


// Update a button label without replacing its listener.

function setEquipmentButtonLabel(id, label) {

    const button = document.getElementById(id);

    if (button) {

        button.textContent = label;

    }

}


// Apply the active campaign's terminology.


// Apply campaign-specific numbering and terminology.

function renderEquipmentLabels() {

    const skyrim = isSkyrimCampaign();

    const headings = [

        ["race-result", "01 — Race", "01 — Race"],

        ["guardian-stone-result", "02 — Guardian Stone", "Guardian Stone"],

        ["class-result", "03 — Class", "02 — Class"],

        ["class-magic-result", "04 — Class Magic", "03 — Class Magic"],

        ["faction-result", "05 — Faction", "Faction"],

        ["armor-result", "06 — Armor", "04 — Armor"],

        ["weapon-result", "07 — Primary Hand", "05 — Primary Weapon"],

        ["dual-wield-result", "08 — Secondary Equipment", "06 — Dual Wield"],

        ["secondary-weapon-result", "09 — Secondary Hand", "07 — Secondary Weapon"],

        ["primary-magic-result", "10 — Staff Enchantments", "08 — Weapon Magic"]

    ];


    // Update all character creation panel headings.

    headings.forEach(([id, skyrimLabel, dndLabel]) => {

        setEquipmentPanelHeading(
            id,
            skyrim ? skyrimLabel : dndLabel
        );

    });


    // Update the ability score heading.

    const abilityHeading = document.querySelector(
        ".ability-section h2"
    );

    if (abilityHeading) {

        abilityHeading.textContent = skyrim
            ? "11 — Ability Scores"
            : "09 — Ability Scores";

    }


    // Update the character summary heading.

    const summaryHeading = document.querySelector(
        "#character-summary h2"
    );

    if (summaryHeading) {

        summaryHeading.textContent = skyrim
            ? "12 — Character Summary"
            : "10 — Character Summary";

    }


    // Update primary and secondary equipment buttons.

    setEquipmentButtonLabel(
        "roll-weapon",
        skyrim ? "Roll Primary Hand" : "Roll Primary Weapon"
    );

    setEquipmentButtonLabel(
        "roll-dual-wield",
        skyrim ? "Flip the Septim" : "Roll Dual Wield"
    );

    setEquipmentButtonLabel(
        "roll-secondary-weapon",
        skyrim ? "Roll Secondary Hand" : "Roll Secondary Weapon"
    );


    // Standardize the Skyrim-specific roll buttons.

    setEquipmentButtonLabel(
        "roll-guardian-stone",
        "Roll Stone"
    );

    setEquipmentButtonLabel(
        "roll-faction",
        "Roll Faction"
    );


    // Update the inner enchantment card headings.

    const primaryCardHeading = document
        .getElementById("primary-magic-result")
        ?.closest(".weapon-magic-card")
        ?.querySelector("h3");

    const secondaryCardHeading = document
        .getElementById("secondary-magic-result")
        ?.closest(".weapon-magic-card")
        ?.querySelector("h3");

    if (primaryCardHeading) {

        primaryCardHeading.textContent = skyrim
            ? "Primary Hand"
            : "Primary Weapon";

    }

    if (secondaryCardHeading) {

        secondaryCardHeading.textContent = skyrim
            ? "Secondary Hand"
            : "Secondary Weapon";

    }


    // Update the enchantment buttons.

    setEquipmentButtonLabel(
        "roll-primary-magic",
        skyrim ? "Roll Enchantment" : "Roll Magic"
    );

    setEquipmentButtonLabel(
        "roll-secondary-magic",
        skyrim ? "Roll Enchantment" : "Roll Magic"
    );

    setEquipmentButtonLabel(
        "roll-weapon-magic",
        skyrim
            ? "Roll All Enchantments"
            : "Roll All Weapon Magic"
    );

}

/* ==============================
   Button event listeners
   ============================== */

const buttonActions = {
    "roll-race": rollRace,
    "roll-class": rollClass,
    "roll-class-magic": rollClassMagic,
    "roll-armor": rollArmor,
    "roll-weapon": rollWeapon,
    "roll-dual-wield": rollDualWield,
    "roll-secondary-weapon": rollSecondaryWeapon,
    "roll-primary-magic": rollPrimaryMagic,
    "roll-secondary-magic": rollSecondaryMagic,
    "roll-weapon-magic": rollWeaponMagic,
    "randomize-all": randomizeAll,
    "reset-all": resetAll
};

Object.entries(buttonActions).forEach(([id, action]) => {

    document.getElementById(id)
        .addEventListener("click", action);

});

// Initialize the webpage.
resetAll();
