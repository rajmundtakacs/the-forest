import { GAME_WIDTH } from "../config.js";
import { startAmbientMusic, addMuteButton } from "../utils/audio.js";

export default class TitleScene extends Phaser.Scene {
    constructor() {
        super("TitleScene");
        this.hasStarted = false;
    }

    create() {
        this.cameras.main.setBackgroundColor("#03050a");
        addMuteButton(this);

        this.title = this.add
            .text(GAME_WIDTH / 2, 78, "THE FOREST", {
                fontFamily: "monospace",
                fontSize: "28px",
                color: "#9fb2ce",
            })
            .setOrigin(0.5)
            .setAlpha(0.9);

        this.prompt = this.add
            .text(GAME_WIDTH / 2, 104, "PRESS ANY KEY TO START", {
                fontFamily: "monospace",
                fontSize: "10px",
                color: "#b8c9e5",
            })
            .setOrigin(0.5)
            .setAlpha(0.78);

        this.tweens.add({
            targets: [this.title, this.prompt],
            y: "-=4",
            duration: 1800,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
        });

        const begin = () => {
            if (this.hasStarted) {
                return;
            }
            this.hasStarted = true;
            startAmbientMusic(this);
            this.cameras.main.fadeOut(1800, 0, 0, 0);
            this.time.delayedCall(1840, () => this.scene.start("IntroScene"));
        };

        this.input.keyboard.once("keydown", begin);
        this.input.once("pointerdown", begin);
    }
}
