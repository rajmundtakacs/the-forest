import { GAME_WIDTH } from "../config.js";
import gameState from "../state.js";

export function startAmbientMusic(scene) {
    const current = scene.sound.get("forest-ambience");
    if (current && current.isPlaying) {
        return current;
    }

    const music = current || scene.sound.add("forest-ambience", { loop: true, volume: 0.45 });
    music.play();
    return music;
}

export function crossfadeAudio(scene, fromKey, toKey, toConfig, durationMs = 1500) {
    const from = scene.sound.get(fromKey);
    const to = scene.sound.add(toKey, toConfig);
    to.play();
    to.setVolume(0);

    if (from && from.isPlaying) {
        const startVol = from.volume;
        scene.tweens.addCounter({
            from: 0,
            to: 1,
            duration: durationMs,
            ease: "sine.inOut",
            onUpdate: (tween) => {
                const t = tween.getValue();
                from.setVolume(startVol * (1 - t));
                to.setVolume(toConfig.volume * t);
            },
            onComplete: () => from.stop(),
        });
    } else {
        scene.tweens.addCounter({
            from: 0,
            to: 1,
            duration: durationMs,
            ease: "sine.inOut",
            onUpdate: (tween) => to.setVolume(toConfig.volume * tween.getValue()),
        });
    }

    return to;
}

export function addMuteButton(scene) {
    const btn = scene.add
        .text(GAME_WIDTH - 10, 6, gameState.muted ? "\ud83d\udd07" : "\ud83d\udd0a", {
            fontSize: "10px",
        })
        .setOrigin(1, 0)
        .setScrollFactor(0)
        .setDepth(100)
        .setInteractive({ useHandCursor: true });

    btn.on("pointerdown", () => {
        gameState.muted = !gameState.muted;
        scene.sound.mute = gameState.muted;
        btn.setText(gameState.muted ? "\ud83d\udd07" : "\ud83d\udd0a");
    });

    scene.sound.mute = gameState.muted;
    return btn;
}
