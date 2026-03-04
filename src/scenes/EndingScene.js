import { GAME_WIDTH, GAME_HEIGHT } from "../config.js";
import { addMuteButton } from "../utils/audio.js";
import gameState from "../state.js";

export default class EndingScene extends Phaser.Scene {
    constructor() {
        super("EndingScene");
    }

    create() {
        this.cameras.main.setBackgroundColor("#020408");
        addMuteButton(this);

        // Stop any playing sounds
        this.sound.stopAll();

        this.cameras.main.fadeIn(2000, 0, 0, 0);

        const escaped = gameState.flags.pathChoice === "left" || !gameState.flags.chaseOutcome || gameState.flags.chaseOutcome !== "caught";

        const titleText = escaped
            ? "You survived."
            : "You didn't make it.";

        const bodyText = escaped
            ? "Dawn breaks through the canopy.\nYou stumble onto a road.\nBehind you, the forest is silent — for now."
            : "The forest swallowed you whole.\nThey'll send a search party.\nThey won't find anything.";

        const title = this.add
            .text(GAME_WIDTH / 2, 60, titleText, {
                fontFamily: "monospace",
                fontSize: "14px",
                color: escaped ? "#8fbf6a" : "#cc4444",
            })
            .setOrigin(0.5)
            .setAlpha(0);

        const body = this.add
            .text(GAME_WIDTH / 2, 95, "", {
                fontFamily: "monospace",
                fontSize: "8px",
                color: "#9fb2ce",
                wordWrap: { width: 260 },
                lineSpacing: 5,
                align: "center",
            })
            .setOrigin(0.5)
            .setAlpha(0);

        // Animate title in
        this.tweens.add({
            targets: title,
            alpha: 1,
            y: title.y - 4,
            duration: 2000,
            delay: 800,
            ease: "sine.out",
            onComplete: () => {
                body.setAlpha(1);
                this.typeText(body, bodyText, () => {
                    this.time.delayedCall(2000, () => this.showReplay());
                });
            },
        });
    }

    showReplay() {
        const replay = this.add
            .text(GAME_WIDTH / 2, 148, "[ Play Again ]", {
                fontFamily: "monospace",
                fontSize: "9px",
                color: "#6b8baf",
            })
            .setOrigin(0.5)
            .setAlpha(0)
            .setInteractive({ useHandCursor: true });

        this.tweens.add({
            targets: replay,
            alpha: { from: 0.3, to: 1 },
            duration: 900,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
        });

        replay.on("pointerover", () => replay.setColor("#c5d4ea"));
        replay.on("pointerout", () => replay.setColor("#6b8baf"));

        replay.once("pointerdown", () => {
            // Reset game state
            gameState.inventory = [];
            gameState.flags = {};

            this.cameras.main.fadeOut(1200, 0, 0, 0);
            this.time.delayedCall(1250, () => this.scene.start("TitleScene"));
        });
    }

    typeText(label, fullText, onComplete) {
        let index = 0;
        this.time.addEvent({
            delay: 45,
            repeat: fullText.length - 1,
            callback: () => {
                index += 1;
                label.setText(fullText.slice(0, index));
                if (index === fullText.length && onComplete) {
                    onComplete();
                }
            },
        });
    }
}
