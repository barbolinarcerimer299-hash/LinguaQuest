export default class ResultScene extends Phaser.Scene {
    constructor() {
        super("ResultScene");
    }

    init(data) {
        this.correct = data.correct || 0;
        this.wrong = data.wrong || 0;
        this.results = data.results || [];
        this.total = this.correct + this.wrong;
        this.percentage = this.total ? Math.round((this.correct / this.total) * 100) : 0;
    }

    create() {
        this.cameras.main.setBackgroundColor("#DFFFE2");

        this.add.text(450, 120, "Results / Resultados", {
            fontFamily: "Arial",
            fontSize: "42px",
            color: "#4CAF50",
            fontStyle: "bold"
        }).setOrigin(0.5);

        this.add.text(450, 200, `Correct / Correctas: ${this.correct}`, {
            fontFamily: "Arial",
            fontSize: "28px",
            color: "#3C8D40"
        }).setOrigin(0.5);

        this.add.text(450, 250, `Wrong / Incorrectas: ${this.wrong}`, {
            fontFamily: "Arial",
            fontSize: "28px",
            color: "#D9534F"
        }).setOrigin(0.5);

        this.add.text(450, 320, `Score / Promedio: ${this.percentage}%`, {
            fontFamily: "Arial",
            fontSize: "32px",
            color: "#4CAF50",
            fontStyle: "bold"
        }).setOrigin(0.5);

        // Mostrar cada respuesta
        let startY = 380;
        this.results.forEach((r, i) => {
            this.add.text(450, startY + i*40, `Q: ${r.question} | Your answer: ${r.selected} | Correct: ${r.correct}`, {
                fontFamily: "Arial",
                fontSize: "20px",
                color: r.selected === r.correct ? "#4CAF50" : "#D9534F"
            }).setOrigin(0.5);
        });

        // Botón para reiniciar el juego
        let restartBtn = this.add.rectangle(450, 550, 260, 70, 0xffffff, 0)
            .setStrokeStyle(3, 0x4CAF50)
            .setInteractive({ useHandCursor: true });

        let restartText = this.add.text(450, 550, "Play Again / Jugar de nuevo", {
            fontFamily: "Arial",
            fontSize: "24px",
            color: "#4CAF50"
        }).setOrigin(0.5);

        restartBtn.on("pointerover", () => restartBtn.setFillStyle(0xC8FFD0, 1));
        restartBtn.on("pointerout", () => restartBtn.setFillStyle(0xffffff, 0));
        restartBtn.on("pointerdown", () => this.scene.start("MenuScene"));
    }
}

