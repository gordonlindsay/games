import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const packSource = readFileSync(new URL('../src/voice-pack.js',import.meta.url),'utf8')
const lines = JSON.parse(packSource.match(/const lines = (\{[\s\S]*?\n  \})/)[1])
assert.equal(Object.keys(lines).length,28)
const voice = (name,lang='en-GB',localService=true) => ({name,lang,localService})
const daniel = voice('Daniel')
const british = [voice('Grandma'),voice('Eddy (English (UK))'), voice('Serena'), daniel, voice('Daniel'), voice('Google UK English Male','en-GB',false), voice('Sam','en-US')]
let checks = 0
const eq = (a,b) => { assert.deepEqual(a,b); checks++ }
function factory(voices, extra = {}, options = {}) {
  let spoken = [], cancelled = 0, timers = new Map(), counter = 0
  const synth = {
    getVoices() { return voices },
    speak(u) { spoken.push(u) },
    cancel() { cancelled++ }
  }
  const pack = vm.runInNewContext(packSource+';createVoicePack(options)', {
    speechSynthesis:synth,
    SpeechSynthesisUtterance:class { constructor(text){this.text=text} },
    setTimeout(fn,ms) { timers.set(++counter,{fn,ms}); return counter },
    clearTimeout(id) { timers.delete(id) },
    options, ...extra
  })
  return {pack, synth, spoken, timers, cancelled:()=>cancelled}
}
for (const [voices, status] of [
  [british,'two UK voices'], [[voice('Daniel'),daniel],'one UK voice'],
  [[voice('Sam','en-US')],'unavailable'], [[voice('Moira','en-IE')],'English fallback'], [[], 'unavailable'],
  [[voice('Google UK','en-GB',false), {name:'Could be remote',lang:'en-GB'}, voice('Siri','fr-FR'),voice('Rocko')], 'unavailable']
]) {
  const {pack, spoken, cancelled} = factory(voices)
  eq(pack.prepare(), status)
  eq(pack.available(), status)
  eq(pack.hasUKVoice(),status.endsWith('UK voices') || status.endsWith('UK voice'))
  eq(pack.text('unknown'),'')
  eq(pack.text('constructor'),'')
  eq(pack.play('__proto__',0),false)
  eq(pack.play('toString',0),false)
  eq(pack.play('unknown',0),false)
  eq(pack.play('welcome',0), status !== 'unavailable')
  pack.stop()
  eq(spoken.length,status === 'unavailable' ? 0 : 1)
  eq(cancelled(),spoken.length)
}
{
  const {pack, spoken, timers, cancelled} = factory(british)
  let ends=0
  for (const [id,[role,text]] of Object.entries(lines)) {
    eq(pack.play(id,0,()=>ends++),true)
    eq(pack.play('here',-1),false)
    const u=spoken.at(-1)
    eq(u.voice.localService,true)
    eq(u.lang,'en-GB')
    eq(u.voice.name,{lead:'Daniel',colour:'Serena',player:'Eddy (English (UK))'}[role])
    eq(u.text,text)
    eq(pack.text(id),text)
    eq([...timers.values()][0].ms, role === 'player' ? 220 : 700)
    u.onstart()
    eq(timers.size,1)
    const late=u.onerror
    u.onend()
    late()
    eq(timers.size,0)
    eq(ends,spoken.length)
  }
  eq(cancelled(),0)
}
{
  const {pack, spoken, timers, cancelled, synth} = factory([])
  eq(pack.play('rain'),false)
  synth.getVoices=()=>[daniel]
  eq(pack.play('rain'),true)
  const late=spoken[0].onend
  pack.stop()
  let ends=0
  eq(pack.play('here',-1,()=>ends++),true)
  late()
  eq(ends,0)
  eq(pack.play('on'),false)
  eq(cancelled(),1)
  ;[...timers.values()][0].fn()
  eq(cancelled(),2)
  eq(ends,1)
  eq(timers.size,0)
  eq(pack.play('half',0,()=>ends++),true)
  spoken.at(-1).onerror()
  eq(ends,2)
  pack.stop()
  eq(cancelled(),2)
  for (const flag of ['speaking','pending','paused']) {
    synth[flag]=true
    eq(pack.play('try'),false)
    pack.stop()
    eq(cancelled(),2)
    synth[flag]=false
  }
  synth.getVoices=()=>{throw Error('disabled')}
  eq(pack.play('full'),false)
  synth.getVoices=()=>[daniel]
  synth.speak=()=>{throw Error('policy')}
  eq(pack.play('try2'),false)
  eq(timers.size,0)
}
{
  const {pack} = factory(british,{speechSynthesis:undefined,SpeechSynthesisUtterance:undefined})
  eq(pack.prepare(),'unavailable')
  eq(pack.play('full',0),false)
}
{
  const {pack,spoken} = factory(british,{SpeechSynthesisUtterance:class {get voice(){return null}set voice(v){}}})
  eq(pack.play('dry'),false)
  eq(spoken.length,0)
}
// Voices can have regional spellings, compact and premium copies, or two
// labels for one native URI. None count as an extra person on the desk.
for (const voices of [
  [voice('Daniel (Enhanced)'),voice('daniel (Compact)','en_GB'),daniel],
  [{...daniel,voiceURI:'one'}, {...voice('Other label'),voiceURI:'one'}],
  [voice('Daniel','en-IE'),daniel,voice('Daniel (English (UK)) (Premium)')],
  [daniel,voice('Moira','en-IE'),voice('Serena','en-GB',false)]
]) {
  const {pack, spoken, timers} = factory(voices)
  eq(pack.available(),'one UK voice')
  for (const id of ['convert','reply','open']) {
    eq(pack.play(id),true)
    const u = spoken.at(-1)
    eq(u.voice.localService,true)
    eq(u.voice,spoken[0].voice)
    u.onstart()
    if (id === 'open') eq([...timers.values()][0].ms,600)
    u.onend()
  }
  const [caller,analyst,runner]=spoken
  eq(analyst.rate < caller.rate && caller.rate < runner.rate,true)
  eq(analyst.pitch < caller.pitch && caller.pitch < runner.pitch,true)
}
{
  const {pack, spoken, timers, cancelled} = factory(british)
  const varied = ['welcome','dry','rain','night','break','intercept','turnover','chase','held','edge','close','try','try2','ahead','equal','convert','miss','penalty','drop']
  for (const id of varied) {
    const versions = [0,1,2].map(i=>pack.text(id,i))
    eq(new Set(versions).size,3)
    for (const text of versions) {
      eq(pack.play(id,0,null,text),true)
      eq(spoken.at(-1).text,text)
      eq(text.trim().split(/\s+/).length<=8,true)
      spoken.at(-1).onend()
    }
  }
  for (const id of ['here','on','open']) eq(pack.text(id,3),pack.text(id))
  const done=[]
  for (const id of ['on','convert']) {
    eq(pack.play(id,0,ok=>done.push(ok)),true)
    const u=spoken.at(-1), end=u.onend
    u.onstart()
    ;[...timers.values()][0].fn()
    end()
    eq(timers.size,0)
  }
  eq(cancelled(),2)
  eq(done,[false,false])
}
{
  const call = []
  let panner, node, ended=0
  const context = {
    state:'running',
    destination:'speakers',
    createStereoPanner() { return panner={pan:{value:0}, connect(output){call.push(output)}, disconnect(){call.push('pan gone')}} },
    createBufferSource(){return node={connect(){call.push('source')},start(){call.push('started')},stop(){call.push('stopped')},disconnect(){call.push('source gone')}}}
  }
  const buffers = Object.fromEntries(Object.keys(lines).map(id=>[id,{duration:0.4}]))
  const {pack, spoken, timers} = factory([],{}, {context,buffers,output:'mix'})
  eq(pack.available(),'clips')
  eq(pack.play('reply',0,()=>ended++,'Every kicker wants that spot.'),false)
  eq(call,[])
  eq(pack.play('on',1.5,()=>ended++),true)
  eq(panner.pan.value,1)
  eq(call,['source','mix','started'])
  node.onended()
  eq(ended,1)
  eq(timers.size,0)
  eq(call.slice(-2),['source gone','pan gone'])
  eq(pack.play('here',-2,()=>ended++),true)
  eq(panner.pan.value,-1)
  pack.stop()
  eq(ended,1)
  eq(call.slice(-3),['stopped','source gone','pan gone'])
  eq(spoken.length,0)
}
console.log(checks + ' local speech checks passed, ' + Object.keys(lines).length + ' lines')
