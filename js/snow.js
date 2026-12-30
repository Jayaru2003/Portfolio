// Snow falling behind the content, in front of the point cloud.

// A soft round flake, drawn once and reused for every flake
function makeFlake() {
    const size = 32;
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = size;
    const ctx = sprite.getContext('2d');
    const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
    glow.addColorStop(0.45, 'rgba(244, 246, 255, 0.85)');
    glow.addColorStop(1, 'rgba(238, 240, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    return sprite;
}

export function startSnow(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprite = makeFlake();
    let width = 0, height = 0, flakes = [];

    // depth: 0 is far away (small, slow, faint), 1 is close
    const makeOne = () => {
        const depth = Math.random() ** 2;
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            radius: 1.5 + depth * 4,
            fall: 22 + depth * 55, // pixels per second
            sway: 8 + Math.random() * 18,
            swaySpeed: 0.3 + Math.random() * 0.6,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.35 + depth * 0.5,
            depth
        };
    };

    function resize() {
        if (!window.innerWidth || !window.innerHeight) return; // hidden window
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const oldWidth = width, oldHeight = height;
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Keep the flakes where they are, spread over the new size
        flakes.forEach(f => { f.x *= width / oldWidth; f.y *= height / oldHeight; });
        const count = Math.round(Math.min(220, Math.max(50, width * height / 8000)));
        flakes.length = Math.min(flakes.length, count);
        while (flakes.length < count) flakes.push(makeOne());
    }

    const wrap = (value, size, edge) => {
        const span = size + edge * 2;
        return ((value + edge) % span + span) % span - edge;
    };

    let last = performance.now(), scrolled = window.scrollY;
    function frame(now) {
        const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
        last = now;
        const scrollBy = window.scrollY - scrolled;
        scrolled = window.scrollY;
        const time = now / 1000;
        const wind = Math.sin(time * 0.15) * 14;

        ctx.clearRect(0, 0, width, height);
        for (const f of flakes) {
            // Close flakes follow the page a little when it scrolls
            f.y = wrap(f.y + f.fall * dt - scrollBy * f.depth * 0.25, height, 10);
            f.x = wrap(f.x + wind * (0.4 + f.depth) * dt, width, 40);
            const x = f.x + Math.sin(time * f.swaySpeed + f.phase) * f.sway;
            ctx.globalAlpha = f.alpha;
            ctx.drawImage(sprite, x - f.radius, f.y - f.radius, f.radius * 2, f.radius * 2);
        }
        requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(frame);
}
