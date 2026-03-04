import { GAME_WIDTH, GAME_HEIGHT } from "../config.js";
import { drawForestBase } from "../utils/drawing.js";
import { addMuteButton } from "../utils/audio.js";
import { addVignette } from "../utils/effects.js";
import gameState from "../state.js";

export default class CabinScene extends Phaser.Scene {
    constructor() {
        super("CabinScene");
        this.isTransitioning = false;
        this.keyFound = false;
        this.boxOpened = false;
    }

    create() {
        drawForestBase(this, { extraDark: true, animatedMist: false, seed: "cabin-area" });
        addMuteButton(this);
        addVignette(this, 0.65);

        this.cameras.main.fadeIn(1600, 0, 0, 0);

        // Draw cabin
        this.drawCabin();

        // Narrative
        const panel = this.add.rectangle(GAME_WIDTH / 2, 28, 300, 40, 0x010203, 0.78).setStrokeStyle(1, 0x273245, 0.85).setAlpha(0);
        this.narLabel = this.add
            .text(GAME_WIDTH / 2, 28, "", {
                fontFamily: "monospace",
                fontSize: "7px",
                color: "#d5dfef",
                wordWrap: { width: 280 },
                lineSpacing: 3,
            })
            .setOrigin(0.5)
            .setAlpha(0);

        this.tweens.add({
            targets: [panel, this.narLabel],
            alpha: 1,
            duration: 1000,
            delay: 600,
            onComplete: () => {
                this.typeText(this.narLabel, "An old cabin. The door is hanging open.\nSearch for anything useful.");
            },
        });

        // Interactive objects
        this.time.delayedCall(4000, () => this.enableInteractables());
    }

    drawCabin() {
        const cx = GAME_WIDTH / 2;
        const cy = 115;

        // Cabin walls
        this.add.rectangle(cx, cy, 80, 50, 0x1a1410).setStrokeStyle(1, 0x2a2018);
        // Roof
        this.add.triangle(cx, cy - 25, 0, 0, 44, -22, 88, 0, 0x12100c).setOrigin(0.5, 1);
        // Door
        this.add.rectangle(cx - 12, cy + 10, 14, 22, 0x0d0b08).setStrokeStyle(1, 0x3a2e1f);
        // Window (faint glow)
        const window = this.add.rectangle(cx + 16, cy - 2, 12, 10, 0x1a2a3f, 0.4).setStrokeStyle(1, 0x2a3a4f);
        this.tweens.add({
            targets: window,
            alpha: { from: 0.3, to: 0.6 },
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
        });
    }

    enableInteractables() {
        // Key hidden under a rock (left side)
        const rockLabel = this.add
            .text(60, 148, "[ Rock ]", {
                fontFamily: "monospace",
                fontSize: "7px",
                color: "#7a8da6",
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.add.rectangle(60, 144, 12, 6, 0x2a2e34).setStrokeStyle(1, 0x3a3e44);

        rockLabel.once("pointerdown", () => {
            if (this.keyFound) return;
            this.keyFound = true;
            gameState.inventory.push("cabin-key");
            rockLabel.setText("[ Key found! ]").setColor("#e8d18a");
            this.narLabel.setText("\"A rusty key. Maybe it opens that locked box inside.\"");
            this.time.delayedCall(1500, () => this.enableBox());
        });

        // Locked box inside cabin
        this.boxLabel = this.add
            .text(GAME_WIDTH / 2, 124, "[ Locked Box ]", {
                fontFamily: "monospace",
                fontSize: "7px",
                color: "#5a6a7f",
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.boxLabel.on("pointerdown", () => {
            if (!this.keyFound) {
                this.narLabel.setText("\"It's locked. I need a key...\"");
            }
        });
    }

    enableBox() {
        this.boxLabel.setColor("#a8c4e0").setText("[ Open Box ]");
        this.boxLabel.once("pointerdown", () => {
            if (this.boxOpened) return;
            this.boxOpened = true;
            gameState.inventory.push("note");
            this.boxLabel.setText("[ Note found ]").setColor("#e8d18a");
            this.narLabel.setText("\"A note: 'Follow the marked trees north. Don't stop running.'\"");

            this.time.delayedCall(3000, () => this.showContinue());
        });
    }

    showContinue() {
        const btn = this.add
            .text(GAME_WIDTH / 2, 160, "[ Continue north... ]", {
                fontFamily: "monospace",
                fontSize: "8px",
                color: "#b8c9e5",
            })
            .setOrigin(0.5)
            .setAlpha(0)
            .setInteractive({ useHandCursor: true });

        this.tweens.add({
            targets: btn,
            alpha: { from: 0.3, to: 1 },
            duration: 700,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
        });

        btn.once("pointerdown", () => {
            if (this.isTransitioning) return;
            this.isTransitioning = true;
            this.cameras.main.fadeOut(1400, 0, 0, 0);
            this.time.delayedCall(1450, () => this.scene.start("EndingScene"));
        });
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
