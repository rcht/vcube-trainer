const vm=require('node:vm'), fs=require('node:fs')
global.window=global
function load(file){vm.runInThisContext(fs.readFileSync(file+'.js','utf8'))}
load('vendor/threemin')
load('vendor/twisty')
let make
twistyjs.registerTwisty=(_,fn)=>make=fn
load('vendor/twistynnn')
load('cases')
load('drills')
function state(moves){
  const c=make({}, {})
  for(const m of moves)c.advanceMoveCallback(c,m)
  return c.getFacelet()
}
const assert=require('node:assert/strict')
// Orientation signatures from csTimer scramble_333_edit.js oll_map.
const masks=[ 0xeba00, 0xdda00, 0x5b620, 0x6d380, 0x8360b, 0x60b16, 0x1362a, 0x64392, 0x2538a, 0x9944c, 0x9160e, 0x44b13, 0x1a638, 0x2c398, 0x8a619, 0x28b1c, 0x4b381, 0x49705, 0xc9a05, 0x492a5, 0x1455a, 0xa445a, 0x140fa, 0x101de, 0x2047e, 0x2095e, 0x1247a, 0x012af, 0x1138e, 0x232aa, 0x50396, 0x0562b, 0x1839c, 0x2a2b8, 0x4a1d1, 0xc4293, 0x0338b, 0x11a2e, 0x18a3c, 0x8c299, 0x152aa, 0x0954d, 0xe0296, 0x03a2b, 0xa829c, 0x43863, 0x52b12, 0xa560a, 0xe4612, 0xec450, 0x1ab18, 0x53942, 0x54712, 0x1570a, 0x1c718, 0xaaa18, 0x082bd,]
function mask(s){
 return parseInt([...s.slice(0,4)+s.slice(5,9)+[18,9,45,36].map(i=>s.slice(i,i+3)).join('')].reverse().map(x=>+(x==='U')).join(''),2)
}
for(const {name,alg} of OLL){
 const nums=['','U','U2',"U'"].map(u=>masks.indexOf(mask(state([...inverse(parse(alg)),...parse(u)])))+1)
 assert(nums.includes(+name),name)
}
const pictures={}
for(const mode of ['OLL','PLL']){
 const cases=mode==='OLL'?OLL:PLL
 assert.equal(cases.length,mode==='OLL'?57:21)
 pictures[mode]={}
 for(const item of cases){
   const moves=scramble(mode,item)
   const s=state(moves)
   assert(complete(s,'F2L'))
   assert.equal(complete(s,'OLL'),mode==='PLL')
   assert(!complete(s,mode))
   const end=state([...moves,...parse(item.alg)])
   assert(complete(end,mode))
   assert.equal(complete(end,'PLL'),mode==='PLL')
   pictures[mode][item.name]=state(inverse(parse(item.alg)))
 }
}
const signatures=new Set()
for(const {alg,name} of PLL){
 const variants=['','U','U2',"U'"].map(u=>{
   const s=state([...inverse(parse(alg)),...parse(u)])
   const row=[18,9,45,36].map(i=>s.slice(i,i+3)).join('')
   return [...row].map(c=>row.indexOf(c)).join(',')
 })
 assert(!signatures.has(variants.sort()[0]),name)
 signatures.add(variants[0])
}
for(const rotation of ['','x','x2',"x'",'z',"z'"]){
 const s=state(parse("R U R' "+rotation))
 assert(complete(s,'Cross'))
 assert(!complete(s,'F2L'))
 assert(!complete(state(parse("D "+rotation)),'Cross'))
 assert(complete(state(parse("U "+rotation)),'OLL'))
}
for(let i=0;i<100;i++)assert(complete(state(scramble('F2L')),'Cross'))
const data='const pictures = '+JSON.stringify(pictures,null,2)+'\n'
if(process.argv.includes('--generate'))fs.writeFileSync('pictures.js',data)
else assert.equal(fs.readFileSync('pictures.js','utf8'),data)
console.log('78 cases, rotation checks and F2L setups passed')
