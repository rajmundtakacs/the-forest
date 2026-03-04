import { GAME_WIDTH, FIRE_BASE_X, FIRE_BASE_Y } from "../config.js";
import { drawForestBase } from "../utils/drawing.js";
import { drawStandingMan } from "../utils/characters.js";
import { ensureFlameAnimation, drawCampfire, setCampfireToEmbers } from "../utils/campfire.js";
import { addMuteButton } from "../utils/audio.js";
import { addFireflies, enableParallax, addVignette } from "../utils/effects.js";

export default class Scene2 extends Phaser.Scene {
    constructor() {
        super("Scene2");
        this.isTransitioning = false;
    }

    create() {
        ensureFlameAnimation(this);
        const layers = drawForestBase(this, { animatedMist: true, seed: "main-forest" });
        this.campfire = drawCampfire(this, FIRE_BASE_X, FIRE_BASE_Y);
        setCampfireToEmbers(this.campfire);
        drawStandingMan(this, FIRE_BASE_X + 42, FIRE_BASE_Y + 8);
        addMuteButton(this);

        addFireflies(this, 6);
        enableParallax(this, layers);
        addVignette(this, 0.5);

        this.cameras.main.fadeIn(1200, 0, 0, 0);

        this.storyPanel = this.add.rectangle(GAME_WIDTH / 2, 46, 300, 72, 0x010203, 0.74).setStrokeStyle(1, 0x273245, 0.8).setAlpha(0);
        this.storyLabel = this.add
            .text(24, 18, "", {
                fontFamily: "monospace",
                fontSize: "8px",
                color: "#d5dfef",
                wordWrap: { width: 272 },
                lineSpacing: 3,
            })
            .setOrigin(0, 0)
            .setAlpha(0);

        const narrativeLines = [
            "The fire is almost dead. You can barely see.",
            "Broken branches to the west... something moved.",
            "No time to wait. Move.",
        ];

        this.tweens.add({
            targets: [this.storyPanel, this.storyLabel],
            alpha: 1,
            duration: 1200,
            delay: 600,
            ease: "sine.inOut",
            onComplete: () => this.typeNarrative(narrativeLines),
        });
    }

    typeNarrative(lines) {
        const fullText = lines.join("\n");
        let index = 0;

        this.time.addEvent({
            delay: 42,
            repeat: fullText.length - 1,
            callback: () => {
                index += 1;
                this.storyLabel.setText(fullText.slice(0, index));

                if (index === fullText.length) {
                    this.time.delayedCall(1200, () => this.showContinueArrow());
                }
            },
        });
    }

    showContinueArrow() {
        const arrow = this.add
            .text(GAME_WIDTH - 16, 70, "->", {
                fontFamily: "monospace",
                fontSize: "14px",
                color: "#b8c9e5",
            })
            .setOrigin(0.5)
            .setAlpha(0);

        this.tweens.add({
            targets: arrow,
            alpha: { from: 0.2, to: 1 },
            duration: 700,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
        });

        arrow.setInteractive({ useHandCursor: true });
        arrow.once("pointerdown", () => this.goToNext());
        this.input.keyboard.once("keydown-RIGHT", () => this.goToNext());
    }

    goToNext() {
        if (this.isTransitioning) return;
        this.isTransitioning = true;
        this.cameras.main.fadeOut(1200, 0, 0, 0);
        this.time.delayedCall(1250, () => this.scene.start("Scene3"));
    }
}
