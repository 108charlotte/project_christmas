const canvas = document.getElementById("dinoGameCanvas")
const ctx = canvas.getContext("2d")

canvas.width = window.innerWidth

const dino = new Image(); 
dino.src = "/elf.png"

dino.onload = () => {
    ctx.drawImage(dino, 0, 200, 150, 150*(dino.naturalHeight/dino.naturalWidth)) // scaled height
}