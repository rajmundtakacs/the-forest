export function ensureFlameAnimation(scene) {
    if (scene.anims.exists("flame")) {
        return;
    }

    const palette = ["#e8d18a", "#c89252", "#9e5d35", "#6f321f", "#3e1a12"];
    const framePatterns = [
        ["00011100", "00122210", "01233321", "01244421", "00133310", "00012100"],
        ["00111000", "01222100", "12333210", "12444310", "01233100", "00121000"],
        ["00011100", "00122210", "01233321", "12444431", "01233310", "00121100"],
        ["00111000", "01222100", "12333210", "12444310", "02333100", "00121000"],
    ];

    const frames = [];
    framePatterns.forEach((pattern, index) => {
        const key = `flame-${index}`;

        if (!scene.textures.exists(key)) {
            const g = scene.make.graphics({ x: 0, y: 0, add: false });
            pattern.forEach((row, y) => {
                [...row].forEach((digit, x) => {
                    const colorIndex = Number(digit);
                    if (colorIndex === 0) {
                        return;
                    }

                    g.fillStyle(Phaser.Display.Color.HexStringToColor(palette[colorIndex - 1]).color, 1);
                    g.fillRect(x * 2, y * 2, 2, 2);
                });
            });
            g.generateTexture(key, 16, 12);
            g.destroy();
        }

        frames.push({ key });
    });

    scene.anims.create({
        key: "flame",
        frames,
        frameRate: 10,
        repeat: -1,
    });
}

export function drawCampfire(scene, fireX, fireY) {
    const logColor = 0x5b3820;
    scene.add.rectangle(fireX - 6, fireY + 8, 22, 4, logColor).setRotation(0.45);
    scene.add.rectangle(fireX + 7, fireY + 8, 22, 4, logColor).setRotation(-0.45);
    scene.add.rectangle(fireX, fireY + 10, 20, 4, 0x422716);

    const flame = scene.add.sprite(fireX, fireY - 6, "flame-0").setScale(0.86, 1.16).play("flame");
    scene.tweens.add({
        targets: flame,
        y: flame.y - 1,
        duration: 280,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
    });

    const glow = scene.add.ellipse(fireX, fireY + 4, 30, 16, 0xb66c44, 0.08);
    const glow2 = scene.add.ellipse(fireX, fireY + 2, 18, 10, 0xd3a06a, 0.06);
    scene.tweens.add({
        targets: [glow, glow2],
        alpha: { from: 0.04, to: 0.1 },
        scaleX: { from: 0.95, to: 1.04 },
        scaleY: { from: 0.92, to: 1.02 },
        duration: 520,
        yoyo: true,
        repeat: -1,
        ease: "quad.inOut",
    });

    return { flame, glow, glow2, baseY: fireY - 6 };
}

export function setCampfireToEmbers(campfire) {
    campfire.flame.setScale(0.54, 0.74);
    campfire.flame.setAlpha(0.22);
    campfire.flame.y = campfire.baseY + 3;
    campfire.glow.setAlpha(0.02);
    campfire.glow2.setAlpha(0.015);
}
