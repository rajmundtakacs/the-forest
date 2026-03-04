import { GAME_WIDTH, FIRE_BASE_X, FIRE_BASE_Y } from "../config.js";
import { drawForestBase } from "../utils/drawing.js";
import { drawSittingMan, drawStandingMan } from "../utils/characters.js";
import { ensureFlameAnimation, drawCampfire, setCampfireToEmbers } from "../utils/campfire.js";
import { addFireflies, addVignette } from "../utils/effects.js";

export default class StoryScene extends Phaser.Scene {
    constructor() {
        super("StoryScene");
        this.storyText = "";
        this.isFullyTyped = false;
        this.isTransitioning = false;
    }

    create() {
        ensureFlameAnimation(this);
        drawForestBase(this, { animatedMist: false, seed: "main-forest" });
        this.campfire = drawCampfire(this, FIRE_BASE_X, FIRE_BASE_Y);
        setCampfireToEmbers(this.campfire);
        this.sittingMan = drawSittingMan(this, FIRE_BASE_X + 42, FIRE_BASE_Y + 8);

        addFireflies(this, 4);
        addVignette(this, 0.5);

        this.storyPanel = this.add.rectangle(GAME_WIDTH / 2, 90, 300, 152, 0x010203, 0.74).setStrokeStyle(1, 0x273245, 0.8);

        this.storyText = [
            "You weren't supposed to be out this late.",
            "The others went back at sundown. You said you'd follow.",
            "That was three hours ago.",
            "Now the trail is gone, the radio is dead... and something in the dark has been watching you since the fire died down to embers.",
            "Think. Look around. Get out.",
        ].join("\n");

        this.storyLabel = this.add
            .text(18, 20, "", {
                fontFamily: "monospace",
                fontSize: "8px",
                color: "#d5dfef",
                wordWrap: { width: 284 },
                lineSpacing: 3,
            })
            .setOrigin(0, 0);

        this.arrowPrompt = this.add
            .text(GAME_WIDTH - 16, 160, "->", {
                fontFamily: "monospace",
                fontSize: "14px",
                color: "#b8c9e5",
            })
            .setOrigin(0.5)
            .setAlpha(0);

        this.cameras.main.fadeIn(1800, 0, 0, 0);
        this.time.delayedCall(1600, () => this.typeStoryText());
    }

    typeStoryText() {
        let index = 0;
        const speedMs = 42;

        this.time.addEvent({
            delay: speedMs,
            repeat: this.storyText.length - 1,
            callback: () => {
                index += 1;
                this.storyLabel.setText(this.storyText.slice(0, index));

                if (index === this.storyText.length) {
                    this.isFullyTyped = true;
                    this.enableNextArrow();
                }
            },
        });
    }

    enableNextArrow() {
        this.tweens.add({
            targets: this.arrowPrompt,
            alpha: { from: 0.2, to: 1 },
            duration: 700,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
        });

        this.input.keyboard.once("keydown-RIGHT", () => this.beginExitFromStory());
        this.arrowPrompt.setInteractive({ useHandCursor: true });
        this.arrowPrompt.once("pointerdown", () => this.beginExitFromStory());
    }

    beginExitFromStory() {
        if (this.isTransitioning) {
            return;
        }
        this.isTransitioning = true;
        this.arrowPrompt.disableInteractive();

        this.tweens.add({
            targets: [this.storyPanel, this.storyLabel, this.arrowPrompt],
            alpha: 0,
            duration: 1800,
            ease: "sine.inOut",
            onComplete: () => this.standUpAndContinue(),
        });
    }

    standUpAndContinue() {
        const standingMan = drawStandingMan(this, FIRE_BASE_X + 42, FIRE_BASE_Y + 14).setAlpha(0);

        this.tweens.add({
            targets: this.sittingMan,
            alpha: 0,
            y: this.sittingMan.y + 3,
            duration: 1000,
            ease: "sine.inOut",
        });

        this.tweens.add({
            targets: standingMan,
            alpha: 1,
            y: standingMan.y - 6,
            duration: 1200,
            ease: "sine.out",
            onComplete: () => {
                this.time.delayedCall(350, () => this.scene.start("Scene2"));
            },
        });
    }
}
