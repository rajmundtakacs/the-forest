export function drawSittingMan(scene, x, y) {
    const man = scene.add.container(x, y);
    man.add(scene.add.rectangle(0, -24, 10, 10, 0x27303f));
    man.add(scene.add.rectangle(-1, -30, 8, 8, 0xd9b08a));
    man.add(scene.add.rectangle(1, -32, 6, 2, 0x1f2430));
    man.add(scene.add.rectangle(-2, -15, 14, 10, 0x1e2531));

    const fireLight = scene.add.circle(-9, -14, 18, 0xffb067, 0.08);
    man.add(fireLight);
    scene.tweens.add({
        targets: fireLight,
        alpha: { from: 0.05, to: 0.12 },
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
    });

    return man;
}

export function drawStandingMan(scene, x, y) {
    const man = scene.add.container(x, y);
    man.add(scene.add.rectangle(0, -30, 8, 8, 0xd9b08a));
    man.add(scene.add.rectangle(1, -32, 6, 2, 0x1f2430));
    man.add(scene.add.rectangle(0, -18, 12, 14, 0x1e2531));
    man.add(scene.add.rectangle(-3, -8, 4, 10, 0x202734));
    man.add(scene.add.rectangle(3, -8, 4, 10, 0x202734));
    return man;
}
