import { GAME_WIDTH, GAME_HEIGHT } from "../config.js";
import { drawForestBase } from "../utils/drawing.js";
import { drawStandingMan } from "../utils/characters.js";
import { addMuteButton } from "../utils/audio.js";
import { addFireflies, enableParallax, addVignette } from "../utils/effects.js";
import gameState from "../state.js";

export default class ForestPathScene extends Phaser.Scene {
    constructor() {
        super("ForestPathScene");
        this.isTransitioning = false;
    }

    create() {
        const layers = drawForestBase(this, { extraDark: true, animatedMist: true, seed: "forest-path" });
        addMuteButton(this);
        addFireflies(this, 8);
        enableParallax(this, layers);
        addVignette(this, 0.55);

        this.man = drawStandingMan(this, GAME_WIDTH / 2, 142);

        this.cameras.main.fadeIn(1600, 0, 0, 0);

        // Flashlight glow around the man
        const glow = this.add.circle(GAME_WIDTH / 2, 120, 40, 0xf7edd1, 0.06).setDepth(3);
        this.tweens.add({
            targets: glow,
            alpha: { from: 0.04, to: 0.08 },
            scaleX: { from: 0.95, to: 1.05 },
            duration: 800,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
        });

        // Narrative panel
        const panel = this.add.rectangle(GAME_WIDTH / 2, 40, 300, 60, 0x010203, 0.78).setStrokeStyle(1, 0x273245, 0.85).setAlpha(0);
        const label = this.add
            .text(GAME_WIDTH / 2, 34, "", {
                fontFamily: "monospace",
                fontSize: "8px",
                color: "#d5dfef",
                wordWrap: { width: 280 },
                lineSpacing: 3,
            })
            .setOrigin(0.5, 0.5)
            .setAlpha(0);

        this.tweens.add({
            targets: [panel, label],
            alpha: 1,
            duration: 1200,
            delay: 800,
            ease: "sine.inOut",
            onComplete: () => {
                this.typeText(label, "The beam cuts through the dark. Two paths ahead.\nLeft: faint light between the trees.\nRight: an old trail, overgrown.");
            },
        });

        // Left path choice
        this.time.delayedCall(6000, () => this.showChoices());
    }

    showChoices() {
        const leftBtn = this.add
            .text(GAME_WIDTH / 4, GAME_HEIGHT / 2 + 10, "[ LEFT — Toward the light ]", {
                fontFamily: "monospace",
                fontSize: "7px",
                color: "#a8c4e0",
            })
            .setOrigin(0.5)
            .setAlpha(0)
            .setInteractive({ useHandCursor: true });

        const rightBtn = this.add
            .text((GAME_WIDTH * 3) / 4, GAME_HEIGHT / 2 + 10, "[ RIGHT — Old trail ]", {
                fontFamily: "monospace",
                fontSize: "7px",
                color: "#a8c4e0",
            })
            .setOrigin(0.5)
            .setAlpha(0)
            .setInteractive({ useHandCursor: true });

        this.tweens.add({
            targets: [leftBtn, rightBtn],
            alpha: 1,
            duration: 1000,
            ease: "sine.inOut",
        });

        // Pulsing hover
        [leftBtn, rightBtn].forEach((btn) => {
            btn.on("pointerover", () => btn.setColor("#e3edff"));
            btn.on("pointerout", () => btn.setColor("#a8c4e0"));
        });

        leftBtn.once("pointerdown", () => {
            gameState.flags.pathChoice = "left";
            this.goToScene("CabinScene");
        });

        rightBtn.once("pointerdown", () => {
            gameState.flags.pathChoice = "right";
            this.goToScene("ChaseScene");
        });
    }

    goToScene(sceneName) {
        if (this.isTransitioning) return;
        this.isTransitioning = true;
        this.cameras.main.fadeOut(1400, 0, 0, 0);
        this.time.delayedCall(1450, () => this.scene.start(sceneName));
    }

    typeText(label, fullText) {
        let index = 0;
        this.time.addEvent({
            delay: 38,
            repeat: fullText.length - 1,
            callback: () => {
                index += 1;
                label.setText(fullText.slice(0, index));
            },
        });
    }
}
