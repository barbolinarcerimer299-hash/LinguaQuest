export default class GameScene extends Phaser.Scene {
    constructor() {
        super("GameScene");
    }

    init(data) {
        this.language = data.language || "en";
        this.currentLevel = 0;
        this.correctAnswers = 0;
        this.wrongAnswers = 0;
        this.results = []; // Guardar resultados

        // Todos los niveles
        this.levels = {
            en: [
                // 1. Opción múltiple
                { type: "multiple-choice", question: "Select the correct translation for: 'Casa'", options: ["House", "Car", "Dog"], answer: "House" },

                // 2. Matching interactivo
                { type: "matching", pairs: [["House","Casa"],["Dog","Perro"],["Cat","Gato"]] },

                // 3. Fill-in-the-blank
                { type: "fill-in-the-blank", sentence: "I ___ an apple", answer: "eat" },

                // 4. Verdadero/Falso
                { type: "true-false", question: "The sun rises in the east.", answer: true },

                // 5. Ordenar palabras
                { type: "arrange", words: ["world", "Hello"], correctOrder: ["Hello", "world"] }
            ],
            es: [
                { type: "multiple-choice", question: "Selecciona la traducción correcta de: 'House'", options: ["Casa", "Árbol", "Carro"], answer: "Casa" },
                { type: "matching", pairs: [["Casa","House"],["Perro","Dog"],["Gato","Cat"]] },
                { type: "fill-in-the-blank", sentence: "Yo ___ una manzana", answer: "como" },
                { type: "true-false", question: "El sol sale por el este.", answer: true },
                { type: "arrange", words: ["mundo", "Hola"], correctOrder: ["Hola", "mundo"] }
            ]
        };
    }

    create() {
        this.cameras.main.setBackgroundColor("#DFFFE2");
        this.showLevel();
    }

    showLevel() {
        if (this.currentLevel >= this.levels[this.language].length) {
            this.scene.start("ResultScene", {
                correct: this.correctAnswers,
                wrong: this.wrongAnswers,
                results: this.results
            });
            return;
        }

        const level = this.levels[this.language][this.currentLevel];

        if(level.type === "multiple-choice") this.showMultipleChoice(level);
        else if(level.type === "matching") this.showMatching(level);
        else if(level.type === "fill-in-the-blank") this.showFillBlank(level);
        else if(level.type === "true-false") this.showTrueFalse(level);
        else if(level.type === "arrange") this.showArrange(level);
    }

    // ----------------- Opción múltiple -----------------
    showMultipleChoice(level) {
        this.questionText = this.add.text(450, 120, level.question, { fontFamily: "Arial", fontSize: "28px", color: "#4CAF50", wordWrap:{width:750} }).setOrigin(0.5);
        this.optionButtons = [];

        level.options.forEach((option,index)=>{
            let y = 250 + index*90;
            let btn = this.add.rectangle(450, y, 300, 70, 0xffffff, 0).setStrokeStyle(3,0x4CAF50).setInteractive({useHandCursor:true});
            let txt = this.add.text(450,y,option,{fontFamily:"Arial",fontSize:"24px",color:"#4CAF50"}).setOrigin(0.5);

            btn.on("pointerover",()=>btn.setFillStyle(0xC8FFD0,1));
            btn.on("pointerout",()=>btn.setFillStyle(0xffffff,0));
            btn.on("pointerdown",()=>this.checkAnswer(option,level.answer));

            this.optionButtons.push(btn,txt);
        });
    }

    // ----------------- Matching interactivo -----------------
    showMatching(level) {
        this.questionText = this.add.text(450,120,"Match the words!",{fontFamily:"Arial",fontSize:"28px",color:"#4CAF50"}).setOrigin(0.5);
        this.optionButtons = [];
        this.matchPairs = [];

        level.pairs.forEach((pair,i)=>{
            let leftText = this.add.text(150,200+i*60,pair[0],{fontFamily:"Arial",fontSize:"24px",color:"#3C8D40",backgroundColor:"#FFFFFF"}).setOrigin(0,0.5).setInteractive({draggable:true});
            let rightText = this.add.text(650,200+i*60,pair[1],{fontFamily:"Arial",fontSize:"24px",color:"#3C8D40",backgroundColor:"#FFFFFF"}).setOrigin(1,0.5);

            this.optionButtons.push(leftText,rightText);
            this.matchPairs.push({left:leftText,right:rightText,matched:false});
        });

        this.input.on('dragstart',(pointer,gameObject)=>gameObject.setStyle({backgroundColor:"#C8FFD0"}));
        this.input.on('drag',(pointer,gameObject,dragX,dragY)=>{gameObject.x=dragX; gameObject.y=dragY;});
        this.input.on('dragend',(pointer,gameObject)=>{
            let matched=false;
            this.matchPairs.forEach(pair=>{
                if(pair.left===gameObject && !pair.matched){
                    let distance = Phaser.Math.Distance.Between(gameObject.x,gameObject.y,pair.right.x,pair.right.y);
                    if(distance<50){
                        pair.left.x = pair.right.x-100;
                        pair.left.y = pair.right.y;
                        pair.matched = true;
                        gameObject.setStyle({backgroundColor:"#4CAF50", color:"#FFFFFF"});
                        this.correctAnswers++;
                        this.results.push({question:pair.left.text,selected:pair.right.text,correct:pair.right.text});
                        matched=true;
                    }
                }
            });
            if(!matched){
                let i = this.matchPairs.findIndex(p=>p.left===gameObject);
                gameObject.x = 150; gameObject.y = 200 + i*60;
                gameObject.setStyle({backgroundColor:"#FFFFFF",color:"#3C8D40"});
                this.wrongAnswers++;
                this.results.push({question:gameObject.text,selected:"Wrong",correct:this.matchPairs[i].right.text});
            }
            if(this.matchPairs.every(p=>p.matched)){
                this.time.delayedCall(1000,()=>{this.clearLevel(); this.currentLevel++; this.showLevel();});
            }
        });
    }

    // ----------------- Fill-in-the-blank -----------------
    showFillBlank(level){
        this.questionText = this.add.text(450,120,level.sentence,{fontFamily:"Arial",fontSize:"28px",color:"#4CAF50",wordWrap:{width:800}}).setOrigin(0.5);
        let input = document.createElement("input");
        input.type="text"; input.style.position="absolute"; input.style.top="250px"; input.style.left="50%";
        input.style.transform="translateX(-50%)"; input.style.fontSize="24px"; input.style.padding="5px";
        document.body.appendChild(input); input.focus();

        input.addEventListener("keydown",(event)=>{
            if(event.key==="Enter"){
                let userAnswer = input.value.trim();
                if(userAnswer.toLowerCase() === level.answer.toLowerCase()) this.correctAnswers++; else this.wrongAnswers++;
                this.results.push({question:level.sentence,selected:userAnswer,correct:level.answer});
                let feedback = this.add.text(450,450,`Correct answer: ${level.answer}`,{fontFamily:"Arial",fontSize:"24px",color:"#FF5722",fontStyle:"bold"}).setOrigin(0.5);
                input.remove();
                this.time.delayedCall(1500,()=>{feedback.destroy(); this.clearLevel(); this.currentLevel++; this.showLevel();});
            }
        });
    }

    // ----------------- True/False -----------------
    showTrueFalse(level){
        this.questionText = this.add.text(450,120,level.question,{fontFamily:"Arial",fontSize:"28px",color:"#4CAF50"}).setOrigin(0.5);
        this.optionButtons = [];

        ["True","False"].forEach((option,index)=>{
            let y = 250 + index*90;
            let btn = this.add.rectangle(450, y, 300, 70, 0xffffff, 0).setStrokeStyle(3,0x4CAF50).setInteractive({useHandCursor:true});
            let txt = this.add.text(450,y,option,{fontFamily:"Arial",fontSize:"24px",color:"#4CAF50"}).setOrigin(0.5);
            btn.on("pointerover",()=>btn.setFillStyle(0xC8FFD0,1));
            btn.on("pointerout",()=>btn.setFillStyle(0xffffff,0));
            btn.on("pointerdown",()=>{
                let selected = option==="True"?true:false;
                if(selected===level.answer) this.correctAnswers++; else this.wrongAnswers++;
                this.results.push({question:level.question,selected:option,correct:level.answer?"True":"False"});
                let feedback = this.add.text(450,450,`Correct answer: ${level.answer?"True":"False"}`,{fontFamily:"Arial",fontSize:"24px",color:"#FF5722",fontStyle:"bold"}).setOrigin(0.5);
                this.time.delayedCall(1500,()=>{feedback.destroy(); this.clearLevel(); this.currentLevel++; this.showLevel();});
            });
            this.optionButtons.push(btn,txt);
        });
    }

    // ----------------- Ordenar palabras -----------------
    showArrange(level){
        this.questionText = this.add.text(450,120,"Arrange the words!",{fontFamily:"Arial",fontSize:"28px",color:"#4CAF50"}).setOrigin(0.5);
        this.optionButtons = [];

        level.words = Phaser.Utils.Array.Shuffle(level.words); // Mezclar
        level.words.forEach((word,index)=>{
            let txt = this.add.text(200 + index*150, 250, word,{fontFamily:"Arial",fontSize:"24px",color:"#3C8D40",backgroundColor:"#FFFFFF"}).setOrigin(0.5).setInteractive({draggable:true});
            this.optionButtons.push(txt);
        });

        this.input.on('drag',(pointer,gameObject,dragX,dragY)=>{gameObject.x=dragX; gameObject.y=dragY;});

        let checkBtn = this.add.rectangle(450,400,200,60,0xffffff,0).setStrokeStyle(3,0x4CAF50).setInteractive({useHandCursor:true});
        let checkText = this.add.text(450,400,"Check",{fontFamily:"Arial",fontSize:"24px",color:"#4CAF50"}).setOrigin(0.5);

        checkBtn.on("pointerover",()=>checkBtn.setFillStyle(0xC8FFD0,1));
        checkBtn.on("pointerout",()=>checkBtn.setFillStyle(0xffffff,0));
        checkBtn.on("pointerdown",()=>{
            let userOrder = this.optionButtons.map(t=>t.text);
            let correct = JSON.stringify(userOrder)===JSON.stringify(level.correctOrder);
            if(correct) this.correctAnswers++; else this.wrongAnswers++;
            this.results.push({question:"Arrange words",selected:userOrder.join(" "),correct:level.correctOrder.join(" ")});
            let feedback = this.add.text(450,450,`Correct order: ${level.correctOrder.join(" ")}`,{fontFamily:"Arial",fontSize:"24px",color:"#FF5722",fontStyle:"bold"}).setOrigin(0.5);
            this.time.delayedCall(1500,()=>{feedback.destroy(); this.clearLevel(); this.currentLevel++; this.showLevel();});
        });
    }

    // ----------------- Funciones auxiliares -----------------
    checkAnswer(selected,correct){
        if(selected===correct) this.correctAnswers++; else this.wrongAnswers++;
        this.results.push({question:this.levels[this.language][this.currentLevel].question,selected,correct});
        let feedback = this.add.text(450,450,`Correct answer: ${correct}`,{fontFamily:"Arial",fontSize:"24px",color:"#FF5722",fontStyle:"bold"}).setOrigin(0.5);
        this.time.delayedCall(1500,()=>{feedback.destroy(); this.clearLevel(); this.currentLevel++; this.showLevel();});
    }

    clearLevel(){
        if(this.questionText) this.questionText.destroy();
        if(this.optionButtons) this.optionButtons.forEach(obj=>obj.destroy());
        let input = document.querySelector("input"); if(input) input.remove();
    }
}

