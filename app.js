const el=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const modes={OLL,PLL,Cross:null,F2L:null}
let mode='OLL', item, moves, started, done, reveal=false, loading=false
let records={}
try { records=JSON.parse(localStorage.getItem('vcube-v1'))||{} } catch {}
const session=()=>mode+(mode==='Cross'?el('color').selectedIndex:'')
const historyFor=(name='')=>records[session()+name]??=[]
const format=ms=>(ms/1000).toFixed(2)

function updateTime(){
  if(started){
    el('time').textContent=format(Date.now()-started)
    requestAnimationFrame(updateTime)
  }
}
scene.addMoveListener((move,phase,ts)=>{
  if(loading||done)return
  if(phase===0&&!started&&move[1]!==3){
    started=ts
    el('status').textContent=''
    updateTime()
  }
  if(phase!==2||!started||!complete(scene.getTwisty().getFacelet(),mode))return
  const ms=ts-started
  started=null
  done=true
  el('time').textContent=format(ms)
  el('time').className='done'
  historyFor(item?.name).push(ms)
  el('status').textContent='Solved · Space for next'
  try{localStorage.setItem('vcube-v1',JSON.stringify(records))}
  catch{el('status').textContent+=' · History saved in memory only'}
  renderHistory()
})
function showHint(){
  el('hint').hidden=!item
  el('color').hidden=mode!=='Cross'
  el('hint').textContent=reveal?'Hide algorithm':'Show algorithm'
  el('algorithm').textContent=reveal&&item?item.alg:''
}
function loadCase(selected,retry=false){
  loading=true
  started=null
  done=false
  if(!retry)item=selected||(modes[mode]?pick(modes[mode].filter(c=>c!==item)):null)
  do {
    if(!retry)moves=scramble(mode,item)
    setup(moves,mode==='Cross'&&el('color').selectedIndex===1)
  }while(!retry&&complete(scene.getTwisty().getFacelet(),mode))
  loading=false
  el('time').textContent='0.00'
  el('time').className=''
  el('label').textContent=item?mode+' '+item.name:mode==='Cross'?'Cross + any pair':'F2L · Front-right pair'
  el('status').textContent='Turn to start · Space for next'
  showHint()
  renderHistory()
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
  mode=b.dataset.mode
  document.querySelectorAll('[data-mode]').forEach(t=>t.classList.toggle('active',t===b))
  loadCase()
})
el('next').onclick=()=>loadCase()
el('retry').onclick=()=>loadCase(item,true)
el('color').onchange=()=>{el('color').blur();loadCase()}
el('hint').onclick=()=>{reveal=!reveal;showHint()}
el('help').onclick=()=>dialog.showModal()
el('keys').innerHTML=['R I K','U J F','F H G','L D E','D S L','B W O','x T N','y ; A','z P Q','M 5 X','r U M','l V R','u , C','d Z /','E 2 9','S 0 1'].map(row=>{
  const [f,k,i]=row.split(' ')
  return '<div>'+f+' <kbd>'+k+'</kbd> '+f+"′ <kbd>"+i+'</kbd></div>'
}).join('')
window.onkeydown=e=>{
  if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='SELECT')return
  if(e.repeat)return
  if(e.code==='Space'){e.preventDefault();loadCase()}
  else if(e.key==='Escape')loadCase(item,true)
  else if(!done)scene.keydown(e)
}
function renderHistory(){}
document.querySelector('[data-mode]').click()
