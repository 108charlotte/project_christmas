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
const candyCaneWidth = 25
const candyCaneHeight = candyCaneWidth*(candyCane.naturalHeight/candyCane.naturalWidth)
const candyCaneSpeed = 5

let caneTimer = 0
const caneIncrement = 1000
const incrementRandomizerRange = 2000
let randomizedIncrement = incrementRandomizerRange * randn_bm()

let items = []
let candyCanesJumped = 0
const winCount = 30

const background = new Image()
background.src = "/background.png"
const backgroundSpeed = candyCaneSpeed
const backgroundBackup = new Image()
backgroundBackup.src = "/background.png"
const backgroundHeight = 200
const backgroundWidth = (background.naturalWidth / background.naturalHeight) * backgroundHeight
let backgroundX = 0

// utility function for randomization from: 
// Source - https://stackoverflow.com/a/49434653
// Posted by joshuakcockrell, modified by community. See post 'Timeline' for change history
// Retrieved 2026-12-19, License - CC BY-SA 4.0

function randn_bm() {
  let u = 0, v = 0;
  while(u === 0) u = Math.random(); //Converting [0,1) to (0,1)
  while(v === 0) v = Math.random();
  let num = Math.sqrt( -2.0 * Math.log( u ) ) * Math.cos( 2.0 * Math.PI * v );
  num = num / 10.0 + 0.5; // Translate to 0 -> 1
  if (num > 1 || num < 0) return randn_bm() // resample between 0 and 1
  return num
}

function checkCollision(dinoX, dinoY, caneX, caneY) {
    // checking x

    // checking y
}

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
    console.log(randomizedIncrement)
    if (caneTimer >= caneIncrement + randomizedIncrement) { // need to randomize later
        let candyCane = {
            xpos: window.innerWidth, 
            vel: candyCaneSpeed, // needs to scale later
        }
        items.push(candyCane)
        caneTimer = 0
        randomizedIncrement = incrementRandomizerRange * randn_bm()
    }
    let newItems = items
    for (let i = 0; i<items.length; i++) {
        items[i].xpos -= items[i].vel
        if (items[i].xpos + candyCaneWidth <= 0) { // still on screen
            newItems = items.filter(item => item.xpos + candyCaneWidth > 0)
        }
    }
    candyCanesJumped += items.length - newItems.length
    items = newItems

    backgroundX -= candyCaneSpeed*0.5
    if (backgroundX < -backgroundWidth) {
        backgroundX = 0
    }

    if (candyCanesJumped >= winCount) {

    }
}

// draw current world state
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.globalAlpha = 0.3
    ctx.drawImage(background, backgroundX, 0, backgroundWidth, backgroundHeight)
    ctx.drawImage(backgroundBackup, backgroundX+backgroundWidth, 0, backgroundWidth, backgroundHeight)
    ctx.globalAlpha = 1
    ctx.drawImage(dino, 0, dinoState.ypos, dinoWidth, dinoHeight)
    for (let i = 0; i < items.length; i++) {
        ctx.drawImage(candyCane, items[i].xpos, initialDinoHeightPos + dinoHeight - candyCaneHeight, candyCaneWidth, candyCaneHeight)
    }
    ctx.font = "20px Times New Roman"
    ctx.fillText("Score: " + String(candyCanesJumped), window.innerWidth - 85, 30)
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