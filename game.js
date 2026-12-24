const canvas = document.getElementById("dinoGameCanvas")
const ctx = canvas.getContext("2d")

canvas.width = window.innerWidth

// image loading
const dino = new Image()
dino.src = "public/elf.png"

const candyCane = new Image()
candyCane.src = "public/candyCane.png"

const lincolnTunnel = new Image()
lincolnTunnel.src = "public/lincoln-tunnel.jpg"

const christmasTree = new Image()
christmasTree.src = "public/tree.png"

const raccoon = new Image()
raccoon.src = "public/raccoon.png"

const pinkGumdrop = new Image()
pinkGumdrop.src = "public/pink-gumdrop.png"
const blueGumdrop = new Image()
blueGumdrop.src = "public/blue-gumdrop.png"
const purpleGumdrop = new Image()
purpleGumdrop.src = "public/purple-gumdrop.png"

const background = new Image()
background.src = "public/background.png"

const backgroundBackup = new Image()
backgroundBackup.src = "public/background.png"

let numLoadedImages = 0
let totalNumImages = 10
let fontLoaded = false

document.fonts.load('20px "Mountains of Christmas"').then(() => (fontLoaded = true))

function checkLoad() {
    numLoadedImages++
    if (numLoadedImages == totalNumImages && fontLoaded) {
        beginGame()
    }
}

dino.onload = checkLoad
candyCane.onload = checkLoad
lincolnTunnel.onload = checkLoad
christmasTree.onload = checkLoad
pinkGumdrop.onload = checkLoad
blueGumdrop.onload = checkLoad
purpleGumdrop.onload = checkLoad
background.onload = checkLoad
backgroundBackup.onload = checkLoad
raccoon.onload = checkLoad

// proceed now that all images are loaded
function beginGame() {
    const dinoWidth = 70
    const dinoHeight = dinoWidth * (dino.naturalHeight/dino.naturalWidth)

    const initialDinoHeightPos = 200
    let jumpVelInitial = 11
    const downwardAccel = 0.6

    let dinoState = {
        ypos: initialDinoHeightPos, 
        jumpVelCurrent: jumpVelInitial, 
        accel: downwardAccel, 
        isJumping: false, // can be set to true with user input, set back to false when dinoHeightPos == initialDinoHeightPos
        xpos: 0
    }

    const candyCaneWidth = 25
    const candyCaneHeight = candyCaneWidth*(candyCane.naturalHeight/candyCane.naturalWidth)
    const candyCaneSpeed = 6

    let itemTimer = 0
    const itemIncrement = 1000
    const incrementRandomizerRange = 2000
    let randomizedIncrement = incrementRandomizerRange * randn_bm()

    let items = []
    let itemsJumped = 0
    const winCount = 20
    const transitionCount = 10 // # candy canes jumped then transitions into gumdrops as obstacles
    let died = false
    let winning = false

    const lincolnTunnelHeight = 200
    const lincolnTunnelWidth = lincolnTunnelHeight * (lincolnTunnel.naturalWidth / lincolnTunnel.naturalHeight)
    let tunnelOpacity = 1

    const christmasTreeHeight = 200
    const christmasTreeWidth = christmasTreeHeight * (christmasTree.naturalWidth/christmasTree.naturalHeight)

    const raccoonWidth = 75
    const raccoonHeight = raccoonWidth * (raccoon.naturalHeight/raccoon.naturalWidth)
    const raccoonSpeed = 7
    let seenRaccoon = false

    const gumdrops = [pinkGumdrop, blueGumdrop, purpleGumdrop]
    const gumdropWidth = 50
    const gumdropHeights = [] // one for each gumdrop
    for (let i = 0; i < gumdrops.length; i++) {
        gumdropHeights.push(gumdropWidth * (gumdrops[i].naturalHeight / gumdrops[i].naturalWidth))
    }
    const gumdropSpeed = 10

    const backgroundSpeed = candyCaneSpeed
    const backgroundHeight = 300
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

    function checkCollision(dinoX, dinoY, itemX, itemY, itemWidth, itemHeight) {
        let xsame = false
        let ysame = false

        // checking x
        if (dinoX < itemX + itemWidth && dinoX + dinoWidth > itemX) {xsame = true}

        // checking y
        if (dinoY < itemY + itemHeight && dinoY + dinoHeight > itemY) {ysame = true}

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

        itemTimer += timeDiff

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

        // generate new obstacles at randomized time intervals
        console.log(randomizedIncrement)
        if (itemTimer >= itemIncrement + randomizedIncrement) {
            if (itemsJumped < transitionCount) {
                let candyCaneItem = {
                    type: "candyCane", 
                    image: candyCane, 
                    width: candyCaneWidth, 
                    height: candyCaneHeight, 
                    xpos: window.innerWidth, 
                    vel: candyCaneSpeed
                }
                items.push(candyCaneItem)
            } else if (!seenRaccoon) {
                let raccoonItem = {
                    type: "raccoon", 
                    image: raccoon, 
                    width: raccoonWidth, 
                    height: raccoonHeight, 
                    xpos: window.innerWidth, 
                    vel: raccoonSpeed, 
                }
                items.push(raccoonItem)
                seenRaccoon = true
            } else {
                const choice = Math.floor(Math.random()*3)
                let gumdropItem = {
                    type: "gumdrop", 
                    image: gumdrops[choice], 
                    width: gumdropWidth, 
                    height: gumdropHeights[choice], 
                    xpos: window.innerWidth, 
                    vel: gumdropSpeed
                }
                items.push(gumdropItem)
            }
            itemTimer = 0
            randomizedIncrement = incrementRandomizerRange * randn_bm()

        }

        // refresh item list by removing old ones and keeping those currently on the screen
        for (let i = 0; i<items.length; i++) {
            items[i].xpos -= items[i].vel
            if (items[i].xpos + items[i].width <= 0) { // still on screen
                items.splice(i, 1)
                itemsJumped++
            }
        }

        // move background and loop around if necessary
        if (itemsJumped > transitionCount) {
            backgroundX -= gumdropSpeed*0.5 // speed up background speed just marginally
        } else {
            backgroundX -= candyCaneSpeed*0.5
        }
        if (backgroundX < -backgroundWidth) {
            backgroundX = 0
        }

        // check for a collision
        for (let i = 0; i < items.length; i++) {
            let collided = checkCollision(0, dinoState.ypos, items[i].xpos, initialDinoHeightPos + dinoHeight - items[i].height, items[i].width, items[i].height)
            if (collided == true) {
                died = true
            }
        }

        if (itemsJumped >= winCount) {
            winning = true
        }
    }

    // draw current world state
    function draw() {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.filter = "saturate(75%)"
        if (died) {
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            ctx.font = '20px "Mountains of Christmas"'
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
                ctx.drawImage(items[i].image, items[i].xpos, initialDinoHeightPos + dinoHeight - items[i].height, items[i].width, items[i].height)
            }
            ctx.fillStyle = "black"
            ctx.font = '20px "Mountains of Christmas"'
            ctx.fillText("Score: " + String(itemsJumped), window.innerWidth - 90, 30)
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

    function resetOrJump() {
        if (died) {
            // resetting all necessary variables
            died = false
            itemTimer = 0
            itemsJumped = 0
            items = []
            seenRaccoon = false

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

    document.addEventListener("keydown", e => {
        if (e.code === 'Space') {
            resetOrJump()
        }
    })
    document.addEventListener("click", resetOrJump)
}