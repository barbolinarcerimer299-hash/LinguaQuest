export default class MenuScene extends Phaser.Scene {
    constructor() {
        super("MenuScene");
    }

    create() {
        this.cameras.main.setBackgroundColor("#FFEEAA");

        // Título
        this.add.text(450, 120, "LinguaQuest", {
            fontFamily: "Arial",
            fontSize: "48px",
            color: "#4CAF50",
            fontStyle: "bold"
        }).setOrigin(0.5);

        // Imagen pajarito
        this.add.image(450, 200, "duoBird").setScale(0.3);

        // Botón jugar
        let btn = this.add.rectangle(450, 400, 260, 60, 0xffffff, 0)
            .setStrokeStyle(3, 0x4CAF50)
            .setInteractive({ useHandCursor: true });
        this.add.text(450, 400, "Play / Jugar", { fontSize: "26px", fontFamily: "Arial", color: "#4CAF50" }).setOrigin(0.5);

        btn.on("pointerover", () => btn.setFillStyle(0xC8FFD0, 1));
        btn.on("pointerout", () => btn.setFillStyle(0xffffff, 0));
        btn.on("pointerdown", () => this.scene.start("GameScene", { language: "en" }));
    }
}
