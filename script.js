const lobby = document.getElementById("lobby");
const playerNameInput = document.getElementById("playerName");
const timerInput = document.getElementById("gameTimer");
const amountInput = document.getElementById("amountObj");
const start = document.getElementById("start");

const gameView = document.getElementById("gameView");
const nameDisplay = document.getElementById("nameDisplay");
const scoreDisplay = document.getElementById("scoreDisplay");
const timerDisplay = document.getElementById("timerDisplay");

const notif = document.getElementById("notif");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");
const exitBtn = document.getElementById("exitBtn");

// start.addEventListener("click", () => {
//     if (!playerNameInput.value || !timerInput.value || !amountInput.value) {
//         alert("Please fill all the fields");
//         return;
//     }
//     const playerName = playerNameInput.value;
//     const timer = parseInt(timerInput.value);
//     const amount = parseInt(amountInput.value);
//     const game = new Game(playerName, timer, amount);
// });

class Game {
    constructor(name, time, amount) {
        this.initTime = time;

        this.name = name;
        this.time = time;
        this.amountObj = amount;
        this.score = 0;

        this.isStarted = true;
        this.isPaused = false;
        
        this.init();
    }
    
    init() {
        // lobby.style.display = "none";
        gameView.style.display = "block";
        nameDisplay.textContent = `Pemain: ${this.name}`;
        scoreDisplay.textContent = `Score: ${this.score}`;
        timerDisplay.textContent = `Time: ${this.time}`;
        
        pauseBtn.addEventListener("click", this.pauseGame.bind(this));
        restartBtn.addEventListener("click", this.restart.bind(this));
        exitBtn.addEventListener("click", this.exitGame.bind(this));
        
        this.timeCountdown();
    }
    
    timeCountdown() {
        const timerInterval = setInterval(() => {
            if (this.isPaused && !this.isStarted) return;
            this.time--;
            timerDisplay.textContent = `Time: ${this.time}`;
        }, 1000);
    }

pauseGame() {
    this.isPaused = !this.isPaused; // toggle pause/resume

    if (this.isPaused) {
        notif.style.display = "block"; // ✅ pakai display
        notif.textContent = "Game Paused";
    } else {
        notif.style.display = "none";  // resume
    }
}
    
    restart() {
        this.isPaused = false;
        notif.style.display = "none";

        this.score = 0;
        this.time = this.initTime;
        scoreDisplay.textContent = `Score: ${this.score}`;
        timerDisplay.textContent = `Time: ${this.time}`;

    }

    exitGame() {
        this.isStarted = false;
        
        lobby.style.display = "flex";
        gameView.style.display = "none";
        notif.style.display = "none";
        
        this.score = 0;
        this.time = 0;
        this.amountObj = 0;
        this.name = "";
    }
}
const game = new Game('test', 1000, 999);