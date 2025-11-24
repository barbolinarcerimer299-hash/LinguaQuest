export default class PreloadScene extends Phaser.Scene {
    constructor() {
        super("PreloadScene");
    }

    preload() {
        this.cameras.main.setBackgroundColor("#FFFFFF");

        // Texto de carga
        this.add.text(450, 300, "Loading...", {
            fontFamily: "Arial",
            fontSize: "28px",
            color: "#6CC24A"
        }).setOrigin(0.5);

        // Cargar la imagen
        this.load.image("duoBird", "assets/img/duoBird.png");

        // Al terminar la carga, ir al menú
        this.load.on("complete", () => {
            this.scene.start("MenuScene");
        });
    }

    create() {}
}
