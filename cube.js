// Minimal host for csTimer's standalone TwistyScene.
Math.TAU = 2 * Math.PI
const kernel = {getProp: (_, fallback) => fallback}
const scene = new twistyjs.TwistyScene()
document.querySelector('#cube').append(scene.getDomElement())
function setup(moves = [], yellowCross = false) {
  scene.initializeTwisty({
    type:'cube', scale:0.9,
    faceColors: yellowCross
      ? [0xffffff,0xff0000,0x00ff00,0xffff00,0xff8800,0x0000ff]
      : [0xffff00,0xff8800,0x00ff00,0xffffff,0xff0000,0x0000ff]
  })
  scene.applyMoves(moves)
}
window.onresize = () => scene.resize()
const requestAnimFrame = callback => requestAnimationFrame(callback)
