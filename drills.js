function parse(alg) {
  return alg.trim().split(/\s+/).filter(Boolean).map(([f,s])=>{
    const axis = {x:'R',y:'U',z:'F',M:'L',E:'D',S:'F'}[f] || f.toUpperCase()
    const slice = 'MES'.includes(f)
    return [slice?2:1,'xyz'.includes(f)?3:slice||f!==axis?2:1,axis,s==="'"?-1:s==='2'?2:1]
  })
}
function inverse(moves) {
  return moves.slice().reverse().map(([a,b,f,n])=>[a,b,f,-n])
}

// Each face's normal, right and down vectors in URF coordinates.
const axes = [
  [[1,0,0],[0,1,0],[0,0,1]], [[0,1,0],[0,0,-1],[-1,0,0]],
  [[0,0,1],[0,1,0],[-1,0,0]], [[-1,0,0],[0,1,0],[0,0,-1]],
  [[0,-1,0],[0,0,1],[-1,0,0]], [[0,0,-1],[0,-1,0],[-1,0,0]]
]
const stickers = axes.flatMap(([normal,right,down],face)=>
  Array.from({length:9},(_,i)=>({
    center:face*9+4,
    pos:normal.map((n,j)=>n+(i%3-1)*right[j]+(Math.floor(i/3)-1)*down[j])
  })))
// Group each bottom corner with the middle edge above it. Precompute
// for every possible cross direction so rotations are free during inspection.
const goals = axes.map((_,face)=>{
  const axis=face%3, sign=face<3?1:-1
  const cross=[], top=[], pairs={}
  stickers.forEach(({pos},i)=>{
    const height=pos[axis]*sign
    const side=pos.filter((_,j)=>j!==axis)
    if(height===-1) top.push(i)
    else if(side.every(Boolean)) (pairs[side]??=[]).push(i)
    else if(height===1) cross.push(i)
  })
  return {cross,top,pairs:Object.values(pairs)}
})
function complete(s,mode){
  const matches=i=>s[i]===s[stickers[i].center]
  if(mode==='PLL') return stickers.every((_,i)=>matches(i))
  if(mode==='Cross'){
    return goals.some(({cross,pairs})=>
      cross.every(matches) && pairs.some(pair=>pair.every(matches)))
  }
  const {cross,top,pairs}=goals[axes.findIndex((_,i)=>s[i*9+4]==='D')]
  if(!cross.every(matches)) return false
  if(!pairs.every(pair=>pair.every(matches))) return false
  return mode==='F2L'||top.every(i=>s[stickers[i].center]!=='U'||matches(i))
}
const pick=items=>items[Math.floor(Math.random()*items.length)]
function scramble(mode,item){
  if(mode==='PLL') return inverse(parse(item.alg))
  if(mode==='OLL') return [...inverse(parse(pick(PLL).alg)),...inverse(parse(item.alg))]
  if(mode==='F2L'){
    // Remove only the front-right pair, varying orientation and separation.
    const trigger=()=>pick(["R @ R'","F' @ F"]).replace('@',pick(['U',"U'",'U2']))
    return parse([...Array(1+Math.floor(Math.random()*5)).fill().map(trigger),pick(['','U',"U'",'U2'])].join(' '))
  }
  let prev
  return Array.from({length:25},()=>{
    const axis=pick([0,1,2].filter(i=>i!==prev))
    prev=axis
    return [1,1,pick(['UD','RL','FB'][axis]),pick([1,-1,2])]
  })
}

// Store the remaining solution backwards. Each new input prepends its
// inverse, merging adjacent turns of the same layer (R R -> R2).
function prependUndo(stack,[first,last,face,power]){
  let symbol=face
  if(first===3){
    face='DLBURF'['URFDLB'.indexOf(face)]
    symbol=face
    power=-power
  }else if(first===2){
    symbol={R:'M',L:'M',F:'S',B:'S',U:'E',D:'E'}[face]
    if('RBU'.includes(face))power=-power
  }else if(last===3){
    symbol={R:'x',L:'x',U:'y',D:'y',F:'z',B:'z'}[face]
    if('LDB'.includes(face))power=-power
  }else if(last===2)symbol=face.toLowerCase()
  const previous=stack.at(-1)
  const count=previous?.[0]===symbol?stack.pop()[1]:0
  const turns=(count-power+4)%4
  if(turns)stack.push([symbol,turns])
}
function solution(alg){
  const stack=[]
  for(const move of inverse(parse(alg)))prependUndo(stack,move)
  return stack
}
function notation(stack){
  return stack.slice().reverse().map(([f,n])=>f+['','','2',"'"][n]).join(' ')
}

// Once execution starts, keep the last setup hint even if the user undoes
// the move or hides the hint. A new attempt creates a fresh hint.
function createHint(alg){
  const stack=solution(alg)
  let frozen=false
  return {
    move(turn){
      if(frozen)return
      const [first,last,face]=turn
      if(first===1 && (last===3 || (last===1 && face==='U'))){
        prependUndo(stack,turn)
      }else{
        frozen=true
      }
    },
    text:()=>notation(stack)
  }
}
