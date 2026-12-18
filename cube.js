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

// csTimer expects legacy keyCode values. Use the physical keyboard position
// first so punctuation and non-US layouts work across browser engines.
function cubeKey(e){
  const punctuation={Semicolon:186,Comma:188,Period:190,Slash:191}
  if(/^Key[A-Z]$|^Digit[0-9]$/.test(e.code))return e.code.at(-1).charCodeAt(0)
  if(Object.hasOwn(punctuation,e.code))return punctuation[e.code]
  if(/^[a-z0-9]$/i.test(e.key))return e.key.toUpperCase().charCodeAt(0)
  return {';':186,',':188,'.':190,'/':191}[e.key]||e.keyCode
}
