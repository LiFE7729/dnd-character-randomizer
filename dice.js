
/* ==================================================
   THE ADVENTURER'S TAVERN
   3D Dice Engine
   ================================================== */


/* ==================================================
   01 — Dice face configuration
   ================================================== */

const DICE_3D_PIPS = {

    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]

};


// Rotation required to display each face.

const DICE_3D_ORIENTATIONS = {

    1: [0, 0],
    2: [-90, 0],
    3: [0, -90],
    4: [0, 90],
    5: [90, 0],
    6: [0, 180]

};


/* ==================================================
   02 — Calculate final cube orientation
   ================================================== */

function getDiceOrientation(value) {

    const [x, y] = DICE_3D_ORIENTATIONS[value];

    // Maintain a slight angle so the cube
    // retains its three-dimensional appearance.

    return `
        rotateX(-12deg)
        rotateY(15deg)
        rotateX(${x}deg)
        rotateY(${y}deg)
    `;

}


/* ==================================================
   03 — Construct a three-dimensional die
   ================================================== */

function create3DDie(element, value) {

    element.innerHTML = "";

    element.classList.add("die-3d");

    // Decorative shadow beneath the cube.

    const shadow = document.createElement("span");

    shadow.className = "dice-shadow";
    shadow.setAttribute("aria-hidden", "true");

    element.appendChild(shadow);


    // Construct the cube.

    const cube = document.createElement("span");

    cube.className = "dice-cube";
    cube.setAttribute("aria-hidden", "true");


    // Create all six faces.

    for (let faceValue = 1; faceValue <= 6; faceValue++) {

        const face = document.createElement("span");

        face.className = "dice-face";
        face.dataset.value = faceValue;

        const activePips = DICE_3D_PIPS[faceValue];


        // Create the nine possible pip positions.

        for (let i = 0; i < 9; i++) {

            const pip = document.createElement("span");

            pip.className = "dice-pip";

            if (activePips.includes(i)) {
                pip.classList.add("active");
            }

            face.appendChild(pip);

        }

        cube.appendChild(face);

    }

    element.appendChild(cube);

    set3DDieValue(element, value);

}


/* ==================================================
   04 — Display a specific dice value
   ================================================== */

function set3DDieValue(element, value) {

    const cube = element.querySelector(".dice-cube");

    cube.style.transform = getDiceOrientation(value);

    element.setAttribute(
        "aria-label",
        `Die showing ${value}`
    );

}


/* ==================================================
   05 — Animate an individual die
   ================================================== */

async function animate3DDie(element, value, index) {

    const cube = element.querySelector(".dice-cube");
    const shadow = element.querySelector(".dice-shadow");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    // Skip animation when reduced motion is enabled
    // or the browser lacks animation support.

    if (reducedMotion || typeof cube.animate !== "function") {

        set3DDieValue(element, value);
        return;

    }


    // Give each die a slightly different roll.

    const direction = Math.random() < 0.5 ? -1 : 1;

    const duration = 1000 + index * 145;

    const [x, y] = DICE_3D_ORIENTATIONS[value];

    const spinX = direction * 720;
    const spinY = 720;
    const spinZ = direction * 360;


    // Animate tumbling, bouncing and settling.

    const animation = cube.animate(

        [

            {
                transform: cube.style.transform,
                offset: 0
            },

            {
                transform: `
                    translateY(-30px)
                    rotateX(${direction * 240}deg)
                    rotateY(180deg)
                    rotateZ(${direction * 90}deg)
                `,
                offset: 0.28
            },

            {
                transform: `
                    translateY(0px)
                    rotateX(${direction * 540}deg)
                    rotateY(420deg)
                    rotateZ(${direction * 180}deg)
                `,
                offset: 0.62
            },

            {
                transform: `
                    translateY(-9px)
                    rotateX(-12deg)
                    rotateY(15deg)
                    rotateX(${x + spinX + 25}deg)
                    rotateY(${y + spinY}deg)
                    rotateZ(${spinZ}deg)
                `,
                offset: 0.83
            },

            {
                transform: `
                    translateY(0px)
                    rotateX(-12deg)
                    rotateY(15deg)
                    rotateX(${x + spinX}deg)
                    rotateY(${y + spinY}deg)
                    rotateZ(${spinZ}deg)
                `,
                offset: 1
            }

        ],

        {
            duration: duration,
            easing: "ease-out",
            fill: "forwards"
        }

    );


    // Simulate the changing shadow as the die bounces.

    const shadowAnimation = shadow.animate(

        [

            { transform: "scale(1)", opacity: 1 },

            { transform: "scale(0.65)", opacity: 0.4 },

            { transform: "scale(1)", opacity: 1 },

            { transform: "scale(0.85)", opacity: 0.7 },

            { transform: "scale(1)", opacity: 1 }

        ],

        {
            duration: duration,
            easing: "ease-out"
        }

    );


    // Wait for the die to finish rolling.

    try {

        await animation.finished;

        set3DDieValue(element, value);

    } catch (error) {

        // A reset may cancel an active animation.
        // The ability score system handles the reset.

    } finally {

        animation.cancel();
        shadowAnimation.cancel();

    }

}


/* ==================================================
   06 — Cancel active dice animations
   ================================================== */

function cancel3DDiceAnimations() {

    const area = document.getElementById("dice-area");

    if (!area) {
        return;
    }

    area.querySelectorAll(
        ".dice-cube, .dice-shadow"
    ).forEach(element => {

        if (typeof element.getAnimations === "function") {

            element.getAnimations().forEach(animation => {

                animation.cancel();

            });

        }

    });

}
