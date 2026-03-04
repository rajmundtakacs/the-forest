import { GAME_WIDTH, GAME_HEIGHT } from "../config.js";

export default class BootScene extends Phaser.Scene {
    constructor() {
        super("BootScene");
    }

    preload() {
        const barW = 120;
        const barH = 6;
        const x = (GAME_WIDTH - barW) / 2;
        const y = GAME_HEIGHT / 2;

        this.add.rectangle(GAME_WIDTH / 2, y, barW + 4, barH + 4).setStrokeStyle(1, 0x273245, 0.7);
        const fill = this.add.rectangle(x + 2, y, 0, barH, 0x5b7fa6).setOrigin(0, 0.5);
        this.add
            .text(GAME_WIDTH / 2, y + 14, "Loading...", {
                fontFamily: "monospace",
                fontSize: "7px",
                color: "#6b8baf",
            })
            .setOrigin(0.5);

        this.load.on("progress", (p) => {
            fill.width = barW * p;
        });

        this.load.audio("forest-ambience", "assets/forest.ogg");
        this.load.audio("wind-ambience", "assets/wind1.wav");
        this.load.audio("scream-hit", "assets/scream.wav");
        this.load.image("photo-flash", "assets/photo.jpg");
    }

    create() {
        this.scene.start("TitleScene");
    }
}
