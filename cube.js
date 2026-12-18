// Minimal host for csTimer's standalone TwistyScene.
const kernel = {getProp: (_, fallback) => fallback}
const requestAnimFrame = callback => requestAnimationFrame(callback)
const cancelRequestAnimFrame = id => cancelAnimationFrame(id)
const scene = new twistyjs.TwistyScene()
document.querySelector('#cube').append(scene.getDomElement())
function setup(moves = [], yellowCross = false) {
  scene.initializeTwisty({
    type:'cube',
    faceColors: yellowCross
      ? [0xffffff,0xff0000,0x00ff00,0xffff00,0xff8800,0x0000ff]
      : [0xffff00,0xff8800,0x00ff00,0xffffff,0xff0000,0x0000ff]
  })
  scene.applyMoves(moves)
}
window.onresize = () => scene.resize()
setup()
window.onkeydown = e => scene.keydown(e)
