// Local voices only. Call prepare() from the tap that enables match audio.
// Optional clips are already decoded AudioBuffers, keyed by the same event IDs.
function createVoicePack({context, buffers, output} = {}) {
  const lines = {
    "here":      ["player", "Here!",                       0.46],
    "on":        ["player", "I’m on!",                     0.55],
    "open":      ["player", "I’m open!",                   0.60],

    "welcome":   ["lead",   "Welcome to the sevens.",      1.55],
    "dry":       ["colour", "Perfect for running rugby.",  1.38],
    "rain":      ["colour", "Rain coming down here.",     1.65],
    "night":     ["colour", "I loved the floodlights.",   1.55],

    "break":     ["lead",   "Through the gap!",            0.95],
    "turnover":  ["lead",   "Possession changes hands.",   1.49],
    "intercept": ["lead",   "Picked off!",                 0.88],
    "held":      ["colour", "Held up in the maul.",      1.41],
    "try":       ["lead",   "And there's the try!",        1.23],
    "try2":      ["lead",   "Over they go!",               0.99],
    "equal":     ["lead",   "That try levels it!",         1.27],
    "ahead":     ["lead",   "That puts them ahead!",       1.26],
    "first":     ["lead",   "First try of the match!",     1.32],
    "golden":    ["lead",   "That's the winning try!",     1.23],
    "chase":     ["lead",   "The chase is on!",            1.00],
    "edge":      ["colour", "I’d switch wings now.",      1.40],
    "reply":     ["colour", "Watch the angle there.",     1.40],
    "convert":   ["lead",   "The extras are good.",        1.16],
    "penalty":   ["lead",   "Penalty goes over.",           1.24],
    "drop":      ["lead",   "Drop goal!",                  0.82],
    "miss":      ["lead",   "Off target.",                 0.89],
    "half":      ["lead",   "That's half time.",           1.17],
    "close":     ["colour", "Still anyone's game.",        1.20],
    "draw":      ["lead",   "All square at full time.",    1.49],
    "full":      ["lead",   "And that's full time.",       1.28]
  }
  // A quick match caller and an ex-player. The former calls the action
  // immediately. The latter has time to pick out a small detail or a risk.
  // Never join fragments of device speech. Each entry is a complete breath.
  const alternates = {
    welcome:['Sevens. Here we go.', 'Ready for kick-off.'],
    dry:['A day to move it wide.', 'I’d back the outside runners.'],
    rain:['Two hands in this rain.', 'Wet ball. Watch the bounce.'],
    night:['Lights on. Eyes up.', 'Watch it under the lights.'],
    break:['Away they go!', 'Clean through!', 'A gap, and they’re through!'],
    intercept:['Intercepted!', 'Straight to the opposition!', 'Read it beautifully!'],
    turnover:['Turnover!', 'A change of hands.', 'Back the other way!'],
    chase:['Now the foot race!', 'Boot to ball!', 'Kicked ahead.'],
    held:['I’d want that ball down sooner.', 'All that work. Held up!'],
    edge:['I’d go back the other way.', 'There’s cover out there now.'],
    close:['I’d be watching the clock.', 'Possession’s precious now.'],
    try:['Over the line!', 'A try!', 'They’ve got it down!'],
    try2:['Try scored!', 'Over for the try!', 'And they’re in!'],
    ahead:['That’s the lead!', 'In front with that try!'],
    equal:['All square!', 'They’re level!'],
    convert:['Two more!', 'Converted!', 'Over it goes.'],
    miss:['No joy.', 'The kick stays out.', 'No points there.'],
    penalty:['Three points from the penalty.', 'Over for three!'],
    drop:['Over it goes! A drop goal.', 'Three with the drop!']
  }
  const noVoice = 'unavailable'
  const roles = {
    lead:   {rate: 1.07, pitch: 1.02, volume: 0.86},
    colour: {rate: 0.97, pitch: 0.94, volume: 0.78},
    player: {rate: 1.13, pitch: 1.17, volume: 0.94}
  }
  let synth, Utterance, active
  try {
    synth = globalThis.speechSynthesis
    Utterance = globalThis.SpeechSynthesisUtterance
  } catch (_) {}
  function localVoices() {
    if (!synth || !Utterance) return []
    let voices
    try { voices = synth.getVoices() } catch (_) { return [] }
    const eligible = []
    // Some devices expose the same installed speaker more than once,
    // sometimes labelled "(Enhanced)" or "(Compact)".
    const speaker = v => v.name.trim().toLowerCase().replace(/(?:\s*\((?:enhanced|compact|premium|english \(uk\))\))+$/i, '')
    for (const v of voices || []) {
      // An absent flag or an unspecified voice could select an online service.
      if (!v || v.localService !== true || !/^en[-_](GB|IE|AU|NZ)\b/i.test(v.lang) || typeof v.name !== 'string' || !v.name.trim()) continue
      if (/Grandma|Grandpa|Rocko|Zarvox|Bad News|Good News|Bells|Whisper|Trinoids|Jester|Wobble|Cellos|Organ|Bubbles|Boing|Superstar|Bahh|Albert|Fred|Hysterical/i.test(v.name)) continue
      eligible.push(v)
    }
    const british = eligible.filter(v => /^en[-_]GB\b/i.test(v.lang))
    const rank = v => {
      const name = v.name.toLowerCase()
      const i = ['daniel', 'oliver', 'arthur', 'serena', 'kate', 'stephanie', 'fiona', 'martha', 'malcolm'].findIndex(n => name.includes(n))
      if (i >= 0) return i
      if (/eddy|reed|flo\b|sandy|shelley/i.test(name)) return 20
      return /^en[-_](IE|AU|NZ)/i.test(v.lang) ? 10 : 11
    }
    const out = []
    for (const v of (british.length ? british : eligible).sort((a,b) => rank(a) - rank(b))) {
      if (!out.some(x => (x.voiceURI && x.voiceURI === v.voiceURI) || speaker(x) === speaker(v))) out.push(v)
    }
    return out
  }
  function available() {
    if (context && buffers && Object.keys(lines).every(id => buffers[id]?.duration > 0)) return 'clips'
    const list = localVoices()
    if (!list.length) return noVoice
    if (!/^en[-_]GB\b/i.test(list[0].lang)) return 'English fallback'
    return list.length > 1 ? 'two UK voices' : 'one UK voice'
  }
  function prepare() {
    // Trigger lazy discovery each time. Recheck the list at playback for WebKit.
    if (context?.state === 'suspended') {
      try { context.resume().catch(() => {}) } catch (_) {}
    }
    return available()
  }
  function finish(item, cancel, notify, ok = true) {
    if (active !== item) return
    active = null
    clearTimeout(item.timer)
    if (item.speech) {
      item.speech.onend = item.speech.onerror = item.speech.onstart = null
      if (cancel) { try { synth.cancel() } catch (_) {} }
    }
    if (item.source) {
      item.source.onended = null
      if (cancel) { try { item.source.stop() } catch (_) {} }
      item.source.disconnect()
      item.pan?.disconnect()
    }
    if (notify && typeof item.onend === 'function') item.onend(ok)
  }
  function stop() {
    if (active) finish(active, true, false)
  }
  function clip(buffer, pan, onend) {
    const item = {onend}
    active = item
    try {
      const node = item.source = context.createBufferSource()
      node.buffer = buffer
      if (context.createStereoPanner && Number.isFinite(pan) && pan !== 0) {
        item.pan = context.createStereoPanner()
        item.pan.pan.value = Math.max(-1, Math.min(1, pan))
        node.connect(item.pan)
      }
      ;(item.pan || node).connect(output || context.destination)
      node.onended = () => finish(item, false, true)
      item.timer = setTimeout(() => finish(item, true, true, false), buffer.duration * 1000 + 250)
      node.start()
      return true
    } catch (_) { finish(item, true, false); return false }
  }
  function play(id, pan, onend, matchLine) {
    if (active || !Object.prototype.hasOwnProperty.call(lines, id)) return false
    // Only play the precise phrase that was selected by the match engine.
    const chosen = matchLine || lines[id][1]
    const buffer = buffers?.[id + '/' + chosen] || (chosen === lines[id][1] && buffers?.[id])
    if (context?.state === 'running' &&
        buffer?.duration > 0 && clip(buffer, pan, onend)) return true
    const list = localVoices()
    if (!list.length || synth.speaking || synth.pending || synth.paused) return false
    const [role, text, seconds] = lines[id]
    const voice = list[role === 'lead' ? 0 : role === 'colour' ? 1 : 2] || list[0]
    const item = {onend}
    active = item
    try {
      const u = item.speech = new Utterance(matchLine || text)
      u.voice = voice
      u.lang = voice.lang
      if (!u.voice || u.voice.localService !== true) { finish(item, false, false); return false }
      const settings = roles[role]
      u.rate = settings.rate
      u.volume = settings.volume
      u.pitch = settings.pitch - (voice === list[0] && role === 'colour' ? 0.05 : 0)
      // Web Speech is mono. The runner's clap carries the stereo position.
      u.onend = () => finish(item, false, true)
      u.onerror = () => finish(item, false, true, false)
      function started() {
        if (active !== item) return
        clearTimeout(item.timer)
        item.timer = setTimeout(() => finish(item, true, true, false), role === 'player' ? 600 : Math.max(seconds, (matchLine || text).split(/\s+/).length * 0.39) * 1550 + 350)
      }
      u.onstart = started
      item.timer = setTimeout(() => {
        if (synth.speaking) started()
        else finish(item, true, true, false)
      }, role === 'player' ? 220 : 700)
      synth.speak(u)
      return true
    } catch (_) { finish(item, false, false); return false }
  }
  function text(id, occurrence = 0) {
    if (!Object.prototype.hasOwnProperty.call(lines, id)) return ''
    const set = alternates[id]
    const i = set && occurrence % (set.length + 1)
    return i ? set[i-1] : lines[id][1]
  }
  function hasUKVoice() {
    return localVoices().some(v => /^en[-_]GB\b/i.test(v.lang))
  }
  return {prepare, play, stop, available, text, hasUKVoice}
}
