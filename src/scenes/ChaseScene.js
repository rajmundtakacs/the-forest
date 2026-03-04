import { GAME_WIDTH, GAME_HEIGHT } from "../config.js";
import { drawForestBase } from "../utils/drawing.js";
import { drawStandingMan } from "../utils/characters.js";
import { addMuteButton } from "../utils/audio.js";
import { addVignette } from "../utils/effects.js";

export default class ChaseScene extends Phaser.Scene {
    constructor() {
        super("ChaseScene");
        this.clickCount = 0;
        this.clicksNeeded = 12;
        this.escaped = false;
        this.failed = false;
    }

    create() {
        drawForestBase(this, { extraDark: true, animatedMist: true, seed: "chase-forest" });
        addMuteButton(this);
        addVignette(this, 0.7);

        this.man = drawStandingMan(this, GAME_WIDTH / 2, 142);

        this.cameras.main.fadeIn(800, 0, 0, 0);

        // Heartbeat screen shake
        this.heartbeatTimer = this.time.addEvent({
            delay: 800,
            loop: true,
            callback: () => {
                if (this.escaped || this.failed) return;
                this.cameras.main.shake(120, 0.006);
            },
        });

        // Red pulse overlay
        this.dangerOverlay = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x440000, 0).setDepth(80);
        this.tweens.add({
            targets: this.dangerOverlay,
            alpha: { from: 0, to: 0.15 },
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
        });

        // Narrative
        const panel = this.add.rectangle(GAME_WIDTH / 2, 30, 300, 40, 0x010203, 0.78).setStrokeStyle(1, 0x3a1515, 0.85);
        this.narLabel = this.add
            .text(GAME_WIDTH / 2, 30, "SOMETHING IS BEHIND YOU — RUN!", {
                fontFamily: "monospace",
                fontSize: "8px",
                color: "#e85050",
                fontStyle: "bold",
            })
            .setOrigin(0.5);

        // Progress bar
        this.barBg = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 16, 200, 8, 0x1a1a2a).setStrokeStyle(1, 0x3a3a4f);
        this.barFill = this.add.rectangle(GAME_WIDTH / 2 - 99, GAME_HEIGHT - 16, 0, 6, 0x4a7ab5).setOrigin(0, 0.5);

        this.clickPrompt = this.add
            .text(GAME_WIDTH / 2, GAME_HEIGHT - 28, "[ CLICK RAPIDLY TO ESCAPE! ]", {
                fontFamily: "monospace",
                fontSize: "7px",
                color: "#c5d4ea",
            })
            .setOrigin(0.5);

        this.tweens.add({
            targets: this.clickPrompt,
            alpha: { from: 0.4, to: 1 },
            duration: 300,
            yoyo: true,
            repeat: -1,
        });

        // Click to escape
        this.input.on("pointerdown", () => this.handleEscapeClick());
        this.input.keyboard.on("keydown-SPACE", () => this.handleEscapeClick());

        // Timer — fail if too slow
        this.escapeTimer = this.time.delayedCall(8000, () => {
            if (!this.escaped) this.failChase();
        });

        // Eyes in the dark (chasing)
        this.spawnEyes();
    }

    spawnEyes() {
        for (let i = 0; i < 4; i++) {
            const ex = Phaser.Math.Between(10, GAME_WIDTH - 10);
            const ey = Phaser.Math.Between(85, 130);
            const eyeL = this.add.circle(ex - 3, ey, 2, 0xcc3333, 0);
            const eyeR = this.add.circle(ex + 3, ey, 2, 0xcc3333, 0);

            this.tweens.add({
                targets: [eyeL, eyeR],
                alpha: { from: 0, to: Phaser.Math.FloatBetween(0.3, 0.7) },
                duration: Phaser.Math.Between(500, 1500),
                yoyo: true,
                repeat: -1,
                delay: Phaser.Math.Between(0, 2000),
                ease: "sine.inOut",
            });
        }
    }

    handleEscapeClick() {
        if (this.escaped || this.failed) return;

        this.clickCount++;
        const progress = Math.min(this.clickCount / this.clicksNeeded, 1);
        this.barFill.width = 198 * progress;

        // Flash feedback
        const flash = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xffffff, 0.03).setDepth(81);
        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 100,
            onComplete: () => flash.destroy(),
        });

        // Move man forward
        this.man.x += 2;

        if (this.clickCount >= this.clicksNeeded) {
            this.escapeSuccess();
        }
    }

    escapeSuccess() {
        this.escaped = true;
        this.heartbeatTimer.remove();
        this.escapeTimer.remove();

        this.tweens.add({
            targets: this.dangerOverlay,
            alpha: 0,
            duration: 800,
        });

        this.narLabel.setText("You made it. Keep moving.").setColor("#8fbf6a");
        this.clickPrompt.setAlpha(0);

        this.time.delayedCall(2200, () => {
            this.cameras.main.fadeOut(1600, 0, 0, 0);
            this.time.delayedCall(1650, () => this.scene.start("EndingScene"));
        });
    }

    failChase() {
        this.failed = true;
        this.heartbeatTimer.remove();

        this.cameras.main.shake(400, 0.015);
        this.sound.play("scream-hit", { volume: 0.7 });

        this.narLabel.setText("It caught you.").setColor("#ff3333");
        this.clickPrompt.setAlpha(0);

        this.cameras.main.fadeOut(3000, 0, 0, 0);
        this.time.delayedCall(3500, () => this.scene.start("EndingScene"));
    }
}
