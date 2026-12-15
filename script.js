const gameConfig = {
    speedPlayer: 190,
    speedEnemy: 130,
    width: 550,
    height: 350,
    jarakAmanSpawnEnemy: 200,
    poinSmall: 5,
    poinBig: 20
}

class Player {
    constructor(x, y, gambar) {
        this.x = x
        this.y = y
        this.gambar = new Image()
        this.gambar.src = gambar
        this.rotation = 0
        this.speed = gameConfig.speedPlayer
        this.lebar = 40;
        this.tinggi = 40;
    }

    drawPlayer(ctx) {
        if (this.gambar.complete) {

            ctx.save()
            ctx.translate(this.x, this.y)
            ctx.rotate(this.rotation)
            ctx.drawImage(
                this.gambar,
                -this.lebar / 2,
                -this.tinggi / 2,
                this.lebar,
                this.tinggi
            )
        }

        ctx.restore()
    }

    updatePosisiPlayer(code, deltaWaktu, lebarCanvas, tinggiCanvas) {
        let arahX = 0;
        let arahY = 0;

        if (code['KeyW'] || code['ArrowUp']) arahY -= 1
        if (code['KeyA'] || code['ArrowLeft']) arahX -= 1
        if (code['KeyS'] || code['ArrowDown']) arahY += 1
        if (code['KeyD'] || code['ArrowRight']) arahX += 1

        if (arahX !== 0 || arahY !== 0) {
            const vektor = Math.sqrt((Math.pow(arahX, 2) + Math.pow(arahY, 2)))
            const normalY = arahY / vektor;
            const normalX = arahX / vektor;

            this.x += normalX * deltaWaktu * this.speed
            this.y += normalY * deltaWaktu * this.speed

            this.rotation = Math.atan2(normalY, normalX) + Math.PI / 2
        }

        if (this.x > lebarCanvas) this.x = 0
        if (this.x < 0) this.x = lebarCanvas
        if (this.y > tinggiCanvas) this.y = 0
        if (this.y < 0) this.y = tinggiCanvas
    }
}

class Enemy {
    constructor(x, y, gambar,) {
        this.x = x + gameConfig.jarakAmanSpawnEnemy
        this.y = y
        this.gambar = new Image()
        this.gambar.src = gambar
        this.rotation = 0
        this.speed = gameConfig.speedEnemy
        this.lebar = 40;
        this.tinggi = 40;
    }
    bergerakDanTangkap(player, deltaWaktu, func) {
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const jarak = Math.sqrt(dx * dx + dy * dy)


        if (jarak <= (this.lebar / 2 + player.lebar / 2)) {
            func?.()
        }
        if (jarak > 0) {

            let arahX = 0;
            let arahY = 0;

            arahX = dx / jarak;
            arahY = dy / jarak;

            this.x += arahX * this.speed * deltaWaktu
            this.y += arahY * this.speed * deltaWaktu
            this.rotation = Math.atan2(arahY, arahX) + Math.PI / 2
        }


    }
    drawEnemy(ctx) {
        if (this.gambar.complete) {
            ctx.save()
            ctx.translate(this.x, this.y)
            ctx.rotate(this.rotation)
            ctx.drawImage(
                this.gambar,
                -this.lebar / 2,
                -this.tinggi / 2,
                this.lebar,
                this.tinggi,
            )

        }
        ctx.restore()
    }
}
class Game {
    constructor(data, canvas) {
        this.data = data
        this.keys = {}
        this.canvas = canvas
        this.canvas.width = gameConfig.width
        this.canvas.height = gameConfig.height
        this.ctx = canvas.getContext('2d')
        this.gameOver = false
        this.isGamePause = false
        this.timer = Number(data.timer)
        this.score = Number(data.score)
        this.timerInterval = null

        this.waktuFrameTerakhir = 0
        this.loopingGame = null

        this.player = new Player(
            this.canvas.width / 2,
            this.canvas.height / 2,
            this.data.pathPlayer
        );

        this.objectSpace = new ObjectSpace(
            this.data.objAmount,
            this.data.pathBigObj,
            this.data.pathSmallObj,
        )
        this.objectSpace.spawnObjects()

        this.enemy = new Enemy(
            this.canvas.width / 2,
            this.canvas.height / 2,
            this.data.pathEnemy
        )
    }

    drawAllElements(ctx) {
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
        ctx.fillStyle = '#28313d'
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height)

        this.player.drawPlayer(ctx)
        this.objectSpace.drawObject(ctx)
        this.enemy.drawEnemy(ctx)
    }

    gameLoop(waktuSekarang) {
        const deltaWaktu = Math.min((waktuSekarang - this.waktuFrameTerakhir) / 1000, 0.05);

        this.waktuFrameTerakhir = waktuSekarang

        if (!this.gameOver && !this.isGamePause) {
            this.player.updatePosisiPlayer(
                this.keys,
                deltaWaktu,
                this.canvas.width,
                this.canvas.height
            )

            const tertangkap = () => {
                this.gameOver = true
                this.stopTimer()
                this.showModal('You Lose!', `You’re caught by the enemy 
                Score : ${this.score}`)
            }

            this.enemy.bergerakDanTangkap(
                this.player,
                deltaWaktu,
                () => tertangkap()
            )
        }

        const poin = this.objectSpace.cekTabrakan(this.player);
        this.score += poin
        this.drawInfo()
        if (!this.gameOver && this.data.timer >= 0 && this.objectSpace.objects.length === 0) {
            this.gameOver = true
            this.stopTimer()
            this.showModal('You Win!', `You collect all objects safely 
                Score : ${this.score}`)
        }
        this.drawAllElements(this.ctx)

        if (isGameStart && !this.gameOver) {
            this.loopingGame = requestAnimationFrame((waktu) => this.gameLoop(waktu))
        }
    }

    siapkanGame() {
        if (this.loopingGame) cancelAnimationFrame(this.loopingGame)
        this.waktuFrameTerakhir = performance.now()
        this.loopingGame = requestAnimationFrame((waktu) => this.gameLoop(waktu))
    }
    showModal(title, desc) {
        const modal = document.getElementById('modal')
        const modalTitle = document.getElementById('modalTitle')
        const modalDesc = document.getElementById('modalDesc')

        const continueBtn = document.getElementById('continueBtn')
        const leftModalBtn = document.getElementById('leftModalBtn')
        const restartModalBtn = document.getElementById('restartModalBtn')
        modal.classList.add('active')
        modal.classList.remove('hidden')
        continueBtn.addEventListener('click', () => this.closeModal())
        restartModalBtn.addEventListener('click', () => this.handleReset())
        leftModalBtn.addEventListener('click', () => this.handleLeft())
        if (this.isGamePause) {
            continueBtn.classList.add('active')
            continueBtn.classList.remove('hidden')

            leftModalBtn.classList.add('hidden')
            leftModalBtn.classList.remove('active')

            restartModalBtn.classList.add('hidden')
            restartModalBtn.classList.remove('active')
        }
        else if (this.gameOver) {
            continueBtn.classList.remove('active')
            continueBtn.classList.add('hidden')

            leftModalBtn.classList.remove('hidden')
            leftModalBtn.classList.add('active')

            restartModalBtn.classList.remove('hidden')
            restartModalBtn.classList.add('active')
        }

        modalTitle.innerText = title
        modalDesc.innerText = desc
    }

    closeModal() {
        this.isGamePause = false
        this.gameOver = false
        const modal = document.getElementById('modal')
        modal.classList.remove('active')
        modal.classList.add('hidden')
    }

    drawInfo() {
        const infoName = document.getElementById('infoName')
        const infoTime = document.getElementById('infoTime')
        const infoScore = document.getElementById('infoScore')

        infoName.innerText = `Nama : ${this.data.playerName}`
        infoTime.innerText = `Waktu : ${String(this.timer)}`
        infoScore.innerText = `Skor : ${String(this.score)}`
    }
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval)
            this.timerInterval = null
        }

    }
    coundownTimer() {
        this.stopTimer()
        this.timerInterval = setInterval(() => {
            if (this.isGamePause || this.gameOver) return
            if (this.timer <= 0) {
                this.stopTimer()
                this.gameOver = true
                this.showModal("Time runs out before collection", 'Try to survive and collect all space objects!')
                return
            }
            this.timer -= 1
            infoTime.innerText = `Waktu : ${String(this.timer)}`
        }, 1000)
    }

    handlePause() {
        if (this.gameOver) return

        if (this.isGamePause) {
            this.closeModal()
        } else {
            this.isGamePause = true
            this.showModal('Game Pause', 'Klik tombol di bawah ini untuk melanjutkan')
        }
    }

    handleReset() {
        this.gameOver = false
        this.objectSpace.spawnObjects()
        this.enemy.x = this.canvas.width / 2 + gameConfig.jarakAmanSpawnEnemy
        this.enemy.y = this.canvas.height / 2
        this.player.x = this.canvas.width / 2
        this.player.y = this.canvas.height / 2
        this.drawAllElements(this.ctx)
        this.stopTimer()
        this.closeModal()
        this.timer = Number(this.data.timer)
        this.score = Number(this.data.score)
        this.drawInfo()
        this.coundownTimer()
        this.siapkanGame()
    }

    handleLeft() {
        this.stopTimer()
        this.closeModal()
        isLobby = true
        isGameStart = false
        renderSection()
    }
}

class ObjectSpace {
    constructor(objAmount, bigObjPath, smallObjPath) {
        this.objAmount = objAmount || 20

        this.bigObj = new Image()
        this.bigObj.src = bigObjPath
        this.bigObj.size = 50

        this.smallObj = new Image()
        this.smallObj.src = smallObjPath
        this.smallObj.size = 25

        this.heightCanvas = gameConfig.height
        this.widthCanvas = gameConfig.width

        this.objects = []
    }

    spawnObjects() {
        this.objects = [];

        for (let index = 0; index < this.objAmount; index++) {
            const isBig = index % 5 === 0;
            const size = isBig ? this.bigObj.size : this.smallObj.size
            const pad = size / 2

            const xObj = pad + Math.random() * (this.widthCanvas - size)
            const yObj = pad + Math.random() * (this.heightCanvas - size)

            this.objects.push({
                x: xObj,
                y: yObj,
                size,
                poin: isBig ? gameConfig.poinBig : gameConfig.poinSmall,
                gambar: isBig ? this.bigObj : this.smallObj
            })
        }
        // console.log(this.objects)
    }

    drawObject(ctx) {
        this.objects.forEach((object) => {
            if (!object.gambar.complete) return
            // console.log(object)
            ctx.drawImage(
                object.gambar,
                object.x - object.size / 2,
                object.y - object.size / 2,
                object.size,
                object.size
            )

        })
    }

    cekTabrakan(player) {
        let totalPoin = 0
        const radiusPlayer = player.lebar / 2

        for (let i = this.objects.length - 1; i >= 0; i--) {
            const obj = this.objects[i];
            const dx = obj.x - player.x;
            const dy = obj.y - player.y;
            const jarak = Math.sqrt(dx * dx + dy * dy)

            if (jarak <= (radiusPlayer + obj.size / 2)) {
                this.objects.splice(i, 1)
                totalPoin += obj.poin
            }
        }

        return totalPoin
    }

}


// Fundamental Elements 
const lobby = document.getElementById('lobby')
const gameplay = document.getElementById('gameplay')
const gameCanvas = document.getElementById('gameCanvas')
const pauseBtn = document.getElementById('pauseBtn')
const restartBtn = document.getElementById('restartBtn')
const leftBtn = document.getElementById('leftBtn')
let isGameStart = false
let isLobby = true
let game = null


// All Change Skin Elements 
const changeSkin = document.querySelectorAll('.skin button')


// All Input & Validate Elements 
const startGameBtn = document.getElementById('startGameBtn')
const validateMsg = document.getElementById('validateMsg')
const inputs = document.querySelectorAll('.inputs span input')


const changeCouple = {
    changeEnemySkin: {
        imgId: 'enemySelect',
        max: 10,
        count: 1,
        prefix: './spaceship/SHIPS vector/ships-'
    },
    changePlayerSkin: {
        imgId: 'playerSelect',
        max: 10,
        count: 2,
        prefix: './spaceship/SHIPS vector/ships-'
    },
    changeBigObjSkin: {
        imgId: 'BigObjSelect',
        max: 8,
        count: 1,
        prefix: './spaceobject/OBJECTS vector/objects-'
    },
    changeSmallObjSkin: {
        imgId: 'smallObjSelect',
        max: 8,
        count: 2,
        prefix: './spaceobject/OBJECTS vector/objects-'
    },
}

changeSkin.forEach(element => {
    element.addEventListener('click', () => {

        const changeWhat = changeCouple[element.id];
        if (!changeWhat) {
            // console.log('ga ada')
            return
        }

        changeWhat.count = changeWhat.count >= changeWhat.max ? 1 : changeWhat.count += 1

        const pilihanSekarang = String(changeWhat.count).padStart(2, '0')
        const img = document.getElementById(changeWhat.imgId)
        img.src = `${changeWhat.prefix}${pilihanSekarang}.svg`


        dataUser.pathEnemy = document.getElementById('enemySelect').src;
        dataUser.pathPlayer = document.getElementById('playerSelect').src;
        dataUser.pathBigObj = document.getElementById('BigObjSelect').src;
        dataUser.pathSmallObj = document.getElementById('smallObjSelect').src

        validateInputs()
    })
});



const dataUser = {
    playerName: '',
    timer: 0,
    objAmount: 20,
    score: 0,
    pathEnemy: '',
    pathPlayer: '',
    pathBigObj: '',
    pathSmallObj: ''
}

document.addEventListener('DOMContentLoaded', () => {
    dataUser.pathEnemy = document.getElementById('enemySelect').src;
    dataUser.pathPlayer = document.getElementById('playerSelect').src;
    dataUser.pathBigObj = document.getElementById('BigObjSelect').src;
    dataUser.pathSmallObj = document.getElementById('smallObjSelect').src
})


const validateInputs = () => {
    validateMsg.style.opacity = 0
    const condition = (
        !dataUser.playerName.trim() ||
        Number(dataUser.timer < 0) ||
        Number(dataUser.objAmount < 0) ||
        dataUser.pathEnemy === dataUser.pathPlayer ||
        dataUser.pathBigObj === dataUser.pathSmallObj
    )
    startGameBtn.disabled = condition;
    if (condition) {
        validateMsg.style.opacity = 1
        validateMsg.innerText = 'Validasii Gagal! Perhatikan nilai yang anda input & gambar tidak boleh sama'
    }
}

inputs.forEach(input => {
    input.addEventListener('input', (e) => {
        dataUser[e.target.name] = e.target.value
        validateInputs()
    })
});

const renderSection = () => {
    if (isLobby) {
        lobby.classList.add('active')
        lobby.classList.remove('hidden')
        gameplay.classList.remove('active')
        gameplay.classList.add('hidden')
    } else {
        lobby.classList.remove('active')
        lobby.classList.add('hidden')
        gameplay.classList.add('active')
        gameplay.classList.remove('hidden')
    }
}


renderSection()
const handleStart = () => {
    isGameStart = true
    isLobby = false

    renderSection()

    game = new Game(dataUser, gameCanvas)
    game.drawInfo()
    game.coundownTimer()
    game.siapkanGame()
}

startGameBtn.addEventListener('click', () => handleStart())
pauseBtn.addEventListener('click', () => {
    game.handlePause()
})
restartBtn.addEventListener('click', () => {
    game.handleReset()
})
leftBtn.addEventListener('click', () => {
    game.handleLeft()
})


window.addEventListener('keydown', (e) => {

    if (!isGameStart || !game) return
    game.keys[e.code] = true

    if (e.code == 'KeyP' && !game.gameOver) {
        game.handlePause()
    }
})
window.addEventListener('keyup', (e) => {
    if (!game) return
    game.keys[e.code] = false
})
