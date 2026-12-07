/* =========================================
   THE COIN OF FATE
   Version 1.1
   ========================================= */

const coinToggle = document.getElementById("coin-toggle");
const coinPanel = document.getElementById("coin-panel");
const coinFlight = document.getElementById("coin-flight");
const coinTilt = document.getElementById("coin-tilt");
const coinBody = document.getElementById("coin-body");
const coinShadow = document.getElementById("coin-shadow");
const coinResult = document.getElementById("coin-result");
const coinFlipButton = document.getElementById("flip-coin");

let coinFlipping = false;
let coinAngle = 0;


/* =========================================
   Open and Close Interface
   ========================================= */

function toggleCoinPanel() {

    const opening = coinPanel.hidden;

    coinPanel.hidden = !opening;

    coinToggle.setAttribute(
        "aria-expanded",
        String(opening)
    );

    if (opening) {
        coinFlipButton.focus();
    }

}

coinToggle.addEventListener("click", toggleCoinPanel);

/* Allow Escape to close the coin interface */
document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" && !coinPanel.hidden) {

        coinPanel.hidden = true;

        coinToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        coinToggle.focus();

    }

});


/* =========================================
   Coin Flipping Animation
   ========================================= */

async function flipFateCoin() {

    /* Prevent overlapping flips */
    if (coinFlipping) {
        return;
    }

    coinFlipping = true;
    coinFlipButton.disabled = true;

    coinResult.textContent = "Flipping...";

    /* Determine the outcome independently */
    const tails = Math.random() < 0.5;

    const finalAngle = tails ? 180 : 0;

    /* Randomize the diagonal direction */
    const direction = Math.random() < 0.5 ? -1 : 1;

    const tilt = direction * (
        17 + Math.random() * 9
    );

    /* Determine starting and landing angles */
    const startAngle = coinAngle;

    const targetAngle =
        startAngle +
        1800 +
        ((finalAngle - startAngle + 360) % 360);

    /* Animation timing */
    const duration = 1800;
    const impactOffset = 0.72;

    /* Angle immediately before corner impact */
    const impactAngle = targetAngle - 32;

    /* Respect system accessibility settings */
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const animations = [];

    try {

        if (
            !reducedMotion &&
            typeof coinBody.animate === "function"
        ) {

            /* -----------------------------
               1. Vertical flight and gravity
               ----------------------------- */

            animations.push(

                coinFlight.animate([

                    {
                        transform: "translateY(0px)",
                        offset: 0,
                        easing: "cubic-bezier(0.2, 0.6, 0.4, 1)"
                    },

                    {
                        transform: "translateY(-128px)",
                        offset: 0.36,
                        easing: "cubic-bezier(0.6, 0, 0.8, 0.4)"
                    },

                    /* First corner impact */
                    {
                        transform: "translateY(-16px)",
                        offset: impactOffset,
                        easing: "ease-out"
                    },

                    /* Uneven rebound */
                    {
                        transform: "translateY(-28px)",
                        offset: 0.79,
                        easing: "ease-in"
                    },

                    {
                        transform: "translateY(-7px)",
                        offset: 0.87,
                        easing: "ease-out"
                    },

                    /* Smaller secondary bounce */
                    {
                        transform: "translateY(-10px)",
                        offset: 0.91,
                        easing: "ease-in"
                    },

                    {
                        transform: "translateY(0px)",
                        offset: 0.97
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


            /* -----------------------------
               2. Diagonal tilt and settling
               ----------------------------- */

            animations.push(

                coinTilt.animate([

                    {
                        transform: "rotateZ(0deg) rotateY(0deg)",
                        offset: 0
                    },

                    {
                        transform:
                            `rotateZ(${tilt}deg) ` +
                            `rotateY(${tilt * 0.6}deg)`,

                        offset: 0.12
                    },

                    {
                        transform:
                            `rotateZ(${tilt}deg) ` +
                            `rotateY(${tilt * 0.6}deg)`,

                        offset: impactOffset,
                        easing: "ease-out"
                    },

                    /* Rebound from the first corner */
                    {
                        transform:
                            `rotateZ(${-tilt * 0.5}deg) ` +
                            `rotateY(${-tilt * 0.35}deg)`,

                        offset: 0.79,
                        easing: "ease-in"
                    },

                    {
                        transform:
                            `rotateZ(${-tilt * 0.3}deg) ` +
                            `rotateY(${-tilt * 0.22}deg)`,

                        offset: 0.87
                    },

                    {
                        transform:
                            `rotateZ(${tilt * 0.15}deg) ` +
                            `rotateY(${tilt * 0.12}deg)`,

                        offset: 0.91
                    },

                    /* Settle into natural alignment */
                    {
                        transform: "rotateZ(0deg) rotateY(0deg)",
                        offset: 1
                    }

                ], {

                    duration: duration,
                    easing: "linear",
                    fill: "forwards"

                })

            );


            /* -----------------------------
               3. Constant-speed rotation
               ----------------------------- */

            animations.push(

                coinBody.animate([

                    {
                        transform: `rotateX(${startAngle}deg)`,
                        offset: 0,

                        /* No acceleration between faces */
                        easing: "linear"
                    },

                    {
                        transform: `rotateX(${impactAngle}deg)`,
                        offset: impactOffset,
                        easing: "ease-out"
                    },

                    /* Rotation continues after impact */
                    {
                        transform:
                            `rotateX(${targetAngle - 12}deg)`,

                        offset: 0.79,
                        easing: "ease-in"
                    },

                    {
                        transform:
                            `rotateX(${targetAngle + 9}deg)`,

                        offset: 0.87,
                        easing: "ease-out"
                    },

                    {
                        transform:
                            `rotateX(${targetAngle + 4}deg)`,

                        offset: 0.91
                    },

                    {
                        transform:
                            `rotateX(${targetAngle - 2}deg)`,

                        offset: 0.97
                    },

                    {
                        transform: `rotateX(${targetAngle}deg)`,
                        offset: 1
                    }

                ], {

                    duration: duration,
                    easing: "linear",
                    fill: "forwards"

                })

            );


            /* -----------------------------
               4. Dynamic shadow
               ----------------------------- */

            animations.push(

                coinShadow.animate([

                    {
                        transform: "scale(1)",
                        opacity: 1,
                        offset: 0
                    },

                    {
                        transform: "scale(0.5)",
                        opacity: 0.25,
                        offset: 0.36
                    },

                    {
                        transform: "scale(0.96)",
                        opacity: 0.95,
                        offset: impactOffset
                    },

                    {
                        transform: "scale(0.8)",
                        opacity: 0.65,
                        offset: 0.79
                    },

                    {
                        transform: "scale(0.98)",
                        opacity: 0.95,
                        offset: 0.87
                    },

                    {
                        transform: "scale(0.92)",
                        opacity: 0.85,
                        offset: 0.91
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

            /* Wait for every animation to finish */
            await Promise.all(
                animations.map(animation => animation.finished)
            );

        }

    } catch (error) {

        /* Preserve the outcome if animation is interrupted */
        console.warn("Coin animation interrupted.", error);

    } finally {

        /* Establish the final resting position */
        coinAngle = finalAngle;

        coinFlight.style.transform = "translateY(0px)";

        coinTilt.style.transform =
            "rotateZ(0deg) rotateY(0deg)";

        coinBody.style.transform =
            `rotateX(${coinAngle}deg)`;

        coinShadow.style.transform = "scale(1)";
        coinShadow.style.opacity = "1";

        /* Remove completed animation effects */
        animations.forEach(animation => animation.cancel());

        /* Reveal the result */
        coinResult.textContent = tails ? "Tails" : "Heads";

        coinFlipping = false;
        coinFlipButton.disabled = false;

    }

}


/* =========================================
   Event Listener
   ========================================= */

coinFlipButton.addEventListener("click", flipFateCoin);
