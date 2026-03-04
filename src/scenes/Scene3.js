import { GAME_WIDTH, GAME_HEIGHT } from "../config.js";
import { drawForestBase } from "../utils/drawing.js";
import { drawStandingMan } from "../utils/characters.js";
import { crossfadeAudio, addMuteButton } from "../utils/audio.js";
import { addVignette } from "../utils/effects.js";

export default class Scene3 extends Phaser.Scene {
    constructor() {
        super("Scene3");
        this.flashlightFound = false;
        this.flashlightX = 246;
        this.flashlightY = 146;
        this.puzzleActive = false;
        this.manX = 70;
        this.manY = 142;
        this.canTurnOnFlashlight = false;
        this.flashlightTurnedOn = false;
    }

    create() {
        this.windAmbience = crossfadeAudio(this, "forest-ambience", "wind-ambience", {
            loop: true,
            volume: 0.55,
        }, 2000);

        drawForestBase(this, { extraDark: true, animatedMist: false, seed: "main-forest" });
        addMuteButton(this);
        addVignette(this, 0.6);

        this.add
            .text(GAME_WIDTH / 2, 13, "Puzzle 1: Find the Light", {
                fontFamily: "monospace",
                fontSize: "8px",
                color: "#9fb2ce",
            })
            .setOrigin(0.5);

        this.sceneMan = drawStandingMan(this, this.manX, this.manY);

        this.flashlightHint = this.add.rectangle(this.flashlightX, this.flashlightY, 6, 2, 0xbecde3, 0.18).setRotation(-0.35);
        this.flashlightBody = this.add.rectangle(this.flashlightX, this.flashlightY, 10, 4, 0x5b687e, 0.18).setRotation(-0.35);
        this.heldFlashlight = this.add.rectangle(7, -20, 10, 4, 0x5b687e, 0).setRotation(-0.15);
        this.sceneMan.add(this.heldFlashlight);

        this.darkOverlay = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.72);

        this.revealLight = this.add.circle(this.manX + 22, this.manY - 22, 8, 0xf7edd1, 0);
        this.revealBeam = this.add
            .triangle(this.manX + 42, this.manY - 22, 0, 0, 0, 40, 110, 22, 0xf0e7c7, 0)
            .setRotation(-0.08);

        this.storyPanel = this.add.rectangle(GAME_WIDTH / 2, 90, 300, 122, 0x010203, 0.78).setStrokeStyle(1, 0x273245, 0.85);
        this.storyLabel = this.add.text(
            24,
            62,
            "\"Can't see a thing. There has to be something here... I packed a flashlight. Where did I put it?\"",
            {
                fontFamily: "monospace",
                fontSize: "8px",
                color: "#d8e3f3",
                align: "left",
                wordWrap: { width: 272 },
                lineSpacing: 3,
            },
        );

        this.continueArrow = this.add
            .text(GAME_WIDTH - 18, 138, "->", {
                fontFamily: "monospace",
                fontSize: "14px",
                color: "#c5d4ea",
            })
            .setOrigin(0.5);

        this.tweens.add({
            targets: this.continueArrow,
            alpha: { from: 0.25, to: 1 },
            duration: 780,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
        });

        this.continueArrow.setInteractive({ useHandCursor: true });
        this.continueArrow.once("pointerdown", () => this.beginPuzzle());
        this.input.keyboard.once("keydown-RIGHT", () => this.beginPuzzle());
        this.input.keyboard.on("keydown-F", () => this.turnOnFlashlight());

        this.input.on("pointerdown", (pointer) => this.handlePuzzleClick(pointer));

        this.events.once("shutdown", () => {
            if (this.windAmbience) {
                this.windAmbience.stop();
            }
        });
    }

    beginPuzzle() {
        if (this.puzzleActive) {
            return;
        }
        this.puzzleActive = true;
        this.continueArrow.disableInteractive();

        this.tweens.add({
            targets: [this.storyPanel, this.storyLabel, this.continueArrow],
            alpha: 0,
            duration: 900,
            ease: "sine.inOut",
            onComplete: () => this.continueArrow.destroy(),
        });
    }

    handlePuzzleClick(pointer) {
        if (!this.puzzleActive || this.flashlightFound) {
            return;
        }

        const d = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.flashlightX, this.flashlightY);
        if (d < 14) {
            this.flashPhotoInstant();
            this.revealFlashlight();
            return;
        }

        const missPulse = this.add.circle(pointer.x, pointer.y, 4, 0xc4d3e9, 0.12);
        this.tweens.add({
            targets: missPulse,
            alpha: 0,
            scale: 2.2,
            duration: 260,
            ease: "sine.out",
            onComplete: () => missPulse.destroy(),
        });
    }

    revealFlashlight() {
        this.flashlightFound = true;
        this.flashlightBody.setAlpha(0.3);
        this.flashlightHint.setAlpha(0.28);

        this.tweens.add({
            targets: this.sceneMan,
            x: this.flashlightX - 12,
            duration: 1100,
            ease: "sine.inOut",
            onComplete: () => {
                this.flashlightBody.setAlpha(0);
                this.flashlightHint.setAlpha(0);
                this.heldFlashlight.setAlpha(1);

                this.revealLight.setPosition(this.sceneMan.x + 22, this.sceneMan.y - 22);
                this.revealBeam.setPosition(this.sceneMan.x + 42, this.sceneMan.y - 22);

                const flash = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0xfef7dc, 0);
                this.tweens.add({
                    targets: flash,
                    alpha: 0.22,
                    duration: 130,
                    yoyo: true,
                    ease: "sine.inOut",
                    onComplete: () => flash.destroy(),
                });

                this.showAfterFlashText();
            },
        });
    }

    flashPhotoInstant() {
        const sourceImage = this.textures.get("photo-flash").getSourceImage();
        const scale = Math.max(GAME_WIDTH / sourceImage.width, GAME_HEIGHT / sourceImage.height);

        this.sound.play("scream-hit", { volume: 0.85 });

        const photoFlash = this.add
            .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, "photo-flash")
            .setScale(scale)
            .setAlpha(0)
            .setDepth(60);

        this.tweens.add({
            targets: photoFlash,
            alpha: 0.92,
            duration: 70,
            yoyo: true,
            hold: 110,
            ease: "sine.inOut",
            onComplete: () => photoFlash.destroy(),
        });
    }

    showAfterFlashText() {
        this.afterPanel = this.add.rectangle(GAME_WIDTH / 2, 90, 300, 108, 0x010203, 0.8).setStrokeStyle(1, 0x273245, 0.85);
        this.afterLabel = this.add.text(
            24,
            64,
            "\"What the hell was that? A scream in the woods?\nI should use that flashlight to figure out...\"",
            {
                fontFamily: "monospace",
                fontSize: "8px",
                color: "#d8e3f3",
                align: "left",
                wordWrap: { width: 272 },
                lineSpacing: 3,
            },
        );

        this.turnOnPrompt = this.add
            .text(GAME_WIDTH / 2, 124, "[ Press F or tap to turn on flashlight ]", {
                fontFamily: "monospace",
                fontSize: "8px",
                color: "#c5d4ea",
            })
            .setOrigin(0.5);
        this.turnOnPrompt.setInteractive({ useHandCursor: true });
        this.turnOnPrompt.once("pointerdown", () => this.turnOnFlashlight());

        this.tweens.add({
            targets: this.turnOnPrompt,
            alpha: { from: 0.25, to: 1 },
            duration: 760,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
        });

        this.canTurnOnFlashlight = true;
    }

    turnOnFlashlight() {
        if (!this.canTurnOnFlashlight || this.flashlightTurnedOn) {
            return;
        }
        this.flashlightTurnedOn = true;
        this.canTurnOnFlashlight = false;

        this.tweens.add({
            targets: [this.afterPanel, this.afterLabel, this.turnOnPrompt],
            alpha: 0,
            duration: 700,
            ease: "sine.inOut",
        });

        this.tweens.add({
            targets: this.darkOverlay,
            alpha: 0.64,
            duration: 700,
            ease: "quad.out",
        });

        this.tweens.add({
            targets: this.revealLight,
            alpha: 0.32,
            radius: 28,
            duration: 700,
            ease: "sine.out",
        });

        this.tweens.add({
            targets: this.revealBeam,
            alpha: 0.14,
            duration: 700,
            ease: "sine.out",
            onComplete: () => {
                this.enableFlashlightTracking();
                this.showContinueAfterFlashlight();
            },
        });
    }

    enableFlashlightTracking() {
        this.input.on("pointermove", (pointer) => {
            if (!this.flashlightTurnedOn) return;

            const manX = this.sceneMan.x;
            const manY = this.sceneMan.y - 20;
            const angle = Phaser.Math.Angle.Between(manX, manY, pointer.x, pointer.y);

            // Smoothly move the light origin near the man's hand
            const lightDist = 16;
            const targetLightX = manX + Math.cos(angle) * lightDist;
            const targetLightY = manY + Math.sin(angle) * lightDist;

            this.revealLight.x += (targetLightX - this.revealLight.x) * 0.15;
            this.revealLight.y += (targetLightY - this.revealLight.y) * 0.15;

            // Move the beam further out
            const beamDist = 56;
            const targetBeamX = manX + Math.cos(angle) * beamDist;
            const targetBeamY = manY + Math.sin(angle) * beamDist;

            this.revealBeam.x += (targetBeamX - this.revealBeam.x) * 0.12;
            this.revealBeam.y += (targetBeamY - this.revealBeam.y) * 0.12;
            this.revealBeam.setRotation(angle);

            // Rotate the held flashlight
            this.heldFlashlight.setRotation(angle + 0.1);
        });
    }

    showContinueAfterFlashlight() {
        this.time.delayedCall(1200, () => {
            const endPanel = this.add.rectangle(GAME_WIDTH / 2, 90, 300, 72, 0x010203, 0.78).setStrokeStyle(1, 0x273245, 0.85).setAlpha(0);
            const endLabel = this.add
                .text(GAME_WIDTH / 2, 82, "\"I need to get out of here. Now.\"", {
                    fontFamily: "monospace",
                    fontSize: "8px",
                    color: "#d8e3f3",
                    wordWrap: { width: 272 },
                    lineSpacing: 3,
                })
                .setOrigin(0.5)
                .setAlpha(0);

            const continuePrompt = this.add
                .text(GAME_WIDTH / 2, 104, "[ To be continued... ]", {
                    fontFamily: "monospace",
                    fontSize: "8px",
                    color: "#8fa3bf",
                })
                .setOrigin(0.5)
                .setAlpha(0);

            this.tweens.add({
                targets: [endPanel, endLabel, continuePrompt],
                alpha: 1,
                duration: 1400,
                ease: "sine.inOut",
            });
        });
    }
}
