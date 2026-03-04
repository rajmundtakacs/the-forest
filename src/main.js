import { GAME_WIDTH, GAME_HEIGHT } from "./config.js";
import BootScene from "./scenes/BootScene.js";
import TitleScene from "./scenes/TitleScene.js";
import IntroScene from "./scenes/IntroScene.js";
import StoryScene from "./scenes/StoryScene.js";
import Scene2 from "./scenes/Scene2.js";
import Scene3 from "./scenes/Scene3.js";
import ForestPathScene from "./scenes/ForestPathScene.js";
import CabinScene from "./scenes/CabinScene.js";
import ChaseScene from "./scenes/ChaseScene.js";
import EndingScene from "./scenes/EndingScene.js";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  },
  scene: [BootScene, TitleScene, IntroScene, StoryScene, Scene2, Scene3, ForestPathScene, CabinScene, ChaseScene, EndingScene],
});
