const canvas = document.getElementById("dinoGameCanvas")
const ctx = canvas.getContext("2d")

canvas.width = window.innerWidth

const dino = new Image()
dino.src = "/elf.png"
const dinoWidth = 70
const dinoHeight = dinoWidth * (dino.naturalHeight/dino.naturalWidth)

const initialDinoHeightPos = 100
let jumpVelInitial = 13
const downwardAccel = 1

let dinoState = {
    ypos: initialDinoHeightPos, 
    jumpVelCurrent: jumpVelInitial, 
    accel: downwardAccel, 
    isJumping: false // can be set to true with user input, set back to false when dinoHeightPos == initialDinoHeightPos
}

const candyCane = new Image()
candyCane.src = "/candyCane.png"
const candyCaneWidth = 30
const candyCaneHeight = candyCaneWidth*(candyCane.naturalHeight/candyCane.naturalWidth)
const candyCaneSpeed = 5

let caneTimer = 0
const caneIncrement = 1000
let items = []

const background = new Image()
background.src = "/background.png"
const backgroundSpeed = candyCaneSpeed


function update(timeDiff) {
    caneTimer += timeDiff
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
    // generate new candy canes at intervals
    if (caneTimer >= caneIncrement) { // need to randomize later
        let candyCane = {
            xpos: window.innerWidth, 
            vel: candyCaneSpeed, // needs to scale later
        }
        items.push(candyCane)
        caneTimer = 0
    }
    let newItems = items
    for (let i = 0; i<items.length; i++) {
        items[i].xpos -= items[i].vel
        if (items[i].xpos + candyCaneWidth <= 0) { // still on screen
            newItems = items.filter(item => item.xpos + candyCaneWidth > 0)
        }
    }
    items = newItems
    console.log(newItems)
}

// draw current world state
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(dino, 0, dinoState.ypos, dinoWidth, dinoHeight)
    for (let i = 0; i < items.length; i++) {
        ctx.drawImage(candyCane, items[i].xpos, initialDinoHeightPos + dinoHeight - candyCaneHeight, candyCaneWidth, candyCaneHeight)
    }
}

function gameLoop(timestamp) {
    let timeDiff = timestamp - lastRender
    update(timeDiff)
    draw()

    lastRender = timestamp
    window.requestAnimationFrame(gameLoop)
}

let lastRender = 0
window.requestAnimationFrame(gameLoop)

document.addEventListener("keydown", event => {
    if (event.code === 'Space') {
        dinoState.isJumping = true
    }
})

document.addEventListener("click", e => {dinoState.isJumping = true})