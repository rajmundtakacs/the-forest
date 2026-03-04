import { GAME_WIDTH, GAME_HEIGHT } from "../config.js";

export function drawSky(scene, extraDark = false, rng = null) {
    const randBetween = (min, max) => (rng ? rng.between(min, max) : Phaser.Math.Between(min, max));
    const topHex = extraDark ? "#03050a" : "#05080d";
    const bottomHex = extraDark ? "#08121f" : "#102031";
    const top = Phaser.Display.Color.HexStringToColor(topHex);
    const bottom = Phaser.Display.Color.HexStringToColor(bottomHex);

    for (let y = 0; y < GAME_HEIGHT; y += 2) {
        const t = y / GAME_HEIGHT;
        const color = Phaser.Display.Color.Interpolate.ColorWithColor(top, bottom, 100, t * 100);
        const hex = Phaser.Display.Color.GetColor(color.r, color.g, color.b);
        scene.add.rectangle(GAME_WIDTH / 2, y, GAME_WIDTH, 2, hex).setOrigin(0.5, 0);
    }

    for (let i = 0; i < 12; i += 1) {
        const starX = randBetween(10, GAME_WIDTH - 10);
        const starY = randBetween(8, 52);
        scene.add.rectangle(starX, starY, 1, 1, 0xb7c6df, 0.55);
    }
}

export function drawForestLayers(scene, extraDark = false, rng = null) {
    const randBetween = (min, max) => (rng ? rng.between(min, max) : Phaser.Math.Between(min, max));
    const layerConfigs = extraDark
        ? [
            { color: 0x0b1119, baseY: 92, maxHeight: 42, minWidth: 8, maxWidth: 18, count: 36 },
            { color: 0x090e15, baseY: 103, maxHeight: 48, minWidth: 10, maxWidth: 20, count: 28 },
            { color: 0x060a10, baseY: 114, maxHeight: 52, minWidth: 12, maxWidth: 24, count: 24 },
        ]
        : [
            { color: 0x111a26, baseY: 92, maxHeight: 42, minWidth: 8, maxWidth: 18, count: 36 },
            { color: 0x0d1520, baseY: 103, maxHeight: 48, minWidth: 10, maxWidth: 20, count: 28 },
            { color: 0x0a1018, baseY: 114, maxHeight: 52, minWidth: 12, maxWidth: 24, count: 24 },
        ];

    const layers = [];
    layerConfigs.forEach((layer) => {
        const triangles = [];
        for (let i = 0; i < layer.count; i += 1) {
            const x = randBetween(-8, GAME_WIDTH + 8);
            const w = randBetween(layer.minWidth, layer.maxWidth);
            const h = randBetween(24, layer.maxHeight);
            triangles.push(
                scene.add.triangle(x, layer.baseY, 0, 0, w / 2, -h, w, 0, layer.color, 1).setOrigin(0.5, 1),
            );
        }
        layers.push(triangles);
    });
    return layers;
}

export function drawGround(scene, extraDark = false, rng = null) {
    const randBetween = (min, max) => (rng ? rng.between(min, max) : Phaser.Math.Between(min, max));
    scene.add.rectangle(GAME_WIDTH / 2, 140, GAME_WIDTH, 80, extraDark ? 0x070c12 : 0x0d1117).setOrigin(0.5, 0);

    for (let i = 0; i < 55; i += 1) {
        const x = randBetween(0, GAME_WIDTH);
        const y = randBetween(142, GAME_HEIGHT);
        const shade = extraDark ? randBetween(6, 18) : randBetween(10, 24);
        scene.add.rectangle(x, y, 2, 2, Phaser.Display.Color.GetColor(shade, shade + 4, shade + 7), 0.5);
    }
}

export function drawMist(scene, animated = true, rng = null) {
    const randBetween = (min, max) => (rng ? rng.between(min, max) : Phaser.Math.Between(min, max));
    for (let i = 0; i < 3; i += 1) {
        const mist = scene.add.ellipse(
            randBetween(20, GAME_WIDTH - 20),
            randBetween(116, 145),
            randBetween(70, 110),
            randBetween(16, 26),
            0x8aa1c4,
            0.06,
        );

        if (animated) {
            scene.tweens.add({
                targets: mist,
                x: mist.x + randBetween(-14, 14),
                alpha: { from: 0.03, to: 0.08 },
                duration: randBetween(2200, 3400),
                yoyo: true,
                repeat: -1,
                ease: "sine.inOut",
            });
        }
    }
}

export function drawForestBase(scene, options = {}) {
    const { extraDark = false, animatedMist = true, seed = "forest-default" } = options;
    const rng = new Phaser.Math.RandomDataGenerator([seed]);
    scene.cameras.main.setBackgroundColor(extraDark ? "#03050a" : "#05080d");
    drawSky(scene, extraDark, rng);
    const layers = drawForestLayers(scene, extraDark, rng);
    drawGround(scene, extraDark, rng);
    drawMist(scene, animatedMist, rng);
    return layers;
}
