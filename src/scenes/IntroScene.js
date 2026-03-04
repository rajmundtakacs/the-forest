import { FIRE_BASE_X, FIRE_BASE_Y } from "../config.js";
import { drawForestBase } from "../utils/drawing.js";
import { drawSittingMan } from "../utils/characters.js";
import { ensureFlameAnimation, drawCampfire } from "../utils/campfire.js";
import { addEmberParticles, addFireflies, enableParallax, addVignette } from "../utils/effects.js";

export default class IntroScene extends Phaser.Scene {
    constructor() {
        super("IntroScene");
    }

    create() {
        ensureFlameAnimation(this);
        const layers = drawForestBase(this, { animatedMist: true, seed: "main-forest" });
        this.campfire = drawCampfire(this, FIRE_BASE_X, FIRE_BASE_Y);
        this.sittingMan = drawSittingMan(this, FIRE_BASE_X + 42, FIRE_BASE_Y + 8);

        addEmberParticles(this, FIRE_BASE_X, FIRE_BASE_Y);
        addFireflies(this, 5);
        enableParallax(this, layers);
        addVignette(this, 0.4);

        this.cameras.main.fadeIn(4400, 0, 0, 0);

        this.tweens.add({
            targets: this.campfire.flame,
            alpha: 0.22,
            scaleX: 0.54,
            scaleY: 0.74,
            y: this.campfire.baseY + 3,
            duration: 9000,
            ease: "sine.inOut",
        });

        this.tweens.add({
            targets: [this.campfire.glow, this.campfire.glow2],
            alpha: 0.02,
            duration: 9000,
            ease: "sine.inOut",
            onComplete: () => this.scene.start("StoryScene"),
        });
    }
}
