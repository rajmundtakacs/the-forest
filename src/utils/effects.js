import { GAME_WIDTH, GAME_HEIGHT } from "../config.js";

/**
 * Spawn ember particles drifting up from a campfire.
 */
export function addEmberParticles(scene, fireX, fireY) {
    const embers = [];
    for (let i = 0; i < 12; i++) {
        const ember = scene.add.circle(
            fireX + Phaser.Math.Between(-6, 6),
            fireY - Phaser.Math.Between(0, 4),
            Phaser.Math.Between(1, 2),
            Phaser.Math.FloatBetween(0.4, 1) > 0.5 ? 0xe8a64a : 0xd4763a,
            0,
        );
        ember.setDepth(5);
        embers.push(ember);

        const delay = Phaser.Math.Between(0, 3000);
        scene.time.delayedCall(delay, () => animateEmber(scene, ember, fireX, fireY));
    }
    return embers;
}

function animateEmber(scene, ember, fireX, fireY) {
    ember.setPosition(
        fireX + Phaser.Math.Between(-6, 6),
        fireY - 4,
    );
    ember.setAlpha(0);

    scene.tweens.add({
        targets: ember,
        x: ember.x + Phaser.Math.Between(-18, 18),
        y: ember.y - Phaser.Math.Between(20, 50),
        alpha: { from: 0.7, to: 0 },
        scale: { from: 1, to: 0.3 },
        duration: Phaser.Math.Between(1200, 2800),
        ease: "sine.out",
        onComplete: () => animateEmber(scene, ember, fireX, fireY),
    });
}

/**
 * Spawn softly drifting firefly dots in the forest.
 */
export function addFireflies(scene, count = 7) {
    for (let i = 0; i < count; i++) {
        const ff = scene.add.circle(
            Phaser.Math.Between(20, GAME_WIDTH - 20),
            Phaser.Math.Between(80, 140),
            1,
            0xd4e8a0,
            0,
        );
        ff.setDepth(4);

        const driftX = Phaser.Math.Between(-20, 20);
        const driftY = Phaser.Math.Between(-10, 10);

        scene.tweens.add({
            targets: ff,
            x: ff.x + driftX,
            y: ff.y + driftY,
            alpha: { from: 0, to: Phaser.Math.FloatBetween(0.2, 0.55) },
            duration: Phaser.Math.Between(2000, 4000),
            yoyo: true,
            repeat: -1,
            delay: Phaser.Math.Between(0, 3000),
            ease: "sine.inOut",
        });
    }
}

/**
 * Enable parallax on forest tree layers (they shift slightly as the pointer moves).
 * `layers` is the array-of-arrays returned by drawForestLayers / drawForestBase.
 */
export function enableParallax(scene, layers) {
    if (!layers || layers.length === 0) return;

    const factors = [0.008, 0.015, 0.025]; // deeper layers move more

    scene.input.on("pointermove", (pointer) => {
        const offsetX = (pointer.x - GAME_WIDTH / 2);
        layers.forEach((layerTriangles, idx) => {
            const factor = factors[idx] || 0.01;
            layerTriangles.forEach((tri) => {
                // Store original x on first move
                if (tri.getData("origX") == null) {
                    tri.setData("origX", tri.x);
                }
                tri.x = tri.getData("origX") + offsetX * factor;
            });
        });
    });
}

/**
 * Draw a vignette (dark edges) overlay.
 */
export function addVignette(scene, strength = 0.6) {
    const g = scene.add.graphics();
    g.setDepth(90);

    // Radial-ish vignette using concentric semi-transparent rects
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const steps = 8;

    for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const alpha = strength * t * t; // quadratic falloff from edge
        const inset = (1 - t) * 0.5;

        g.fillStyle(0x000000, alpha);
        // top band
        g.fillRect(0, GAME_HEIGHT * t * 0.1, GAME_WIDTH, GAME_HEIGHT * 0.1);
        // bottom band
        g.fillRect(0, GAME_HEIGHT - GAME_HEIGHT * (t + 1) * 0.1, GAME_WIDTH, GAME_HEIGHT * 0.1);
        // left band
        g.fillRect(0, 0, GAME_WIDTH * 0.06 * (steps - i) / steps, GAME_HEIGHT);
        // right band
        g.fillRect(GAME_WIDTH - GAME_WIDTH * 0.06 * (steps - i) / steps, 0, GAME_WIDTH * 0.06 * (steps - i) / steps, GAME_HEIGHT);
    }

    return g;
}
