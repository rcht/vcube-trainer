const el=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const modes={OLL,PLL,Cross:null,F2L:null}
let mode='OLL', item, moves, started, done, reveal=false, loading=false
let yellowCross=false
let hint
let records={}
try { records=JSON.parse(localStorage.getItem('vcube-times-v1'))||{} } catch {}
const session=()=>mode+(mode==='Cross'?Number(yellowCross):'')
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
  if(phase===0&&item){
    hint.move(move)
    if(reveal)showHint()
  }
  if(phase===0&&!started&&move[1]!==3){
    started=ts
    el('status').textContent=''
    updateTime()
  }
  if(phase!==2||!started||!complete(scene.getTwisty().getFacelet(),mode))return
  const ms=ts-started
  started=null
  done=true
  showHint()
  el('time').textContent=format(ms)
  el('time').className='done'
  historyFor(item?.name).push(ms)
  el('status').textContent='Solved · Space for next'
  try{localStorage.setItem('vcube-times-v1',JSON.stringify(records))}
  catch{el('status').textContent+=' · History saved in memory only'}
  renderHistory()
})
function showHint(){
  el('hint').hidden=!item
  el('color').hidden=mode!=='Cross'
  el('hint').textContent=reveal?'Hide algorithm':'Show algorithm'
  el('algorithm').textContent=reveal&&item&&!done?hint.text():''
}
function loadCase(selected,retry=false){
  loading=true
  started=null
  done=false
  if(!retry)item=selected||(modes[mode]?pick(modes[mode].filter(c=>c!==item)):null)
  do {
    if(!retry)moves=scramble(mode,item)
    setup(moves,mode==='Cross'&&Number(yellowCross)===1)
  }while(!retry&&complete(scene.getTwisty().getFacelet(),mode))
  hint=item?createHint(item.alg):null
  loading=false
  el('time').textContent='0.00'
  el('time').className=''
  el('label').textContent=item?mode+' '+item.name:mode==='Cross'?'Any cross + any pair':'F2L · Front-right pair'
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
el('color').onclick=()=>{
  yellowCross=!yellowCross
  el('color').textContent=yellowCross?'Yellow down ⇄':'White down ⇄'
  loadCase()
}
el('hint').onclick=()=>{reveal=!reveal;showHint()}
el('help').onclick=()=>dialog.showModal()
el('keys').innerHTML=['R I K','U J F','F H G','L D E','D S L','B W O','x T N','y ; A','z P Q','M 5 X','r U M','l V R','u , C','d Z /','E 2 9','S 0 1'].map(row=>{
  const [f,k,i]=row.split(' ')
  return '<div>'+f+' <kbd>'+k+'</kbd> '+f+"′ <kbd>"+i+'</kbd></div>'
}).join('')
window.addEventListener('keydown',e=>{
  if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
  if(e.key==="Enter"){
    e.preventDefault()
    if(!e.repeat)loadCase(item,true)
    return
  }
  const keyCode=cubeKey(e)
  if(![27,32,37,38,39,40,186,188,190,191].includes(keyCode)&&
    !(keyCode>=48&&keyCode<=57)&&!(keyCode>=65&&keyCode<=90))return
  e.preventDefault()
  e.stopPropagation()
  if(e.repeat)return
  if(keyCode===32)loadCase()
  else if(keyCode===27)loadCase(item,true)
  else if(!done)scene.keydown({keyCode})
},true)

function diagram(name){
  const s=pictures[mode][name]
  const colors={U:'#ffda35',F:'#26b976',R:'#ff8a2c',L:'#ee4958',B:'#4678ee'}
  const rect=(i,x,y,w=9,h=9)=>{
    const fill=mode==='OLL'&&s[i]!=='U'?'#cbd1dc':colors[s[i]]
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${fill}"/>`
  }
  let drawing=''
  for(let i=0;i<3;i++){
    const p=6+i*10
    for(let j=0;j<3;j++)drawing+=rect(i*3+j,6+j*10,p)
    drawing+=rect(47-i,p,0,9,4)+rect(18+i,p,37,9,4)
    drawing+=rect(38-i,0,p,4,9)+rect(9+i,37,p,4,9)
  }
  return '<svg width="47" viewBox="0 0 41 41" aria-hidden="true">'+drawing+'</svg>'
}
function average(times,n,trim=false){
  if(times.length<n)return '—'
  const sorted=times.slice(-n).sort((a,b)=>a-b)
  const sample=trim?sorted.slice(1,-1):sorted
  return format(sample.reduce((a,b)=>a+b,0)/sample.length)
}
function renderHistory(){
  const panel=el('history')
  panel.replaceChildren()
  panel.className=item?'grid':''
  if(item){
    el('summary').innerHTML='<b>'+mode+' cases</b><small>Last 10 avg</small>'
    for(const c of modes[mode]){
      const times=historyFor(c.name)
      const button=document.createElement('button')
      button.title=mode+' '+c.name+' · '+times.length+' solves'
      button.className=c===item?'chosen':''
      button.innerHTML=diagram(c.name)+'<b>'+c.name+'</b><small>'+average(times,10)+'</small>'
      button.onclick=()=>{loadCase(c);if(innerWidth<=600)window.scrollTo(0,0)}
      panel.append(button)
    }
    const active=panel.querySelector('.chosen')
    const aside=panel.parentElement
    if(innerWidth>600){
      const y=active.offsetTop
      if(y<aside.scrollTop||y+active.offsetHeight>aside.scrollTop+aside.clientHeight-60)
        aside.scrollTop=Math.max(0,y-aside.clientHeight/2+80)
    }
    return
  }
  const times=historyFor()
  el('summary').innerHTML='<b>Solves</b><small>'+times.length+' attempts</small>'
  const table=document.createElement('table')
  table.innerHTML='<thead><tr><th>#</th><th>Time</th><th>ao5</th><th>ao12</th></tr></thead>'
  const body=table.createTBody()
  times.forEach((ms,i)=>{
    const recent=times.slice(Math.max(0,i-11),i+1)
    const row=body.insertRow(0)
    for(const value of [i+1,format(ms),average(recent,5,true),average(recent,12,true)])
      row.insertCell().textContent=value
  })
  panel.append(table)
  if(!times.length)panel.insertAdjacentHTML('beforeend','<p>Completed solves will appear here.</p>')
  panel.parentElement.scrollTop=0
}
document.querySelector('[data-mode]').click()
