
/* =========================================
   THE ADVENTURER'S TAVERN
   Version 2.0
   Independent Campaign States
   Character, Ability Scores and Toolkit
   ========================================= */

const TavernCharacterState = (() => {

    /* =====================================
       State Storage
       ===================================== */

    const states = {
        dnd: null,
        skyrim: null
    };


    /* Create an independent copy of state data.
       Prevent shared arrays and object references. */

    function cloneState(value) {

        return JSON.parse(
            JSON.stringify(value)
        );

    }


    /* =====================================
       Capture Campaign Progress
       ===================================== */

    function captureState() {

        const savedAbilities = cloneState(
            abilityState
        );


        /* An interrupted roll must not leave
           the restored dice tray locked. */

        savedAbilities.rolling = false;


        /* Capture all campaign-specific systems. */

        return {

            character: cloneState(character),

            abilities: savedAbilities,

            pouch: cloneState(pouchState.dice),

            coin: captureCoinState()

        };

    }


    /* =====================================
       Save Campaign State
       ===================================== */

    function saveState(mode) {

        states[mode] = captureState();

    }


    /* =====================================
       Restore Character Interface
       ===================================== */

    function refreshInterface() {

        /* Race and racial bonuses */

        display(
            "race-result",
            character.race?.name || "—"
        );

        const bonuses = Object.entries(
            character.race?.bonuses || {}
        )

        .map(([ability, value]) => {

            return `${ability} ${
                value > 0 ? "+" : ""
            }${value}`;

        })

        .join(" | ");

        display("race-bonuses", bonuses);


        /* Class */

        display(
            "class-result",
            character.class?.name || "—"
        );


        /* Armor */

        display(
            "armor-result",
            character.armor || "—"
        );


        /* Primary weapon */

        display(
            "weapon-result",
            character.primaryWeapon?.name || "—"
        );


        /* Dependent character sections */

        updateClassMagic();
        updateDualWield();
        updateSecondaryWeapon();
        updateWeaponMagic();


        /* Ability score interface */

        renderDice();
        updateDiceControls();
        renderAbilityScores();


        /* Live character summary */

        renderCharacterSummary();

    }


    /* =====================================
       Restore Campaign State
       ===================================== */

    function restoreState(mode) {

        /* Invalidate unfinished ability rolls
           before replacing the active state. */

        animationVersion++;

        cancel3DDiceAnimations();


        /* Restore independent Toolkit results.

           An unused campaign receives an empty
           Dice Pouch and the original coin state. */

        restorePouchState(
            states[mode]?.pouch ?? []
        );

        restoreCoinState(
            states[mode]?.coin
        );


        /* A previously unused campaign begins
           with a completely blank character. */

        if (!states[mode]) {

            resetAll();

            renderCharacterSummary();

            return;

        }


        /* Copy saved data before restoring it.
           The stored snapshot remains independent. */

        const saved = cloneState(
            states[mode]
        );


        /* Preserve the existing character object
           so all current systems remain compatible. */

        Object.keys(character).forEach(key => {

            delete character[key];

        });

        Object.assign(
            character,
            saved.character
        );


        /* Restore ability score progress. */

        Object.assign(
            abilityState,
            saved.abilities
        );

        abilityState.rolling = false;


        /* Rebuild the visible interface. */

        refreshInterface();

    }


    /* =====================================
       Campaign Mode Change
       ===================================== */

    function handleModeChange(event) {

        const {
            previousMode,
            mode
        } = event.detail;


        /* Save the campaign being left. */

        saveState(previousMode);


        /* Restore the campaign being entered. */

        restoreState(mode);

    }


    /* =====================================
       Initialization
       ===================================== */

    saveState(
        TavernMode.getMode()
    );


    document.addEventListener(

        "tavern:modechange",

        handleModeChange

    );


    /* =====================================
       Public State Helpers
       ===================================== */

    return Object.freeze({

        saveState,
        restoreState

    });

})();
