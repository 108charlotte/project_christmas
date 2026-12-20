const canvas = document.getElementById("dinoGameCanvas")
const ctx = canvas.getContext("2d")

canvas.width = window.innerWidth

const dino = new Image()
dino.src = "/elf.png"
const dinoWidth = 70
const dinoHeight = dinoWidth * (dino.naturalHeight/dino.naturalWidth)

const initialDinoHeightPos = 100
let jumpVelInitial = 9
const downwardAccel = 0.5

let dinoState = {
    ypos: initialDinoHeightPos, 
    jumpVelCurrent: jumpVelInitial, 
    accel: downwardAccel, 
    isJumping: false, // can be set to true with user input, set back to false when dinoHeightPos == initialDinoHeightPos
    xpos: 0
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
const winCount = 1
let died = false
let winning = false

const lincolnTunnel = new Image()
lincolnTunnel.src = "/lincoln-tunnel.jpg"
const lincolnTunnelHeight = 200
const lincolnTunnelWidth = lincolnTunnelHeight * (lincolnTunnel.naturalWidth / lincolnTunnel.naturalHeight)
let tunnelOpacity = 1

const christmasTree = new Image()
christmasTree.src = "/tree.png"
const christmasTreeHeight = 200
const christmasTreeWidth = christmasTreeHeight * (christmasTree.naturalWidth/christmasTree.naturalHeight)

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
    let xsame = false
    let ysame = false

    // checking x
    if (dinoX < caneX + candyCaneWidth && dinoX + dinoWidth > caneX) {xsame = true}

    // checking y
    if (dinoY < caneY + candyCaneHeight && dinoY + dinoHeight > caneY) {ysame = true}

    return xsame && ysame
}

function update(timeDiff) {
    // stop all gameplay if dead
    if (died) {return}

    // move dino to lincoln tunnel if winning
    if (winning) {
        if (dinoState.xpos + dinoWidth < window.innerWidth - lincolnTunnelWidth/2) {
            dinoState.xpos += 5
        } else if (tunnelOpacity > 0) {
            tunnelOpacity -= 0.1
        }
        return
    }

    caneTimer += timeDiff

    // jump dino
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

    // generate new candy canes at time intervals
    console.log(randomizedIncrement)
    if (caneTimer >= caneIncrement + randomizedIncrement) {
        let candyCane = {
            xpos: window.innerWidth, 
            vel: candyCaneSpeed, // needs to scale later
        }
        items.push(candyCane)
        caneTimer = 0
        randomizedIncrement = incrementRandomizerRange * randn_bm()
    }

    // refresh candy cane list by removing old ones and keeping those currently on the screen
    let newItems = items
    for (let i = 0; i<items.length; i++) {
        items[i].xpos -= items[i].vel
        if (items[i].xpos + candyCaneWidth <= 0) { // still on screen
            newItems = items.filter(item => item.xpos + candyCaneWidth > 0)
        }
    }
    candyCanesJumped += items.length - newItems.length
    items = newItems

    // move background and loop if necessary
    backgroundX -= candyCaneSpeed*0.5
    if (backgroundX < -backgroundWidth) {
        backgroundX = 0
    }

    // check for a collision
    for (let i = 0; i < newItems.length; i++) {
        let collided = checkCollision(0, dinoState.ypos, newItems[i].xpos, initialDinoHeightPos + dinoHeight - candyCaneHeight)
        if (collided == true) {
            died = true
        }
    }

    if (candyCanesJumped >= winCount) {
        winning = true
    }
}

// draw current world state
function draw() {
    if (died) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.font = "20px Times New Roman"
        ctx.fillStyle = "red"
        const measurements = ctx.measureText("You Lost :(")
        ctx.fillText("You Lost :(", window.innerWidth/2 - measurements.width, 150)
    } else if (winning) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.globalAlpha = 0.3
        ctx.drawImage(background, backgroundX, 0, backgroundWidth, backgroundHeight)
        ctx.drawImage(backgroundBackup, backgroundX+backgroundWidth, 0, backgroundWidth, backgroundHeight)
        ctx.globalAlpha = 1

        if (tunnelOpacity <= 0) {
            ctx.drawImage(christmasTree, window.innerWidth - lincolnTunnelWidth + 10, 0, christmasTreeWidth, christmasTreeHeight) // over to the right from where the tunnel was
            ctx.drawImage(dino, dinoState.xpos, dinoState.ypos, dinoWidth, dinoHeight)

        } else {
            ctx.globalAlpha = tunnelOpacity
            ctx.drawImage(lincolnTunnel, window.innerWidth - lincolnTunnelWidth, 0, lincolnTunnelWidth, lincolnTunnelHeight)
            ctx.globalAlpha = 1
            ctx.drawImage(dino, dinoState.xpos, dinoState.ypos, dinoWidth, dinoHeight)
        }
    } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.globalAlpha = 0.3
        ctx.drawImage(background, backgroundX, 0, backgroundWidth, backgroundHeight)
        ctx.drawImage(backgroundBackup, backgroundX+backgroundWidth, 0, backgroundWidth, backgroundHeight)
        ctx.globalAlpha = 1
        ctx.drawImage(dino, dinoState.xpos, dinoState.ypos, dinoWidth, dinoHeight)
        for (let i = 0; i < items.length; i++) {
            ctx.drawImage(candyCane, items[i].xpos, initialDinoHeightPos + dinoHeight - candyCaneHeight, candyCaneWidth, candyCaneHeight)
        }
        ctx.fillStyle = "black"
        ctx.font = "20px Times New Roman"
        ctx.fillText("Score: " + String(candyCanesJumped), window.innerWidth - 90, 30)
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
        if (died) {
            // resetting all necessary variables
            died = false
            caneTimer = 0
            candyCanesJumped = 0
            items = []

            // reset all dino states
            dinoState.xpos = 0
            dinoState.ypos = initialDinoHeightPos
            dinoState.isJumping = false
            dinoState.jumpVelCurrent = jumpVelInitial
            backgroundX = 0
        } else if (!winning & !dinoState.isJumping) {
            dinoState.isJumping = true
        }
    }
})

document.addEventListener("click", e => {dinoState.isJumping = true})