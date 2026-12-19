// Local voices only. Call prepare() from the tap that enables match audio.
// Optional clips are already decoded AudioBuffers, keyed by the same event IDs.
// Languages (src/lang.js): every line here is English, and stays English as a key
// (the clips' names, the runner's label, the caller's own line). It is put into
// the game's language with T_ only as it is spoken, by a local voice of that
// language: in Spanish the union's own country first (es-AR for Argentina, es-ES
// for España), then any Spanish voice; in French, Italian and Japanese France's,
// Italy's and Japan's first. English keeps its British ranking as it was. With no
// local voice in the language, or a line with no translation, nothing is said:
// never English in another language's game. The clips are English, so they play
// in English only.
function createVoicePack({context, buffers, output} = {}) {
  // The same as src/lang.js's K_, here as well so the pack runs on its own (tools/voice-pack.mjs).
  const K_ = phrase => phrase
  const language = () => typeof langCode === 'string' ? langCode : 'en'
  const shown = phrase => typeof T_ === 'function' ? T_(phrase) : phrase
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
    "convert":   ["lead",   "Over it goes.",        1.16],
    "penalty":   ["lead",   "Penalty goes over.",           1.24],
    "drop":      ["lead",   "Drop goal!",                  0.82],
    "miss":      ["lead",   "Off target.",                 0.89],
    "half":      ["lead",   "That's half time.",           1.17],
    "close":     ["colour", "Still anyone's game.",        1.20],
    "draw":      ["lead",   "All square at full time.",    1.49],
    "full":      ["lead",   "And that's full time.",       1.28]
  }
  // The table's lines, marked for translation. tools/voice-pack.mjs reads the
  // table above as plain JSON, so its marks sit here: change a line in both.
  void [K_("Here!"), K_("I’m on!"), K_("I’m open!"), K_("Welcome to the sevens."),
    K_("Perfect for running rugby."), K_("Rain coming down here."), K_("I loved the floodlights."),
    K_("Through the gap!"), K_("Possession changes hands."), K_("Picked off!"), K_("Held up in the maul."),
    K_("And there's the try!"), K_("Over they go!"), K_("That try levels it!"), K_("That puts them ahead!"),
    K_("First try of the match!"), K_("That's the winning try!"), K_("The chase is on!"), K_("I’d switch wings now."),
    K_("Watch the angle there."), K_("Over it goes."), K_("Penalty goes over."), K_("Drop goal!"),
    K_("Off target."), K_("That's half time."), K_("Still anyone's game."), K_("All square at full time."),
    K_("And that's full time.")]
  // A quick match caller and an ex-player. The former calls the action
  // immediately. The latter has time to pick out a small detail or a risk.
  // Never join fragments of device speech. Each entry is a complete breath.
  const alternates = {
    welcome:[K_('Sevens. Here we go.'), K_('Ready for kick-off.')],
    dry:[K_('A day to move it wide.'), K_('I’d back the outside runners.')],
    rain:[K_('Two hands in this rain.'), K_('Wet ball. Watch the bounce.')],
    night:[K_('Lights on. Eyes up.'), K_('Watch it under the lights.')],
    break:[K_('Away they go!'), K_('Clean through!'), K_('A gap, and they’re through!')],
    intercept:[K_('Intercepted!'), K_('Straight to the opposition!'), K_('Read it beautifully!')],
    turnover:[K_('Turnover!'), K_('A change of hands.'), K_('Back the other way!')],
    chase:[K_('Now the foot race!'), K_('Boot to ball!'), K_('Kicked ahead.')],
    held:[K_('I’d want that ball down sooner.'), K_('All that work. Held up!')],
    edge:[K_('I’d go back the other way.'), K_('There’s cover out there now.')],
    close:[K_('I’d be watching the clock.'), K_('Possession’s precious now.')],
    try:[K_('Over the line!'), K_('A try!'), K_('They’ve got it down!')],
    try2:[K_('Try scored!'), K_('Over for the try!'), K_('And they’re in!')],
    ahead:[K_('That’s the lead!'), K_('In front with that try!')],
    equal:[K_('All square!'), K_('They’re level!')],
    convert:[K_('Two more!'), K_('Converted!'), K_('Through the posts.')],
    miss:[K_('No joy.'), K_('The kick stays out.'), K_('No points there.')],
    penalty:[K_('Three points from the penalty.'), K_('Over for three!')],
    drop:[K_('Over it goes! A drop goal.'), K_('Three with the drop!')]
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
    // Some devices expose the same installed speaker more than once,
    // sometimes labelled "(Enhanced)" or "(Compact)".
    const speaker = v => v.name.trim().toLowerCase().replace(/(?:\s*\((?:enhanced|compact|premium|english \(uk\))\))+$/i, '')
    const novelty = /Grandma|Grandpa|Rocko|Zarvox|Bad News|Good News|Bells|Whisper|Trinoids|Jester|Wobble|Cellos|Organ|Bubbles|Boing|Superstar|Bahh|Albert|Fred|Hysterical/i
    const code = language()
    if (code !== 'en') {
      // Another language: its local voices only, the home country's first.
      // Spanish follows the union: Argentina's voice for Argentina, Spain's otherwise.
      const unionNow = typeof union === 'function' ? union().id : ''
      const home = code === 'es' ? (unionNow === 'ARG' ? 'AR' : 'ES') : ({fr:'FR', it:'IT', ja:'JP'})[code] || ''
      const region = v => (v.lang.split(/[-_]/)[1] || '').toUpperCase()
      const mine = []
      for (const v of voices || []) {
        if (!v || v.localService !== true || typeof v.lang !== 'string' || v.lang.split(/[-_]/)[0].toLowerCase() !== code ||
            typeof v.name !== 'string' || !v.name.trim() || novelty.test(v.name)) continue
        mine.push(v)
      }
      const out = []
      for (const v of mine.sort((a,b) => (region(a) === home ? 0 : 1) - (region(b) === home ? 0 : 1))) {
        if (!out.some(x => (x.voiceURI && x.voiceURI === v.voiceURI) || speaker(x) === speaker(v))) out.push(v)
      }
      return out
    }
    const eligible = []
    for (const v of voices || []) {
      // An absent flag or an unspecified voice could select an online service.
      if (!v || v.localService !== true || !/^en[-_](GB|IE|AU|NZ)\b/i.test(v.lang) || typeof v.name !== 'string' || !v.name.trim()) continue
      if (novelty.test(v.name)) continue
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
    const english = language() === 'en'
    if (english && context && buffers && Object.keys(lines).every(id => buffers[id]?.duration > 0)) return 'clips'
    const list = localVoices()
    if (!list.length) return noVoice
    if (!english) return list.length > 1 ? 'two local voices' : 'one local voice'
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
  // matchLine is the English line, the clips' key. said, if given, is the same
  // line already in the game's language (one with a name or a score in it);
  // otherwise the line is put into the language here, as it is spoken.
  function play(id, pan, onend, matchLine, said) {
    if (active || !Object.prototype.hasOwnProperty.call(lines, id)) return false
    // Only play the precise phrase that was selected by the match engine.
    const chosen = matchLine || lines[id][1]
    const english = language() === 'en'
    const buffer = english && (buffers?.[id + '/' + chosen] || (chosen === lines[id][1] && buffers?.[id]))
    if (context?.state === 'running' &&
        buffer?.duration > 0 && clip(buffer, pan, onend)) return true
    const list = localVoices()
    if (!list.length || synth.speaking || synth.pending || synth.paused) return false
    const [role, text, seconds] = lines[id]
    const line = matchLine || text, words = said || shown(line)
    // A line with no translation is not said in English with another language's voice.
    if (!english && words === line) return false
    // The English line's length sets the safety timer; a translation may run a little longer.
    const span = english ? line.split(/\s+/).length : Math.max(line.split(/\s+/).length, words.split(/\s+/).length) * 1.25
    const voice = list[role === 'lead' ? 0 : role === 'colour' ? 1 : 2] || list[0]
    const item = {onend}
    active = item
    try {
      const u = item.speech = new Utterance(words)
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
        item.timer = setTimeout(() => finish(item, true, true, false), role === 'player' ? 600 : Math.max(seconds, span * 0.39) * 1550 + 350)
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
