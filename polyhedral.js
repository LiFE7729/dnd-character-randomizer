
/* =========================================
   POLYHEDRAL DICE ENGINE
   Version 1.3
   D4, D8, D10, D12 and D20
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

    const subtract = (a, b) =>
        a.map((value, i) => value - b[i]);

    const normalize = vector => {

        const length = Math.hypot(...vector);

        return vector.map(value => value / length);

    };

    const transpose = matrix =>
        matrix[0].map((_, i) => matrix.map(row => row[i]));

    const multiply = (a, b) =>
        a.map(row =>
            [0, 1, 2].map(column =>
                row.reduce(
                    (sum, value, i) =>
                        sum + value * b[i][column],
                    0
                )
            )
        );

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

    function centerOf(vertices, face) {

        return [0, 1, 2].map(axis =>
            face.reduce(
                (sum, index) =>
                    sum + vertices[index][axis],
                0
            ) / face.length
        );

    }


    /* =====================================
       Automatic Convex Face Construction
       ===================================== */

    function buildFaces(vertices) {

        const faces = [];
        const known = new Set();
        const epsilon = 0.00001;

        for (let a = 0; a < vertices.length - 2; a++) {

            for (let b = a + 1; b < vertices.length - 1; b++) {

                for (let c = b + 1; c < vertices.length; c++) {

                    let normal = cross(
                        subtract(vertices[b], vertices[a]),
                        subtract(vertices[c], vertices[a])
                    );

                    if (Math.hypot(...normal) < epsilon) {
                        continue;
                    }

                    normal = normalize(normal);

                    const distances = vertices.map(vertex =>
                        dot(
                            normal,
                            subtract(vertex, vertices[a])
                        )
                    );

                    /* A valid outer face cannot have
                       vertices on both sides. */

                    if (
                        distances.some(d => d > epsilon) &&
                        distances.some(d => d < -epsilon)
                    ) {
                        continue;
                    }

                    const face = [];

                    distances.forEach((distance, index) => {

                        if (Math.abs(distance) < epsilon) {
                            face.push(index);
                        }

                    });

                    const key = face.join(",");

                    if (known.has(key)) {
                        continue;
                    }

                    known.add(key);

                    const center = centerOf(vertices, face);

                    /* Ensure the normal points outward. */

                    if (dot(normal, center) < 0) {
                        normal = normal.map(value => -value);
                    }

                    const up = normalize(
                        subtract(vertices[face[0]], center)
                    );

                    const right = normalize(
                        cross(up, normal)
                    );

                    /* Arrange vertices around the face. */

                    face.sort((i, j) => {

                        const vi = subtract(vertices[i], center);
                        const vj = subtract(vertices[j], center);

                        const ai = Math.atan2(
                            dot(vi, up),
                            dot(vi, right)
                        );

                        const aj = Math.atan2(
                            dot(vj, up),
                            dot(vj, right)
                        );

                        return ai - aj;

                    });

                    faces.push({
                        indices: face,
                        center: center,
                        normal: normal,
                        up: up,
                        right: right
                    });

                }

            }

        }

        return faces;

    }


    /* =====================================
       Dice Geometry
       ===================================== */

    const phi = (1 + Math.sqrt(5)) / 2;

    /* D4 — Tetrahedron */

    const d4Vertices = [
        [1, 1, 1],
        [1, -1, -1],
        [-1, 1, -1],
        [-1, -1, 1]
    ];


    /* D8 — Octahedron */

    const d8Vertices = [
        [1, 0, 0],
        [-1, 0, 0],
        [0, 1, 0],
        [0, -1, 0],
        [0, 0, 1],
        [0, 0, -1]
    ];


    /* D10 — Pentagonal Trapezohedron

       Construct the dual of a regular
       pentagonal antiprism.
    */


/* D10 — Pentagonal Trapezohedron

   Compact tabletop proportions with
   broad shoulders and shorter points.
*/

function createD10Vertices() {

    const antiprism = [];

    const height = Math.sqrt(
        Math.sin(Math.PI / 5) ** 2 -
        Math.sin(Math.PI / 10) ** 2
    );

    for (let i = 0; i < 5; i++) {

        const angle = i * Math.PI * 2 / 5;

        antiprism.push([
            Math.cos(angle),
            Math.sin(angle),
            height
        ]);

        antiprism.push([
            Math.cos(angle + Math.PI / 5),
            Math.sin(angle + Math.PI / 5),
            -height
        ]);

    }

    /* Controls the pole-to-pole proportions.
       Lower values produce shorter points. */

    const polarScale = 0.68;

    /* Construct the dual solid while
       preserving all ten kite-shaped faces. */

    return buildFaces(antiprism).map(face => {

        const distance = dot(
            face.normal,
            face.center
        );

        return face.normal.map(
            (value, axis) =>
                (value / distance) *
                (axis === 2 ? polarScale : 1)
        );

    });

}

    /* D12 — Dodecahedron */

    function createD12Vertices() {

        const vertices = [];

        for (const x of [-1, 1]) {

            for (const y of [-1, 1]) {

                for (const z of [-1, 1]) {

                    vertices.push([x, y, z]);

                }

            }

        }

        for (const a of [-1, 1]) {

            for (const b of [-1, 1]) {

                vertices.push(
                    [0, a / phi, b * phi],
                    [a / phi, b * phi, 0],
                    [a * phi, 0, b / phi]
                );

            }

        }

        return vertices;

    }


    /* D20 — Icosahedron */

    const d20Vertices = [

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

    ];


    /* =====================================
       Build and Cache Dice Models
       ===================================== */

    function createModel(sides, rawVertices) {

        /* Scale the entire solid uniformly.
           This preserves its proportions. */

        const radius = Math.max(
            ...rawVertices.map(v => Math.hypot(...v))
        );

        const vertices = rawVertices.map(vertex =>
            vertex.map(value => value / radius)
        );

        const faces = buildFaces(vertices);

        if (faces.length !== sides) {

            throw new Error(
                `D${sides} geometry has ${faces.length} faces.`
            );

        }

        /* Assign permanent face numbers. */

        const labels = Array(sides).fill(0);

        let nextLabel = 1;

        for (let i = 0; i < faces.length; i++) {

            if (labels[i]) {
                continue;
            }

            const opposite = faces.findIndex(
                (face, index) =>
                    !labels[index] &&
                    index !== i &&
                    dot(face.normal, faces[i].normal) < -0.999
            );

            if (opposite !== -1) {

                labels[i] = nextLabel;
                labels[opposite] = sides + 1 - nextLabel;

                nextLabel++;

            }

        }

        /* D4 has no opposite parallel faces.
           Assign unused values sequentially. */

        const unused = Array.from(
            { length: sides },
            (_, i) => i + 1
        ).filter(value => !labels.includes(value));

        labels.forEach((value, index) => {

            if (!value) {
                labels[index] = unused.shift();
            }

        });

faces.forEach((face, index) => {

    face.value = labels[index];

    /* Align D10 numerals with the polar point
       of each kite-shaped face. */

    if (sides === 10) {

        const poleIndex = face.indices.reduce(
            (best, index) =>

                Math.abs(vertices[index][2]) >
                Math.abs(vertices[best][2])
                    ? index
                    : best
        );

        const poleDirection = subtract(
            vertices[poleIndex],
            face.center
        );

        const projection = dot(
            poleDirection,
            face.normal
        );

        /* Establish the upright direction
           along the surface of the face. */

        face.up = normalize(

            poleDirection.map(
                (component, axis) =>
                    component -
                    projection * face.normal[axis]
            )

        );

        face.right = normalize(
            cross(face.up, face.normal)
        );

    }

});

        return {
            sides: sides,
            vertices: vertices,
            faces: faces
        };

    }


const models = {

    4: createModel(4, d4Vertices),
    8: createModel(8, d8Vertices),
    10: createModel(10, createD10Vertices()),
    12: createModel(12, createD12Vertices()),
    20: createModel(20, d20Vertices)

};


/* =====================================
   D% — Percentile Tens Die
   ===================================== */

/* Reuse the approved D10 geometry while
   assigning independent face values. */

models.percentile = {

    ...models[10],

    faces: models[10].faces.map(face => ({

        ...face,

        value: (face.value % 10) * 10

    })),

    percentile: true

};

    /* =====================================
       Landing Orientation
       ===================================== */


function landing(model, value) {

    const face = model.faces.find(
        face => face.value === value
    );

    if (!face) {

        throw new Error(
            `Invalid D${model.sides} result: ${value}`
        );

    }

    /* Default face-forward orientation */

    let orientation = [
        face.right,
        face.up,
        face.normal
    ];


    /* =====================================
       D8 — Broad triangular front face
       ===================================== */

    if (model.sides === 8) {

        const tilt = axisRotation(
            [1, 0, 0],
            -12 * Math.PI / 180
        );

        orientation = multiply(
            tilt,
            orientation
        );

    }


    /* =====================================
       D10 — Upright kite-shaped front face
       ===================================== */

    if (model.sides === 10) {

        /* Identify the polar vertex belonging
           to the selected kite-shaped face. */

        const poleIndex = face.indices.reduce(
            (best, index) =>

                Math.abs(model.vertices[index][2]) >
                Math.abs(model.vertices[best][2])
                    ? index
                    : best
        );

        /* Align the selected face with its
           long point facing upward. */

        const poleDirection = subtract(
            model.vertices[poleIndex],
            face.center
        );

        const up = normalize(

            poleDirection.map(
                (component, axis) =>
                    component -
                    dot(poleDirection, face.normal) *
                    face.normal[axis]
            )

        );

        const right = normalize(
            cross(up, face.normal)
        );

        orientation = [
            right,
            up,
            face.normal
        ];

        /* Reveal a little more of the
           surrounding geometry for depth. */

        const tilt = axisRotation(
            [1, 0, 0],
            -8 * Math.PI / 180
        );

        orientation = multiply(
            tilt,
            orientation
        );

    }

    return orientation;

}

    /* =====================================
       Ivory Material and Lighting
       ===================================== */

    const lightDirection = normalize([
        -0.5, 0.8, 1
    ]);

    const ivoryLight = [255, 244, 219];
    const ivoryDark = [185, 155, 108];

    function getFaceColor(normal, isSkyrim) {

        const lightColor = isSkyrim ? [224, 222, 211] : ivoryLight;
        const darkColor = isSkyrim ? [133, 134, 126] : ivoryDark;

        const light = Math.max(
            0,
            dot(normal, lightDirection)
        );

        const color = darkColor.map((value, i) =>
            Math.round(
                value + (lightColor[i] - value) * light
            )
        );

        return `rgb(${color.join(",")})`;

    }


    /* =====================================
       Canvas Rendering
       ===================================== */

    function draw(canvas, matrix, height = 0) {

        const ctx = canvas.getContext("2d");
        const isSkyrim = canvas.dieSkyrimMaterial;

        if (!ctx) {
            return;
        }

        const model = canvas.dieModel;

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

        const shadowRadius = Math.max(
            1,
            width * 0.36 - height * 0.25
        );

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

        const projected = model.vertices.map(project);


        /* Determine visible faces */

        const visible = model.faces.map(face => ({

            face: face,
            normal: transform(face.normal),
            depth: transform(face.center)[2],
            distance: dot(face.normal, face.center)

        }))

        .filter(item =>
            item.normal[2] > item.distance / 5
        )

        .sort((a, b) => a.depth - b.depth);


        /* Render each visible face */

        visible.forEach(item => {

            const face = item.face;

            const points = face.indices.map(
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

            ctx.fillStyle = getFaceColor(item.normal, isSkyrim);
            ctx.fill();

            ctx.strokeStyle = isSkyrim ? "#a7a9a5" : "#b69a6c";
            ctx.lineWidth = width * 0.005;
            ctx.stroke();


            /* Project the permanent face number */

            const center = face.center;

            const p = project(center);

            const pr = project(
                center.map(
                    (value, i) => value + face.right[i] * 0.1
                )
            );

            const pu = project(
                center.map(
                    (value, i) => value + face.up[i] * 0.1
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

            const value = face.value;

/* Format percentile markings as two digits. */

const displayValue = model.percentile
    ? String(value).padStart(2, "0")
    : String(value);

            ctx.fillStyle = isSkyrim ? "#41454a" : "#38271b";

            /* Adjust number size to suit the
               different face geometries. */

            const fontSizes = {
                4: 40,
                8: 38,
                10: 30,
                12: 32,
                20: 34
            };

const fontSize =
    fontSizes[model.sides] *
    (displayValue.length >= 2 ? 0.85 : 1);
            ctx.font =
                `bold ${fontSize}px Georgia, serif`;

            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

ctx.fillText(displayValue, 0, 0);

            /* Distinguish six from nine */

            if (value === 6 || value === 9) {

                ctx.fillRect(
                    -fontSize * 0.24,
                    fontSize * 0.5,
                    fontSize * 0.48,
                    2
                );

            }

            ctx.restore();

        });

    }


    /* =====================================
       Construct a Three-Dimensional Die
       ===================================== */

    function supports(sides) {

        return Object.prototype.hasOwnProperty.call(
            models,
            sides
        );

    }

    function createDie(sides, value = sides) {

        if (!supports(sides)) {

            throw new Error(
                `D${sides} is not supported.`
            );

        }

        const canvas = document.createElement("canvas");

        canvas.width = 240;
        canvas.height = 280;

        canvas.className = "pouch-polyhedral";

        canvas.setAttribute("aria-hidden", "true");

        canvas.dieModel = models[sides];
        // Capture the campaign material for this die and its animation.
        canvas.dieSkyrimMaterial = document.documentElement.dataset.mode === "skyrim";

        canvas.dieOrientation = landing(
            canvas.dieModel,
            value
        );

        draw(canvas, canvas.dieOrientation);

        return canvas;

    }


    /* =====================================
       Animate a Three-Dimensional Die
       ===================================== */

    function animateDie(canvas, value, index = 0) {

        const model = canvas.dieModel;

        const end = landing(model, value);

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (reducedMotion) {

            canvas.dieOrientation = end;

            draw(canvas, end);

            return Promise.resolve();

        }

const start =
    canvas.dieOrientation ||
    landing(
        model,
        model.percentile ? 0 : model.sides
    );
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


        /* Randomized tumbling direction */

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

        return new Promise((resolve, reject) => {

            function tick(now) {

                try {

                    const t = Math.max(
                        0,
                        Math.min(1, (now - started) / duration)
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

                } catch (error) {

                    reject(error);

                }

            }

            requestAnimationFrame(tick);

        });

    }


    /* =====================================
       Original D20 Compatibility
       ===================================== */

    function createD20(value = 20) {

        return createDie(20, value);

    }

    function animateD20(canvas, value, index = 0) {

        return animateDie(canvas, value, index);

    }


    /* =====================================
       Public Engine Functions
       ===================================== */

    return {

        supports,
        createDie,
        animateDie,

        createD20,
        animateD20

    };

})();
