// One set of particles that takes a different shape in each section.
// Each shape is pinned to the element carrying the matching data-shape attribute,
// so moving or resizing that element in the CSS moves the shape with it.

const SHAPES = ['cloud', 'halo', 'orbits', 'terrain', 'globe'];
const ORBITS = 6; // one per skill group
const GALLE = { lat: 6.03, lon: 80.22 };
const TAU = Math.PI * 2;
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ===== Shape generators: each returns [x, y, z, tint] =====
// tint runs 0 (lilac) to 1 (dusk glow); 2 marks the pulse around Galle.

const PUFFS = [
    [-0.62, -0.12, 0, 0.27], [-0.3, 0.1, 0.05, 0.38], [0.12, 0.2, -0.05, 0.46],
    [0.5, 0.0, 0.05, 0.34], [0.8, -0.16, 0, 0.21], [0.05, -0.08, 0.22, 0.36], [-0.12, -0.06, -0.22, 0.34]
];

function cloud() {
    for (let tries = 0; tries < 40; tries++) {
        const p = PUFFS[Math.floor(Math.random() * PUFFS.length)];
        const u = rand(-1, 1), a = rand(0, TAU), s = Math.sqrt(1 - u * u);
        const r = p[3] * (1 - Math.pow(Math.random(), 3) * 0.35) + rand(-0.012, 0.012);
        const x = p[0] + r * s * Math.cos(a);
        let y = p[1] + r * u;
        const z = p[2] + r * s * Math.sin(a);
        const buried = PUFFS.some(q => q !== p && Math.hypot(x - q[0], y - q[1], z - q[2]) < q[3] * 0.86);
        if (buried) continue;
        if (y < -0.3) y = -0.3 + rand(-0.015, 0.02);
        return [x, y, z, clamp(0.72 - (y + 0.3) * 1.15 + rand(-0.12, 0.12))];
    }
    return [rand(-0.7, 0.8), -0.3, rand(-0.2, 0.2), 1];
}

function halo() {
    const a = rand(0, TAU);
    const r = 0.64 + Math.pow(Math.random(), 2.6) * 0.46;
    return [Math.cos(a) * r, Math.sin(a) * r, rand(-0.09, 0.09), clamp(0.5 - Math.sin(a) * 0.5 + rand(-0.15, 0.15))];
}

// A glowing core with one orbit per skill group and one planet per skill.
// Core particles are plain positions. Orbit particles are [angle, radial offset, normal offset,
// 10 + orbit + brightness], and the shader turns them into a moving position.
const orbitRadius = k => 0.42 + k * 0.115;

function orbits(planets) {
    if (Math.random() < 0.13) {
        const u = rand(-1, 1), a = rand(0, TAU), s = Math.sqrt(1 - u * u);
        const r = 0.2 * (Math.random() < 0.8 ? 1 : Math.sqrt(Math.random()));
        return [r * s * Math.cos(a), r * u, r * s * Math.sin(a), clamp(0.55 - u * 0.45)];
    }
    // Longer orbits get more particles, so all look equally dense
    let k;
    do k = Math.floor(rand(0, ORBITS)); while (Math.random() > orbitRadius(k) / orbitRadius(ORBITS - 1));
    const step = TAU / planets[k];
    const planet = Math.floor(rand(0, planets[k])) * step + k * 1.3;
    const kind = Math.random();
    if (kind < 0.34) {                       // the path
        return [rand(0, TAU), rand(-0.003, 0.003), rand(-0.003, 0.003), 10 + k + 0.15];
    }
    if (kind < 0.62) {                       // the trail behind a planet
        const back = Math.pow(Math.random(), 1.7), spread = 0.022 * (1 - back);
        return [planet - back * step * 0.6, rand(-spread, spread), rand(-spread, spread), 10 + k + 0.6 - back * 0.4];
    }
    const u = rand(-1, 1), a = rand(0, TAU), s = Math.sqrt(1 - u * u), r = 0.036;
    return [planet + r * s * Math.cos(a) / orbitRadius(k), r * s * Math.sin(a), r * u, 10 + k + 0.9];
}

function terrain() {
    const x = rand(-1.25, 1.25), z = rand(-1, 1);
    return [Math.round(x * 60) / 60, 0, Math.round(z * 34) / 34, clamp(0.55 - z * 0.4)];
}

// Rough outlines, [lon, lat] pairs. Only detailed enough to read as dots.
const LAND = [
    [-17,15,-16,22,-10,30,-6,35,10,37,11,33,20,31,32,31,35,28,43,12,51,12,40,-3,40,-15,35,-24,32,-29,27,-34,18,-34,12,-17,13,-6,9,1,9,4,-8,4,-13,9],
    [-9,37,-9,43,-1,44,-4,48,3,51,9,55,20,55,24,59,29,60,22,61,25,65,18,62,18,57,12,56,6,58,6,62,14,68,28,71,42,67,60,69,73,72,100,77,115,74,140,73,170,70,180,68,178,63,163,60,162,56,157,51,155,58,142,59,136,54,140,48,131,43,128,39,129,35,126,35,125,39,118,39,122,37,119,35,122,31,120,26,113,22,108,21,106,18,109,13,107,10,105,9,102,13,100,13,100,8,104,2,101,3,98,9,98,16,94,16,91,22,87,21,80,15,80,10,77,8,73,17,72,21,67,25,57,26,50,30,48,30,51,25,56,26,60,22,52,16,43,13,35,28,35,36,27,37,27,41,40,41,38,46,31,46,28,43,26,40,23,37,19,42,13,45,18,40,16,38,10,44,3,43,0,39,-5,36],
    [-168,66,-156,71,-125,70,-95,72,-82,68,-94,59,-82,55,-79,52,-77,62,-65,59,-56,52,-66,45,-70,42,-76,35,-81,31,-80,25,-83,30,-90,29,-97,27,-97,20,-91,19,-87,21,-88,16,-83,15,-83,10,-78,9,-80,7,-86,11,-95,16,-105,20,-112,30,-118,34,-124,40,-124,48,-133,56,-150,60,-165,55,-160,60],
    [-78,9,-72,12,-60,9,-50,1,-35,-6,-39,-16,-48,-27,-57,-36,-65,-42,-69,-53,-74,-50,-72,-30,-70,-18,-81,-5,-78,2],
    [-55,60,-43,60,-22,70,-20,80,-40,83,-65,78,-53,69],
    [114,-22,122,-17,130,-12,136,-12,140,-17,142,-11,146,-19,153,-26,150,-37,140,-38,130,-32,116,-35],
    [80,9.7,81.8,7.5,81,6.1,80.1,6,79.7,8],
    [95,5,104,-3,105,-6,98,1], [109,1,117,7,118,1,115,-4,110,-3], [105,-6.5,114,-7,114,-8.5,106,-7.5],
    [131,-1,141,-3,150,-10,138,-8], [130,32,136,34,141,36,142,43,145,44,140,41,136,36],
    [-5,50,1,51,-2,55,-4,58,-6,56,-4,54], [43,-24,47,-25,50,-15,44,-17], [120,18,122,18,126,7,122,8],
    [167,-46,172,-43,178,-38,173,-35,174,-40,170,-46], [-180,-73,180,-73,180,-90,-180,-90]
];

function isLand(lon, lat) {
    return LAND.some(p => {
        let inside = false;
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
            if ((p[i + 1] > lat) !== (p[j + 1] > lat) &&
                lon < (p[j] - p[i]) * (lat - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) inside = !inside;
        }
        return inside;
    });
}

// Galle's meridian faces the viewer (+z).
function onSphere(lat, lon, r = 1) {
    const f = lat * Math.PI / 180, l = (lon - GALLE.lon) * Math.PI / 180;
    return [r * Math.cos(f) * Math.sin(l), r * Math.sin(f), r * Math.cos(f) * Math.cos(l)];
}

const PIN = onSphere(GALLE.lat, GALLE.lon);

function globe() {
    const kind = Math.random();
    if (kind < 0.06) {
        const a = rand(0, TAU);
        const [lat, lon] = [GALLE.lat + Math.sin(a) * 15, GALLE.lon + Math.cos(a) * 15];
        return [...onSphere(lat, lon, 1.01), 2];
    }
    const wantLand = kind < 0.84;
    for (let tries = 0; tries < 60; tries++) {
        const lat = Math.asin(rand(-1, 1)) * 180 / Math.PI, lon = rand(-180, 180);
        if (isLand(lon, lat) === wantLand) return [...onSphere(lat, lon), wantLand ? 0.42 : 0];
    }
    return [0, 1, 0, 0];
}

// ===== Shaders =====
const VERTEX = `
attribute vec4 a0, a1, a2, a3, a4, seed;
uniform vec2 view, pointer;
uniform float time, morph, dpr, intro, burst, size;
uniform int from, to;
uniform mat3 rot[5];
uniform vec4 place[5];   // x, y, scale, brightness
uniform float lift[6];   // highlighted orbit
uniform vec3 pin;
varying vec3 color;
varying float alpha;

const vec3 LILAC = vec3(0.56, 0.50, 1.0);
const vec3 GLOW = vec3(1.0, 0.66, 0.46);

// Returns the position in pixels; writes tint and strength.
vec3 shape(int i, out float tint, out float strength) {
    vec4 p;
    strength = 1.0;
    if (i == 0) {
        p = a0;
        if (seed.w > 0.93) {   // rain
            float fall = fract(time * (0.10 + seed.y * 0.12) + seed.z);
            p.x = (floor(seed.x * 34.0) / 34.0 - 0.46) * 1.35;
            p.y = -0.32 - fall * 0.62;
            p.z = seed.y * 0.3 - 0.15;
            p.w = 1.0;
            strength = 1.5 * (1.0 - fall);
        } else {
            p.xyz += 0.014 * sin(time * 0.7 + seed.xyz * 40.0);
        }
    } else if (i == 1) {
        p = a1;
        float a = time * (0.05 + 0.10 * seed.y);
        p.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xy;
        p.xy *= 1.0 + 0.03 * sin(time * 0.9 + atan(p.y, p.x) * 3.0);
        p.w = clamp(0.5 - p.y * 0.7, 0.0, 1.0);
    } else if (i == 2) {
        p = a2;
        if (p.w > 9.0) {
            float orbit = floor(p.w - 10.0);
            float bright = fract(p.w);
            float up = 0.0;
            for (int k = 0; k < 6; k++) if (k == int(orbit)) up = lift[k];
            float a = p.x + time * (0.34 - orbit * 0.04);
            float r = 0.42 + orbit * 0.115 + p.y;
            vec3 q = vec3(cos(a) * r, p.z, -sin(a) * r);
            // Lean each orbit in its own direction
            float lean = 0.34, node = orbit * 2.4 + 0.5;
            vec3 axis = vec3(cos(node), 0.0, sin(node));
            q = q * cos(lean) + cross(axis, q) * sin(lean) + axis * dot(axis, q) * (1.0 - cos(lean));
            p = vec4(q, mix(bright * 0.3, 1.0, up));
            strength = (0.3 + bright * 0.9) * (1.0 + up * 1.3);
        } else {
            p.xyz *= 1.0 + 0.05 * sin(time * 1.4) + 0.03 * sin(p.y * 40.0 + time * 2.0);
            strength = 1.6;
        }
    } else if (i == 3) {
        p = a3;
        p.y = 0.07 * sin(p.x * 5.0 + time * 0.5) + 0.05 * sin(p.z * 6.0 - time * 0.7 + p.x * 3.0);
        p.w = clamp(p.w + p.y * 4.0, 0.0, 1.0);
        strength = 0.4 + p.w;
    } else {
        p = a4;
        if (p.w > 1.5) {
            float ring = fract(time * 0.28 + floor(seed.x * 3.0) / 3.0);
            p.xyz = pin * 1.01 + (p.xyz - pin * 1.01) * ring * (1.0 + burst * 5.0);
            p.w = 1.0;
            strength = 2.0 * (1.0 - ring);
        } else {
            strength = p.w > 0.1 ? 1.0 : 0.45;
        }
    }
    vec3 r = vec3(0.0); vec4 at = vec4(0.0);
    for (int k = 0; k < 5; k++) if (k == i) { r = rot[k] * p.xyz; at = place[k]; }
    strength *= at.w * mix(0.22, 1.0, smoothstep(-0.75, 0.6, r.z));
    tint = p.w;
    return vec3(at.xy, 0.0) + r * at.z;
}

void main() {
    float tintA, tintB, powerA, powerB;
    vec3 A = shape(from, tintA, powerA);
    vec3 B = shape(to, tintB, powerB);
    float t = smoothstep(seed.x * 0.55, seed.x * 0.55 + 0.45, morph);
    vec3 pos = mix(A, B, t);

    // Drift off the straight path while changing shape
    float loose = sin(t * 3.14159);
    pos += loose * view.y * 0.13 * sin(seed.yzw * 30.0 + vec3(time * 0.4) + t * 3.0);

    // First load: gather from across the sky
    vec3 scatter = vec3((seed.yz - 0.5) * view * 1.7, (seed.w - 0.5) * 900.0);
    float gather = smoothstep(seed.x * 0.5, seed.x * 0.5 + 0.5, intro);
    pos = mix(scatter, pos, gather);

    float persp = 1500.0 / max(300.0, 1500.0 - pos.z);
    vec2 xy = pos.xy * persp;

    vec2 away = xy - pointer;
    float near = 1.0 - smoothstep(0.0, 110.0, length(away));
    xy += normalize(away + 0.001) * near * near * 24.0;

    gl_Position = vec4(xy / (view * 0.5), 0.0, 1.0);
    gl_PointSize = dpr * size * persp * (1.1 + seed.y * 1.5) * (1.0 + near * 0.6);
    color = mix(LILAC, GLOW, clamp(mix(tintA, tintB, t) + near * 0.4, 0.0, 1.0));
    alpha = mix(powerA, powerB, t) * mix(0.35, 0.8, seed.z) * mix(0.5, 1.0, gather);
}`;

const FRAGMENT = `
precision mediump float;
varying vec3 color;
varying float alpha;
void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(color, alpha * smoothstep(0.5, 0.15, d));
}`;

function compile(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
}

// Column-major rotation: pitch around x after yaw around y.
function rotation(pitch, yaw) {
    const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
    return [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy];
}

export function startPointCloud(canvas, { reducedMotion = false, planets = Array(ORBITS).fill(5) } = {}) {
    const idle = { highlight() {}, pulse() {} };
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false });
    if (!gl) return idle;

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);

    const count = window.innerWidth < 860 ? 12000 : 36000;
    const attribute = (name, make) => {
        const data = new Float32Array(count * 4);
        for (let i = 0; i < count; i++) data.set(make(i), i * 4);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        const at = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 0, 0);
    };
    [cloud, halo, () => orbits(planets), terrain, globe].forEach((make, i) => attribute(`a${i}`, make));
    attribute('seed', () => [Math.random(), Math.random(), Math.random(), Math.random()]);

    const uniforms = {};
    const u = name => uniforms[name] ??= gl.getUniformLocation(program, name);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
    gl.uniform3fv(u('pin'), PIN);

    const anchors = SHAPES.map(name => document.querySelector(`[data-shape="${name}"]`));
    const sections = anchors.map(el => el.closest('section'));

    let width = 0, height = 0, dpr = 1;
    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        gl.viewport(0, 0, canvas.width, canvas.height);
    }

    const pointer = { x: 9999, y: 9999, tiltX: 0, tiltY: 0 };
    window.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        pointer.x = e.clientX - width / 2;
        pointer.y = height / 2 - e.clientY;
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { pointer.x = pointer.y = 9999; });

    // Pixel position, scale and brightness of each shape
    function placement(i) {
        if (SHAPES[i] === 'terrain') return [0, -height * 0.47, Math.max(width, 900) * 0.6, 0.7];
        const r = anchors[i].getBoundingClientRect();
        const x = r.left + r.width / 2 - width / 2, y = height / 2 - (r.top + r.height / 2);
        const fit = Math.min(r.width, r.height);
        if (SHAPES[i] === 'cloud') return [x, y, Math.min(r.width / 1.95, r.height / 1.25), 0.95];
        if (SHAPES[i] === 'halo') return [x, y, fit * 0.5, 0.9];
        if (SHAPES[i] === 'orbits') return [x, y, Math.min(r.width / 2.1, r.height / 1.75), 0.95];
        return [x, y, fit * 0.46, 0.95];
    }

    // Which two shapes are in play, from where the section boundaries sit on screen
    function progress() {
        for (let i = sections.length - 1; i > 0; i--) {
            const t = clamp((height * 0.95 - sections[i].getBoundingClientRect().top) / (height * 0.65));
            if (t > 0) return [i - 1, i, t];
        }
        return [0, 1, 0];
    }

    const lift = new Float32Array(ORBITS);
    let active = -1, burst = 0, start = null, last = 0;
    let visible = count, slowFrames = 0;

    function draw(now) {
        start ??= now;
        const gap = now - last;
        const dt = Math.min(0.05, gap / 1000);
        // Struggling device: draw fewer particles. Gaps over 100ms are tab throttling, not load.
        slowFrames = gap > 28 && gap < 100 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames > 40 && visible > 5000) { visible = Math.floor(visible * 0.65); slowFrames = 0; }
        last = now;
        const time = reducedMotion ? 4 : (now - start) / 1000;
        const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 7);

        for (let i = 0; i < ORBITS; i++) lift[i] += ((i === active ? 1 : 0) - lift[i]) * ease;
        burst *= Math.exp(-dt * 0.8);
        if (!reducedMotion && pointer.x < 9000) {
            pointer.tiltX += (pointer.y / height * 0.35 - pointer.tiltX) * ease * 0.4;
            pointer.tiltY += (pointer.x / width * 0.5 - pointer.tiltY) * ease * 0.4;
        }
        const { tiltX, tiltY } = pointer;

        const [from, to, morph] = progress();
        gl.uniform1i(u('from'), from);
        gl.uniform1i(u('to'), to);
        gl.uniform1f(u('morph'), morph);
        gl.uniform1f(u('time'), time);
        gl.uniform1f(u('dpr'), dpr);
        gl.uniform1f(u('size'), width < 860 ? 1.15 : 1.35);
        gl.uniform1f(u('burst'), burst);
        gl.uniform1f(u('intro'), reducedMotion ? 1 : 1 - Math.pow(1 - clamp(time / 2.6), 3));
        gl.uniform2f(u('view'), width, height);
        gl.uniform2f(u('pointer'), reducedMotion ? 9999 : pointer.x, reducedMotion ? 9999 : pointer.y);
        gl.uniform1fv(u('lift'), lift);
        gl.uniform4fv(u('place'), SHAPES.flatMap((_, i) => placement(i)));
        gl.uniformMatrix3fv(u('rot'), false, [
            rotation(0.08 - tiltX, Math.sin(time * 0.22) * 0.35 + tiltY),
            rotation(-tiltX * 1.4, tiltY * 1.4),
            rotation(0.62 - tiltX * 0.6, Math.sin(time * 0.2) * 0.2 + tiltY * 0.6),
            rotation(0.2, 0),
            rotation(0.22 - tiltX, Math.sin(time * 0.25) * 0.45 + tiltY)
        ].flat());

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, visible);
    }

    let queued = false;
    function frame(now) {
        queued = false;
        draw(now);
        if (!reducedMotion) request();
    }
    function request() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', () => { resize(); request(); });
    // With reduced motion nothing moves by itself: redraw only when the page does.
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('load', request);
    canvas.addEventListener('webglcontextlost', () => { canvas.hidden = true; });
    request();

    return {
        highlight(orbit) { active = orbit; request(); },
        pulse() { burst = 1; request(); }
    };
}
