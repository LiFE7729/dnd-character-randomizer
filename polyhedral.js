
/* =========================================
   POLYHEDRAL DICE ENGINE
   Version 1.3
   ========================================= */

const PolyhedralDice = (() => {

    /* =====================================
       Vector and Matrix Utilities
       ===================================== */

    const dot = (a, b) =>
        a.reduce((sum, value, i) => sum + value * b[i], 0);

    const cross = (a, b) => [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
    ];

    const normalize = vector => {

        const length = Math.hypot(...vector);

        return vector.map(value => value / length);

    };

    const subtract = (a, b) =>
        a.map((value, i) => value - b[i]);

    const transpose = matrix =>
        matrix[0].map((_, i) => matrix.map(row => row[i]));

    function multiply(a, b) {

        return a.map(row =>

            [0, 1, 2].map(column =>

                row.reduce(
                    (sum, value, i) =>
                        sum + value * b[i][column],
                    0
                )

            )

        );

    }

    function axisRotation(axis, angle) {

        const [x, y, z] = normalize(axis);

        const c = Math.cos(angle);
        const s = Math.sin(angle);
        const u = 1 - c;

        return [

            [
                c + x*x*u,
                x*y*u - z*s,
                x*z*u + y*s
            ],

            [
                y*x*u + z*s,
                c + y*y*u,
                y*z*u - x*s
            ],

            [
                z*x*u - y*s,
                z*y*u + x*s,
                c + z*z*u
            ]

        ];

    }


    /* =====================================
       D20 Geometry — Icosahedron
       ===================================== */

    const phi = (1 + Math.sqrt(5)) / 2;

    const vertices = [

        [-1, phi, 0],
        [1, phi, 0],
        [-1, -phi, 0],
        [1, -phi, 0],

        [0, -1, phi],
        [0, 1, phi],
        [0, -1, -phi],
        [0, 1, -phi],

        [phi, 0, -1],
        [phi, 0, 1],
        [-phi, 0, -1],
        [-phi, 0, 1]

    ].map(normalize);


    const faces = [

        [0, 11, 5],
        [0, 5, 1],
        [0, 1, 7],
        [0, 7, 10],
        [0, 10, 11],

        [1, 5, 9],
        [5, 11, 4],
        [11, 10, 2],
        [10, 7, 6],
        [7, 1, 8],

        [3, 9, 4],
        [3, 4, 2],
        [3, 2, 6],
        [3, 6, 8],
        [3, 8, 9],

        [4, 9, 5],
        [2, 4, 11],
        [6, 2, 10],
        [8, 6, 7],
        [9, 8, 1]

    ];


    /* Calculate face centers and normals */

    const centers = faces.map(face =>

        [0, 1, 2].map(axis =>

            face.reduce(
                (sum, index) =>
                    sum + vertices[index][axis],
                0
            ) / face.length

        )

    );

    const normals = centers.map(normalize);


    /* Assign numbers to opposite faces.
       Opposing D20 faces sum to 21. */

    const labels = Array(20).fill(0);

    let nextLabel = 1;

    for (let i = 0; i < 20; i++) {

        if (labels[i]) {
            continue;
        }

        const opposite = normals.findIndex(normal =>

            dot(normal, normals[i]) < -0.999

        );

        labels[i] = nextLabel;
        labels[opposite] = 21 - nextLabel;

        nextLabel++;

    }


    /* Precalculate face coordinate systems */

    const faceUp = faces.map((face, i) =>

        normalize(
            subtract(vertices[face[0]], centers[i])
        )

    );

    const faceRight = faceUp.map((up, i) =>

        normalize(cross(up, normals[i]))

    );


    /* =====================================
       Landing Orientation
       ===================================== */

    function landing(value) {

        const index = labels.indexOf(value);

        return [

            faceRight[index],
            faceUp[index],
            normals[index]

        ];

    }


    /* =====================================
       Ivory Material and Lighting
       ===================================== */

    const lightDirection = normalize([
        -0.5, 0.8, 1
    ]);

    const ivoryLight = [255, 244, 219];
    const ivoryDark = [185, 155, 108];

    function getFaceColor(normal) {

        const light = Math.max(
            0,
            dot(normal, lightDirection)
        );

        const color = ivoryDark.map((value, i) =>

            Math.round(
                value + (ivoryLight[i] - value) * light
            )

        );

        return `rgb(${color.join(",")})`;

    }


    /* =====================================
       Canvas Rendering
       ===================================== */

    function draw(canvas, matrix, height = 0) {

        const ctx = canvas.getContext("2d");

        if (!ctx) {
            return;
        }

        const width = canvas.width;
        const heightPx = canvas.height;

        const scale = width * 0.34;

        const cx = width / 2;
        const cy = heightPx * 0.62 - height;

        ctx.clearRect(0, 0, width, heightPx);


        /* Dynamic ground shadow */

        ctx.save();

        ctx.translate(cx, heightPx * 0.94);
        ctx.scale(1, 0.23);

        const shadowRadius =
            width * 0.36 - height * 0.25;

        const shadow = ctx.createRadialGradient(
            0, 0, 0,
            0, 0, shadowRadius
        );

        shadow.addColorStop(
            0,
            `rgba(0,0,0,${
                Math.max(0.15, 0.55 - height * 0.006)
            })`
        );

        shadow.addColorStop(1, "rgba(0,0,0,0)");

        ctx.fillStyle = shadow;

        ctx.beginPath();
        ctx.arc(0, 0, shadowRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();


        /* Transform and project 3D vertices */

        const transform = vector =>
            matrix.map(row => dot(row, vector));

        function project(vector) {

            const p = transform(vector);

            const perspective = 5 / (5 - p[2]);

            return [

                cx + p[0] * scale * perspective,
                cy - p[1] * scale * perspective,
                p[2]

            ];

        }

        const projected = vertices.map(project);


        /* Determine which faces are visible */

        const visible = faces.map((face, index) => ({

            face: face,
            index: index,
            normal: transform(normals[index]),
            depth: transform(centers[index])[2]

        }))

        .filter(item =>

            item.normal[2] > item.depth / 5

        )

        .sort((a, b) => a.depth - b.depth);


        /* Render visible faces */

        visible.forEach(item => {

            const points = item.face.map(
                index => projected[index]
            );

            ctx.beginPath();

            points.forEach((point, i) => {

                if (i === 0) {
                    ctx.moveTo(point[0], point[1]);
                } else {
                    ctx.lineTo(point[0], point[1]);
                }

            });

            ctx.closePath();

            ctx.fillStyle = getFaceColor(item.normal);
            ctx.fill();

            ctx.strokeStyle = "#b69a6c";
            ctx.lineWidth = width * 0.005;
            ctx.stroke();


            /* Draw the number on its physical face */

            const index = item.index;

            const center = centers[index];
            const right = faceRight[index];
            const up = faceUp[index];

            const p = project(center);

            const pr = project(
                center.map(
                    (value, i) => value + right[i] * 0.1
                )
            );

            const pu = project(
                center.map(
                    (value, i) => value + up[i] * 0.1
                )
            );

            ctx.save();

            ctx.clip();

            ctx.transform(

                (pr[0] - p[0]) / 10,
                (pr[1] - p[1]) / 10,

                -(pu[0] - p[0]) / 10,
                -(pu[1] - p[1]) / 10,

                p[0],
                p[1]

            );

            const value = labels[index];

            ctx.fillStyle = "#38271b";

            ctx.font = value >= 10
                ? "bold 29px Georgia, serif"
                : "bold 34px Georgia, serif";

            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            ctx.fillText(value, 0, 0);


            /* Distinguish six from nine */

            if (value === 6 || value === 9) {

                ctx.fillRect(-8, 17, 16, 2);

            }

            ctx.restore();

        });

    }


    /* =====================================
       Construct a D20
       ===================================== */

    function createD20(value = 20) {

        const canvas = document.createElement("canvas");

        canvas.width = 240;
        canvas.height = 280;

        canvas.className = "pouch-polyhedral";

        canvas.setAttribute("aria-hidden", "true");

        canvas.dieOrientation = landing(value);

        draw(canvas, canvas.dieOrientation);

        return canvas;

    }


    /* =====================================
       Animate a D20
       ===================================== */

    function animateD20(canvas, value, index = 0) {

        const end = landing(value);

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (reducedMotion) {

            canvas.dieOrientation = end;

            draw(canvas, end);

            return Promise.resolve();

        }

        const start = canvas.dieOrientation || landing(20);

        const relative = multiply(
            start,
            transpose(end)
        );

        const trace =
            relative[0][0] +
            relative[1][1] +
            relative[2][2];

        const theta = Math.acos(
            Math.max(-1, Math.min(1, (trace - 1) / 2))
        );

        let correction = [

            relative[2][1] - relative[1][2],
            relative[0][2] - relative[2][0],
            relative[1][0] - relative[0][1]

        ];


        /* Handle identical or opposite orientations */

        if (Math.hypot(...correction) < 0.00001) {

            if (theta < 0.00001) {

                correction = [1, 0, 0];

            } else {

                const diagonal = [0, 1, 2].map(i =>
                    Math.max(0, (relative[i][i] + 1) / 2)
                );

                const k = diagonal.indexOf(
                    Math.max(...diagonal)
                );

                correction = [0, 0, 0];

                correction[k] = Math.sqrt(diagonal[k]);

                for (let j = 0; j < 3; j++) {

                    if (j !== k) {

                        correction[j] =

                            (relative[k][j] + relative[j][k]) /
                            (4 * correction[k]);

                    }

                }

            }

        }

        const axis = normalize([

            0.7 + Math.random(),
            0.5 + Math.random(),
            0.25 + Math.random()

        ]);

        const direction = Math.random() < 0.5 ? -1 : 1;

        const duration =
            1000 + Math.random() * 180 + index * 25;

        const started = performance.now();


        /* Render each animation frame */

        return new Promise(resolve => {

            function tick(now) {

                const t = Math.min(
                    1,
                    (now - started) / duration
                );

                const progress =
                    1 - Math.pow(1 - t, 2);

                const spin = axisRotation(
                    axis,
                    direction * Math.PI * 6 * progress
                );

                const align = axisRotation(
                    correction,
                    theta * (1 - progress)
                );

                const matrix = multiply(
                    spin,
                    multiply(align, end)
                );


                /* Main bounce and smaller rebounds */

                let height;

                if (t < 0.73) {

                    height = 44 * Math.sin(
                        Math.PI * t / 0.73
                    );

                } else if (t < 0.90) {

                    height = 8 * Math.sin(
                        Math.PI * (t - 0.73) / 0.17
                    );

                } else {

                    height = 2 * Math.sin(
                        Math.PI * (t - 0.90) / 0.10
                    );

                }

                draw(
                    canvas,
                    matrix,
                    Math.max(0, height)
                );

                if (t < 1) {

                    requestAnimationFrame(tick);

                } else {

                    canvas.dieOrientation = end;

                    draw(canvas, end);

                    resolve();

                }

            }

            requestAnimationFrame(tick);

        });

    }


    /* =====================================
       Public Engine Functions
       ===================================== */

    return {

        createD20,
        animateD20

    };

})();
