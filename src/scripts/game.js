const canvas = document.getElementById("dinoGameCanvas")
const ctx = canvas.getContext("2d")

canvas.width = window.innerWidth

const dino = new Image(); 
dino.src = "/elf.png"
const dinoWidth = 150

const initialDinoHeightPos = 200
let jumpVelInitial = 30
const downwardAccel = 3

let dinoState = {
    ypos: initialDinoHeightPos, 
    jumpVelCurrent: jumpVelInitial, 
    accel: downwardAccel, 
    isJumping: false // can be set to true with user input, set back to false when dinoHeightPos == initialDinoHeightPos
}

function update() {
    if (dinoState.isJumping) {
        // note: subtraction because 0 is higher up, higher numbers are lower down
        dinoState.ypos -= dinoState.jumpVelCurrent
        dinoState.jumpVelCurrent -= dinoState.accel // TODO: check if this should come before or after updating position
        if (dinoState.ypos >= initialDinoHeightPos) {
            dinoState.isJumping = false
            dinoState.jumpVelCurrent = jumpVelInitial
            dinoState.ypos = initialDinoHeightPos
        }
    }
}

// draw current world state
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(dino, 0, dinoState.ypos, dinoWidth, dinoWidth*(dino.naturalHeight/dino.naturalWidth))
}

function gameLoop(timestamp) {
    const progress = timestamp - lastRender
    update(progress)
    draw()

    lastRender = timestamp
    window.requestAnimationFrame(gameLoop)
}

let lastRender = 0
window.requestAnimationFrame(gameLoop)

document.addEventListener("keydown", event => {
    if (event.code === 'Space') {
        console.log("space pressed")
        dinoState.isJumping = true
    }
})

document.addEventListener("click", e => {dinoState.isJumping = true})