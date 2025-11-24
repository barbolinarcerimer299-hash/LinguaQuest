import BootScene from "./scenes/BootScene.js";
import PreloadScene from "./scenes/PreloadScene.js";
import MenuScene from "./scenes/MenuScene.js";
import GameScene from "./scenes/GameScene.js";
import ResultScene from "./scenes/ResultScene.js";

const config = {
    type: Phaser.AUTO,
    width: 900,
    height: 600,
    backgroundColor: "#DFFFE2",
    scene: [BootScene, PreloadScene, MenuScene, GameScene, ResultScene]
};

const game = new Phaser.Game(config);
