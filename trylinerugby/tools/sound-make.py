#!/usr/bin/env python3
"""The game's recordings: sources in, assets/sounds/*.m4a out, with the table in src/sound.js and assets/sounds/LICENCES.md.

    python3 tools/sound-make.py RAW_DIR [--write] [--only bed,rouse,roar,cheer,groan]

RAW_DIR holds the CC0 downloads under their own names, archives unpacked into x-<archive name>/ (each source page is in SRC and in
LICENCES.md), and the crowd's ElevenLabs takes in elevenlabs/ under the names they were saved as (bed-d.mp3 and so on for the 2026-12-19
takes, the prompt each was made from in SRC; the owner's own takes of 2026-12-20 under the names ElevenLabs gave them). --only makes just those keys and keeps every other key's files as the table in src/sound.js has them,
so the crowd can be made again from its takes without the CC0 downloads (and the other way round).
For the 29 match, Head Coach and Career takes, put the edited <key>-<letter>.mp3 masters in RAW_DIR/elevenlabs/.
Use --only tackle,whiff,hit,whistle,penalty,long,fulltime,horn,trip,magnet,teamsheet,message,press,applause for this set.
Nothing here is shipped or run by the game: it is how the files were made, so they can be made again.
Needs numpy, scipy and ffmpeg. Without --write it prints what it would make and the loudness of each.

Every file is mono, 48 kHz, AAC-LC in .m4a (decodeAudioData in Safari, Chrome, Firefox and the iOS web view; the MP4 edit
list says where the sound starts, so the encoder's 1024 samples of priming are not heard, and a decoder that ignores it is
caught by the length: every file is a whole number of 1024-sample frames). Loudness: each file is set so
that, played at its SOUND.level through the bus, it is as loud as the synthesised recipe it replaces (TARGET: the loudest
50 ms through the real bus, from soundRender in Chrome; the crowd sounds by their loudest 400 ms, the bed by its RMS).
The new match and menu takes start from the target levels below. CAL contains the corrections for the mixer's processing, from Chrome for the original bank and offline Web Audio renders for the new takes.
"""
import hashlib, json, os, re, subprocess, sys
import numpy as np
from scipy import signal

SR = 48000
FRAME = 1024      # AAC's frame. Every file is a whole number of them, so a decoder that keeps the encoder's 1024 samples of priming is told apart from one that drops it by the length alone (src/sound.js, sndLead)
GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(GAME, 'assets', 'sounds')

# id: (page, author as the page shows it, licence, file under RAW_DIR, what it is)
SRC = {
  'punch1':  ('https://opengameart.org/content/punch', 'qubodup', 'CC0', 'x-qubodupPunch/qubodupPunch/qubodupPunch01.flac', 'a punch'),
  'punch2':  ('https://opengameart.org/content/punch', 'qubodup', 'CC0', 'x-qubodupPunch/qubodupPunch/qubodupPunch02.flac', 'a punch'),
  'punch3':  ('https://opengameart.org/content/punch', 'qubodup', 'CC0', 'x-qubodupPunch/qubodupPunch/qubodupPunch03.flac', 'a punch'),
  'punch4':  ('https://opengameart.org/content/punch', 'qubodup', 'CC0', 'x-qubodupPunch/qubodupPunch/qubodupPunch04.flac', 'a punch'),
  'punch5':  ('https://opengameart.org/content/punch', 'qubodup', 'CC0', 'x-qubodupPunch/qubodupPunch/qubodupPunch05.flac', 'a punch'),
  'thwack2': ('https://opengameart.org/content/thwack-sounds', 'AntumDeluge', 'CC0', 'x-thwack-1.0/PCM/thwack-02.wav', 'a hit on something soft'),
  'thwack6': ('https://opengameart.org/content/thwack-sounds', 'AntumDeluge', 'CC0', 'x-thwack-1.0/PCM/thwack-06.wav', 'a hit on something solid'),
  'thwack7': ('https://opengameart.org/content/thwack-sounds', 'AntumDeluge', 'CC0', 'x-thwack-1.0/PCM/thwack-07.wav', 'a hit on something solid'),
  'towel6':  ('https://opengameart.org/content/40-wet-towel-clubpoundhitattack-sounds', 'qubodup', 'CC0', 'x-wet_towel_on_body/wet_towel_on_body/wet_towel_on_body-06.flac', 'a slap on a back'),
  'towel12': ('https://opengameart.org/content/40-wet-towel-clubpoundhitattack-sounds', 'qubodup', 'CC0', 'x-wet_towel_on_body/wet_towel_on_body/wet_towel_on_body-12.flac', 'a slap on a back'),
  'clang1':  ('https://opengameart.org/content/metal-clang-sounds', 'bart', 'CC0', 'x-clangs/clang - Marker #1.wav', 'struck metal, 834 Hz'),
  'clang5':  ('https://opengameart.org/content/metal-clang-sounds', 'bart', 'CC0', 'x-clangs/clang - Marker #5.wav', 'struck metal, 810 Hz'),
  'swish4':  ('https://opengameart.org/content/swishes-sound-pack', 'artisticdude', 'CC0', 'x-swishes/swishes/swish-4.wav', 'a swish'),
  'swish5':  ('https://opengameart.org/content/swishes-sound-pack', 'artisticdude', 'CC0', 'x-swishes/swishes/swish-5.wav', 'a swish'),
  'swish6':  ('https://opengameart.org/content/swishes-sound-pack', 'artisticdude', 'CC0', 'x-swishes/swishes/swish-6.wav', 'a swish'),
  'swish7':  ('https://opengameart.org/content/swishes-sound-pack', 'artisticdude', 'CC0', 'x-swishes/swishes/swish-7.wav', 'a swish'),
  'swish9':  ('https://opengameart.org/content/swishes-sound-pack', 'artisticdude', 'CC0', 'x-swishes/swishes/swish-9.wav', 'a swish'),
  'swish10': ('https://opengameart.org/content/swishes-sound-pack', 'artisticdude', 'CC0', 'x-swishes/swishes/swish-10.wav', 'a light swish'),
  'swish11': ('https://opengameart.org/content/swishes-sound-pack', 'artisticdude', 'CC0', 'x-swishes/swishes/swish-11.wav', 'a light swish'),
  'swish13': ('https://opengameart.org/content/swishes-sound-pack', 'artisticdude', 'CC0', 'x-swishes/swishes/swish-13.wav', 'a light swish'),
  'sand1':   ('https://opengameart.org/content/fantozzis-footsteps-grasssand-stone', 'Fantozzi', 'CC0', 'x-Fantozzi-footsteps/Fantozzi-footsteps/flac/Fantozzi-SandL1.flac', 'a step on sand or grass'),
  'sand2':   ('https://opengameart.org/content/fantozzis-footsteps-grasssand-stone', 'Fantozzi', 'CC0', 'x-Fantozzi-footsteps/Fantozzi-footsteps/flac/Fantozzi-SandL2.flac', 'a step on sand or grass'),
  'kpm0':    ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/impactPunch_medium_000.ogg', 'a body blow'),
  'kpm1':    ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/impactPunch_medium_001.ogg', 'a body blow'),
  'kpm2':    ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/impactPunch_medium_002.ogg', 'a body blow'),
  'kpm3':    ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/impactPunch_medium_003.ogg', 'a body blow'),
  'kph1':    ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/impactPunch_heavy_001.ogg', 'a heavy body blow'),
  'kph3':    ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/impactPunch_heavy_003.ogg', 'a heavy body blow'),
  'ksm0':    ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/impactSoft_medium_000.ogg', 'a soft thud'),
  'ksm2':    ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/impactSoft_medium_002.ogg', 'a soft thud'),
  'ksm4':    ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/impactSoft_medium_004.ogg', 'a soft thud'),
  'grass1':  ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/footstep_grass_001.ogg', 'a step on grass'),
  'grass2':  ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/footstep_grass_002.ogg', 'a step on grass'),
  'grass4':  ('https://kenney.nl/assets/impact-sounds', 'Kenney', 'CC0', 'kenney_impact-sounds/Audio/footstep_grass_004.ogg', 'a step on grass'),
  'cloth1':  ('https://kenney.nl/assets/rpg-audio', 'Kenney', 'CC0', 'kenney_rpg-audio/Audio/cloth1.ogg', 'cloth moving'),
  'cloth2':  ('https://kenney.nl/assets/rpg-audio', 'Kenney', 'CC0', 'kenney_rpg-audio/Audio/cloth2.ogg', 'cloth moving'),
  'cloth3':  ('https://kenney.nl/assets/rpg-audio', 'Kenney', 'CC0', 'kenney_rpg-audio/Audio/cloth3.ogg', 'cloth moving'),
  'cloth4':  ('https://kenney.nl/assets/rpg-audio', 'Kenney', 'CC0', 'kenney_rpg-audio/Audio/cloth4.ogg', 'cloth moving'),
}
FETCHED = '2026-11-09'
# The crowd (the owner, 2026-12-19: "Yes make new recordings"): takes made with ElevenLabs Sound Effects, four of each prompt, picked by measurement
# (steady loudness, no spikes, the fewest pitched lines and voiced frames, a clean shape; nobody here could listen). Each id is eleven-<take as saved>
ELEVEN = ('Generated with ElevenLabs Sound Effects (eleven_text_to_sound_v3) on 2026-12-19 for this game, on the owner\'s paid plan, '
          'which grants commercial use')
ELEVEN_PAGE, ELEVEN_BY, MADE = 'ElevenLabs Sound Effects (eleven_text_to_sound_v3)', 'generated for this game', '2026-12-19'
PROMPT = {
  'bed':   'Rugby stadium crowd ambience, thousands of fans murmuring and chatting between plays, steady, outdoor, no music, no announcer',
  'up':    'Excited rugby stadium crowd, thousands of fans shouting encouragement, clapping and stamping as their team attacks, rising tension, outdoor, no music, no announcer',
  'roar':  'Rugby stadium crowd erupting into a huge roar for a try, cheering and applause, outdoor, no music, no announcer',
  'cheer': 'Rugby stadium crowd short cheer and burst of applause for a big tackle, outdoor, no music, no announcer',
  'groan': 'Rugby stadium crowd groaning in disappointment, collective ohh as a chance is lost, outdoor, no music, no announcer',
  # the second set, voice-led (2026-12-19, after the owner played build 13: "It still looks like a white noise cheer when I scored the try"): the first roars
  # and cheers were mostly applause and shouting at 600 Hz to 2.4 kHz. Four roars, three cheers and four excited loops; the loops all rise as asked, so none is
  # steady enough to loop and the rouse kept up-d (until the owner's Rising, 2026-12-20). Measures and picks: the note beside the takes (voices-picks.md)
  'vroar':  'Huge rugby stadium crowd roar as a try is scored, thousands of deep voices shouting and roaring together, sustained, very little clapping, outdoor, no music, no announcer',
  'vcheer': 'Rugby stadium crowd giving a short loud cheer, thousands of voices shouting yeah together, little clapping, outdoor, no music, no announcer',
}
for take in ['bed-d', 'up-d', 'vroar-b', 'vroar-d', 'vroar-c', 'vcheer-b', 'cheer-a', 'groan-b', 'groan-d']:
  SRC['eleven-' + take] = (ELEVEN_PAGE, ELEVEN_BY, ELEVEN, f'elevenlabs/{take}.mp3', f'"{PROMPT[take.split("-")[0]]}"')
# The third set (2026-12-20, after the owner played build 14: "Crowd noises still generic white noise sound"): three takes the owner made and picked by ear
# in the ElevenLabs app, ten seconds each, saved as Ambient, Rising and Celebrating. Their prompts were not given with the takes. Each id is own-<its name>
OWN = ('Made by the owner with ElevenLabs Sound Effects on 2026-12-20 for this game and picked by ear, on the owner\'s paid plan, '
       'which grants commercial use')
OWN_PAGE, OWN_BY, OWN_MADE = 'ElevenLabs Sound Effects', 'made by the owner for this game', '2026-12-20'
for sid, name, what in [('own-ambient', 'Ambient_elevenlabs_audio_GBt8lX9iShL2BaHnl4QT.mp3', 'a crowd at rest, murmuring (the owner\'s take, saved as Ambient)'),
                        ('own-rising', 'Rising_elevenlabs_audio_mC3DB0Y4ZrTBIeBycuKh.mp3', 'a crowd rising to a roar and settling (the owner\'s take, saved as Rising)'),
                        ('own-celebrating', 'Celebrating_elevenlabs_audio_qY0o9GECIdaMfGOWwmCF.mp3', 'a crowd erupting and dying away (the owner\'s take, saved as Celebrating)')]:
  SRC[sid] = (OWN_PAGE, OWN_BY, OWN, f'elevenlabs/{name}', what)
# Match, Head Coach and Career. The packer reads the prepared MP3s, including the two edited full-time whistles.
SFX_PAGE, SFX_DATE = 'ElevenLabs Sound Effects v2', '2026-12-20'
SFX_SOURCE = 'Generated with ElevenLabs Sound Effects v2 for TryLine Rugby'
SFX = {  # length of the edited take, number of takes, original prompt
  'whistle': (0.7, 3, "Single short sharp blast of a referee's pea whistle, outdoor rugby pitch, close, no crowd, no music, no voice"),
  'penalty': (1.2, 3, "One firm, loud referee's pea whistle blast for a penalty, held about one second, outdoor rugby pitch, close, no crowd, no music, no voice"),
  'long': (2, 2, "One long referee's whistle blast to end the half, outdoor rugby pitch, close, no crowd, no music, no voice"),
  'fulltime': (3, 2, "Referee blows full time: two short whistle blasts then one long blast, outdoor rugby pitch, close, no crowd, no music, no voice"),
  'horn': (1.5, 2, "Stadium hooter sounding once at the end of time in a rugby match, outdoor, no crowd, no music, no voice"),
  'hit': (0.7, 3, "Heavy rugby tackle, shoulder slamming into a player's torso, deep body thud with padding and shirt rustle, short grunt, outdoor grass, no crowd, no music"),
  'tackle': (0.5, 3, "Rugby tackle, two players colliding and going down on grass, muffled body thud, no crowd, no music, no voice"),
  'trip': (0.5, 2, "Rugby player tripped by an ankle tap, boot clipping a heel and a stumble on grass, short, no crowd, no music, no voice"),
  'whiff': (0.4, 2, "Missed tackle, quick rush of air and boots sliding on grass as a player dives and misses, no crowd, no music, no voice"),
  'magnet': (0.5, 2, "One small rubber-backed player magnet sliding a few centimetres across a white rugby tactics board and settling with a soft dry click, close, quiet room, no squeak, no music, no voice"),
  'teamsheet': (0.7, 1, "One sheet of paper slides under the spring clip of a coach’s clipboard, one firm muted snap and a brief paper rustle, close, dry, no echo, no music, no voice"),
  'message': (0.6, 1, "A phone vibrates once briefly on a wooden changing-room bench, soft low buzz with a tiny wooden rattle, close, no notification chime, no music, no voice"),
  'press': (0.9, 1, "One folded local newspaper opened by hand, a crisp newsprint flutter then a soft page settling on a table, close, quiet room, no music, no voice"),
  'applause': (2.5, 2, "A small group of rugby teammates giving a short spontaneous round of warm applause in a tiled changing room, a few boots tapping the floor, natural room reflections, quick decay, no stadium crowd, no cheering, no music, no speech"),
}

def takes(key):
  dur, count, prompt = SFX[key]
  out = []
  for letter in 'abc'[:count]:
    take = f'{key}-{letter}'
    sid = 'sfx-' + take
    SRC[sid] = (SFX_PAGE, ELEVEN_BY, SFX_SOURCE, f'elevenlabs/{take}.mp3', f'"{prompt}"')
    out.append(dict(dur=dur, fadeout=0.012, layers=[L(sid)]))
  return out

MADE_BY = {ELEVEN:MADE, OWN:OWN_MADE, SFX_SOURCE:SFX_DATE}
EL = (ELEVEN, OWN)                                            # the crowd's licences: every take was made with ElevenLabs
fetched = lambda sid: MADE_BY.get(SRC[sid][2], FETCHED)
NOTES = {   # what a source's own page says that its download does not
  'towel6': 'Its page: "Available under cc0. Ignore the txt info file in the 7z that says otherwise."',
  'towel12': 'Its page: "Available under cc0. Ignore the txt info file in the 7z that says otherwise."',
  'sand1': 'Submitted to OpenGameArt by qubodup. Its page: the steps were taken from Fantozzi\'s Freesound pack 10338 under CC0.',
  'sand2': 'Submitted to OpenGameArt by qubodup. Its page: the steps were taken from Fantozzi\'s Freesound pack 10338 under CC0.',
}

# A layer: (source, {start, dur, rate, at, db, hp, lp, fade}). rate > 1 is higher and shorter; rate may be [from, to], a glide.
# An out: dur (trimmed and faded: fadein, fadeout), curve (shaped by it), or loop and xfade (a loop with its end crossfaded into its start)
def L(src, **o): return (src, o)
def BODY(src, db, **o): return L(src, hp=150, lp=380, db=db, **o)   # a crowd take's chest voices: itself again, 150 to 380 Hz, so many dB up
# the loudest-window target through the bus (dB), from soundRender in Chrome, 2026-11-09: what the recipes measure. The roar's again on 2026-12-19, at its
# new level of 0.85 (0.6 before: raised so the try stands 6 dB over the louder crowd at full cry); the limiter takes 0.4 dB of the 3 the level adds
TARGET = { 'kick':-20.2, 'strike':-19.4, 'post':-20.5, 'pass':-41.0, 'catch':-37.8, 'fumble':-29.8, 'bounce':-28.1, 'tackle':-26.0,
  'whistle':-22, 'penalty':-21, 'long':-22, 'fulltime':-22, 'horn':-23, 'trip':-26,
  'magnet':-32, 'teamsheet':-29, 'message':-30, 'press':-32, 'applause':-26,
  'hit':-17.8, 'whiff':-38.3, 'whoosh':-35.3, 'roar':-18.6, 'cheer':-26.3, 'groan':-26.2, 'bed':-44.2,
  'rouse':-38.2 }   # rouse has no recipe: the excited crowd's file is set 6 dB over the murmur's (src/sound.js, SOUND.crowd.rouse sets how much of it is heard at full cry)
# SOUND.level, and the bed's peak (the rouse's with it) as 1: the bed and the rouse are made as loud as the recipe at a peak of 1, and SOUND.bed.peak
# (3.2 since 2026-12-19) lifts the recording and the recipe alike, so the two still match and these numbers keep their meaning
LEVEL = { 'kick':1.2, 'strike':1.2, 'post':1.25, 'pass':2, 'catch':0.9, 'fumble':0.45, 'bounce':1, 'tackle':0.72, 'hit':1.35, 'whiff':1.25,
  'whistle':1, 'penalty':1, 'long':1, 'fulltime':1, 'horn':0.55, 'trip':1.5, 'magnet':1, 'teamsheet':1, 'message':1, 'press':1, 'applause':1,
  'whoosh':0.6, 'roar':0.85, 'cheer':0.55, 'groan':0.58, 'bed':1, 'rouse':1 }
WINDOW = { 'roar':0.4, 'cheer':0.4, 'groan':0.4 }                     # seconds; the rest 0.05, and a loop (the bed, the rouse) its RMS
# roar -5.0 since 2026-12-20 (-5.4 before): the owner's Celebrating measured 0.4 dB under the recipe in Chrome at -5.4
CAL = {'tackle': 0.9, 'pass': 2.4, 'catch': 3.4, 'kick': 2.4, 'bounce': 1.7, 'whoosh': -0.1, 'whiff': -0.5, 'hit': -0.5, 'bed': -4.9, 'roar': -5.0, 'cheer': -5.4, 'groan': -5.9, 'strike': -0.7, 'post': 0.8, 'fumble': -5.3, 'rouse': -4.9}                                                              # dB, measured in Chrome afterwards (the limiter)
# Loudest 50 ms compared with the fallback through the same Web Audio graph (eight renders per cue).
CAL.update(whistle=-5.6, penalty=-5.2, long=-5.0, fulltime=-5.0, horn=-3.6,
           magnet=-6.1, teamsheet=-5.0, message=-4.5, press=-5.0, applause=-5.5)
TRIM = 0.62                                                           # SOUND.trim: below the limiter, what the bus does to a level

OUTS = {   # in the order the game fetches them: the most frequent first
  'tackle':takes('tackle'),
  'pass':  [dict(dur=0.14, layers=[L('swish10', start=0.005), L('thwack2', db=-14, rate=1.3)]),
            dict(dur=0.12, layers=[L('swish11', start=0.01), L('thwack2', db=-14, rate=1.4)]),
            dict(dur=0.1, layers=[L('swish13', start=0.005), L('thwack2', db=-14, rate=1.2)])],
  'catch': [dict(dur=0.12, layers=[L('thwack2', start=0.005)]),
            dict(dur=0.14, layers=[L('towel6', start=0.02, lp=4500)]),
            dict(dur=0.14, layers=[L('towel12', lp=4500)])],
  'kick':  [dict(dur=0.24, layers=[L('punch1')]), dict(dur=0.24, layers=[L('punch4')]), dict(dur=0.24, layers=[L('thwack6')])],
  'bounce':[dict(dur=0.2, layers=[L('grass1'), L('ksm0', db=-6)]), dict(dur=0.2, layers=[L('grass2'), L('ksm2', db=-6)]),
            dict(dur=0.2, layers=[L('grass4', rate=1.1), L('ksm4', db=-6), L('sand2', db=-16, dur=0.06)])],
  'whoosh':[dict(dur=0.2, layers=[L('swish5', start=0.01, rate=1.25)]), dict(dur=0.2, layers=[L('swish6', start=0.01, rate=1.2)]),
            dict(dur=0.22, layers=[L('swish7', start=0.01, rate=1.15)])],
  **{k:takes(k) for k in SFX if k != 'tackle'},
  # The crowd: ElevenLabs takes, each its own shape kept (a roar does not build: it erupts at once, and the build before a try is the crowd's excitement
  # and the rouse under it). The bed is cut under 200 Hz (100 until 2026-12-19): it is set by its RMS, so what a phone speaker cannot play no longer takes up its level, and raising it
  # (SOUND.bed.peak) makes it clearer, not boomier.
  # The cheers (2026-12-19) have a chest-voice body: the same take again, 150 to 380 Hz, under it (BODY), which puts the 250 Hz octave within about 5 dB
  # of the loudest. The first cheer is the voice-led one; the second keeps the first set's cheer-a (as voiced as any new cheer but vcheer-b) with the same
  # body. (The roars of 2026-12-19 were voice-led takes with the same body, two takes in roar-0, until the owner's Celebrating replaced them.)
  # The bed, the rouse and the roars since 2026-12-20: the owner's own three takes, picked by ear (OWN). Each is ten seconds, too short to loop as it is (the bed
  # must loop over 10 s or more, so no stretch of it repeats too soon): a loop is the take's steady stretch, then the same stretch again a little slower
  # (lower and longer, so the two passes are not the same crowd twice), the two overlapping by a second at equal power, and levelled slowly (even) so the
  # take's own swells do not pulse with the loop. Rising surges about 18 dB and settles in its ten seconds: levelled 85% of the way it is an excited crowd
  # that stays excited (3.6 dB from loudest to quietest 400 ms in the rouse's loop; 1.8 in the bed's). The roars are Celebrating from its start (it erupts in a quarter of a second), the second a little slower and lower
  'bed':   [dict(loop=10.048, xfade=1.2, hp=200, even=(1.0, 0.6), layers=[L('own-ambient', start=2.6, dur=6.0, fout=1.0),
              L('own-ambient', start=2.6, dur=6.0, rate=0.93, at=5.0, fin=1.0)])],
  'rouse': [dict(loop=12.4, xfade=1.2, hp=100, even=(1.0, 0.85), layers=[L('own-rising', start=1.0, dur=7.2, fout=1.0),
              L('own-rising', start=1.0, dur=7.2, rate=0.94, at=6.2, fin=1.0)])],
  'roar':  [dict(dur=4.8, fadein=0.02, fadeout=0.5, hp=80, layers=[L('own-celebrating')]),
            dict(dur=4.6, fadein=0.02, fadeout=0.5, hp=80, layers=[L('own-celebrating', rate=0.95)])],
  'cheer': [dict(dur=2.4, fadein=0.02, fadeout=0.3, hp=80, layers=[L('eleven-vcheer-b'), BODY('eleven-vcheer-b', 12)]),
            dict(dur=2.4, fadein=0.02, fadeout=0.3, hp=80, layers=[L('eleven-cheer-a'), BODY('eleven-cheer-a', 12)])],
  'groan': [dict(dur=2.15, fadein=0.02, fadeout=0.3, hp=80, layers=[L('eleven-groan-b')]), dict(dur=2.15, fadein=0.02, fadeout=0.3, hp=80, layers=[L('eleven-groan-d')])],
  'strike':[dict(dur=0.42, layers=[L('punch5'), L('swish9', at=0.02, db=-9, rate=1.2)]),
            dict(dur=0.42, layers=[L('thwack7', start=0.015), L('swish4', at=0.02, db=-9, rate=1.2)])],
  'post':  [dict(dur=1.0, layers=[L('clang1', start=0.005, fade=0.5), L('ksm0', db=-2), L('thwack2', db=-10)]),
            dict(dur=1.0, layers=[L('clang5', start=0.08, fade=0.5), L('ksm2', db=-2), L('thwack2', db=-10)])],
  'fumble':[dict(dur=0.5, layers=[L('thwack2', start=0.005, dur=0.08), L('towel6', start=0.02, dur=0.09, at=0.085, lp=4500, db=-3, rate=1.1),
              L('thwack2', start=0.005, dur=0.08, at=0.18, db=-5, rate=1.15), L('grass1', at=0.31, db=-2), L('ksm0', at=0.31, db=-8)]),
            dict(dur=0.5, layers=[L('towel12', dur=0.09, lp=4500), L('thwack2', start=0.005, dur=0.08, at=0.075, db=-2, rate=0.92),
              L('towel6', start=0.02, dur=0.09, at=0.17, lp=4500, db=-6), L('grass2', at=0.29, db=-2), L('ksm2', at=0.29, db=-8)])],
}

def load(raw, sid):
  f = os.path.join(raw, SRC[sid][3])
  r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
  return np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)

def resample(x, rate):
  """read the take faster or slower: higher and shorter for rate > 1. A [from, to] rate glides between them"""
  r0, r1 = (rate, rate) if not isinstance(rate, list) else rate
  if r0 == 1 and r1 == 1: return x
  n = int(len(x)/((r0 + r1)/2))
  pos = np.cumsum(np.linspace(r0, r1, n)) - r0
  pos = pos[pos < len(x) - 1]
  return np.interp(pos, np.arange(len(x)), x)

def filt(x, kind, fc, order=2):
  sos = signal.butter(order, fc, btype=kind, fs=SR, output='sos')
  return signal.sosfilt(sos, x)

def fades(x, fin, fout):
  n, a, b = len(x), int(fin*SR), int(fout*SR)
  if a: x[:a] *= np.linspace(0, 1, a)**2
  if b: x[n - b:] *= np.cos(np.linspace(0, np.pi/2, b))**2
  return x

def reverb(x, wet, seed=7):
  """a short open-air tail: decaying noise, the same every run"""
  if not wet: return x
  rng = np.random.default_rng(seed); n = int(0.9*SR); t = np.arange(n)/SR
  ir = rng.standard_normal(n)*np.exp(-t*6.9/0.8)*np.minimum(1, t/0.012); ir = filt(ir, 'lowpass', 3500); ir /= np.sqrt(np.sum(ir**2))
  y = signal.fftconvolve(x, ir)[:len(x)]
  return x*(1 - wet*0.5) + y*wet

def even(y, secs, k):
  """a slow leveller: the take's loudness over secs, taken k of the way to its average (0 leaves it, 1 flattens it), so a crowd that surges loops steadily"""
  w = np.hanning(int(secs*SR)); w /= w.sum()
  p = signal.fftconvolve(y*y, w, mode='same'); p = np.maximum(p, 1e-12)
  g = np.clip((np.mean(y*y)/p)**(k/2), 10**(-12/20), 10**(12/20))   # never more than 12 dB either way
  return y*g

def curve(n, pts):
  t = np.arange(n)/SR; xs = [p[0] for p in pts]; vs = [p[1] for p in pts]
  return np.interp(t, xs, vs)

def render(raw, spec, cache):
  layers = []
  for sid, o in spec['layers']:
    if sid not in cache: cache[sid] = load(raw, sid)
    x = cache[sid][int(o.get('start', 0)*SR):]
    if 'dur' in o: x = x[:int(o['dur']*SR)]
    x = resample(x.copy(), o.get('rate', 1))
    if o.get('hp'): x = filt(x, 'highpass', o['hp'])
    if o.get('lp'): x = filt(x, 'lowpass', o['lp'])
    x = fades(x, 0.002, o.get('fade', 0.01))*10**(o.get('db', 0)/20)
    if o.get('fin'): n = int(o['fin']*SR); x[:n] *= np.sin(np.linspace(0, np.pi/2, n))     # equal power: two passes of a crowd overlapping keep its loudness
    if o.get('fout'): n = int(o['fout']*SR); x[len(x) - n:] *= np.cos(np.linspace(0, np.pi/2, n))
    layers.append((int(o.get('at', 0)*SR), x))
  n = max(a + len(x) for a, x in layers)
  y = np.zeros(n)
  for a, x in layers: y[a:a + len(x)] += x
  if spec.get('hp'): y = filt(y, 'highpass', spec['hp'])
  if spec.get('lp'):
    y = filt(y, 'lowpass', spec['lp'])
    if spec.get('lp2'): y = filt(y, 'lowpass', spec['lp'])
  y = reverb(y, spec.get('reverb', 0))
  if spec.get('even'): y = even(y, *spec['even'])
  if 'loop' in spec:                                          # the end crossfades into the start: an equal-power seam, so the loop has none
    L, w = round(spec['loop']*SR/FRAME)*FRAME, int(0.02*SR)
    db = lambda v: 10*np.log10(np.mean(v**2) + 1e-20)
    # the seam is the recording's own join at X (the loop's end is the take just before X): put it where the crowd is no louder one side than the other
    X = min(range(int((spec['xfade'] - 0.2)*SR), int((spec['xfade'] + 0.2)*SR), int(0.005*SR)), key=lambda i: abs(db(y[i - w:i]) - db(y[i:i + w])))
    body = y[X:X + L].copy(); head = y[:X]
    w = np.linspace(0, np.pi/2, X)
    body[L - X:] = body[L - X:]*np.cos(w) + head*np.sin(w)
    return body                                               # the margins are added after the gain: see main
  if 'curve' in spec:
    y = y[:int(spec['curve'][-1][0]*SR)]; y = y*curve(len(y), spec['curve'])
  else:
    y = fades(y[:int(spec['dur']*SR)], spec.get('fadein', 0.001), spec.get('fadeout', min(0.06, spec['dur']*0.4)))
  return y

def loudest(x, secs):
  n = int(secs*SR); c = np.concatenate([[0], np.cumsum(x*x)])
  if len(x) <= n: return 10*np.log10(max(1e-24, c[-1]/n))
  return 10*np.log10(max(1e-24, np.max(c[n:] - c[:-n])/n))
def active_rms(x):
  pk = np.max(np.abs(x)); i = np.where(np.abs(x) > pk*1e-3)[0]
  return 10*np.log10(np.mean(x[i[0]:i[-1] + 1]**2))
def bus_hp(x): return filt(x, 'highpass', 75, 2)

def level(key, y, spec):
  """the gain that makes this file, at its level through the bus (a 75 Hz cut and the trim, below the limiter), as loud as the recipe"""
  pre = bus_hp(y)
  have = active_rms(pre) if 'loop' in spec else loudest(pre, WINDOW.get(key, 0.05))
  want = TARGET[key] - 20*np.log10(TRIM*LEVEL[key]) + CAL.get(key, 0)
  return 10**((want - have)/20)

def limit(y, ceiling=-3.0):
  """a gentle peak limiter for the file itself (a clap in the applause, say): 5 ms ahead, released over 60 ms. Most files never reach it"""
  c = 10**(ceiling/20); a = np.abs(y)
  if a.max() <= c: return y
  n = int(0.005*SR); env = np.array([a[max(0, i - n):i + n].max() for i in range(0, len(a))]) if len(a) < 4000 else np.maximum.reduce([np.roll(a, k) for k in range(-n, n + 1)])
  g = np.minimum(1, c/np.maximum(env, 1e-9))
  r = np.exp(-1/(0.06*SR)); out = np.empty_like(g); v = 1.0
  for i, x in enumerate(g): v = x if x < v else r*v + (1 - r)*x; out[i] = v
  return y*out

def encode(y, path, kbps):
  y = np.clip(y, -1, 1).astype('<f4')
  subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', f'{kbps}k',
                  '-ar', str(SR), '-ac', '1', '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', path],
                 input=y.tobytes(), check=True)

def kept():
  """the files src/sound.js lists now, by key: [(file, seconds, margin)], for the keys --only leaves as they are"""
  text = open(os.path.join(GAME, 'src', 'sound.js')).read()
  a, b = text.index('// sound-make: files from here'), text.index('// sound-make: files to here')
  out = {}
  for m in re.finditer(r'^  (\w+):(\[.*\]),$', text[a:b], re.M):
    out[m.group(1)] = [(e[0], e[1], e[2] if len(e) > 2 else 0) for e in json.loads(m.group(2).replace("'", '"'))]
  return out

def main():
  raw, write = sys.argv[1], '--write' in sys.argv
  only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else list(OUTS)
  if any(k not in OUTS for k in only): raise SystemExit(f'--only: no such key in {only}')
  cache, made, have = {}, {}, kept() if only != list(OUTS) else {}
  tmp = os.path.join(OUT, '.tmp.m4a')
  if write:
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
      if f.endswith('.m4a') and f.split('-')[0] in only: os.remove(os.path.join(OUT, f))
  for key, specs in OUTS.items():
    if key not in only:                                       # kept as it is: its files, as the table lists them, with the specs they were made from
      files = have.get(key, [])
      if len(files) != len(specs) or not all(os.path.exists(os.path.join(OUT, f)) for f, _, _ in files):
        raise SystemExit(f'{key}: src/sound.js lists {len(files)} files for {len(specs)} takes, or one is missing: make it again (--only {key})')
      made[key] = [(f, d, m, spec) for (f, d, m), spec in zip(files, specs)]
      continue
    for i, spec in enumerate(specs):
      y = render(raw, spec, cache)
      for _ in range(3): y = limit(y*level(key, y, spec))         # set, held under -3 dBFS, and set again
      y = np.pad(y, (0, (-len(y)) % FRAME))                   # a whole number of frames: silence at the end
      margin = 0
      if 'loop' in spec:                                      # the loop with two frames of itself either side: the codec's edges, which it gets least right, fall outside it
        margin = 2*FRAME; y = np.concatenate([y[-margin:], y, y[:margin]])
      peak = 20*np.log10(np.max(np.abs(y)))
      if peak > -1: raise SystemExit(f'{key}-{i}: peak {peak:.1f} dBFS, over -1: raise its SOUND.level and make the file quieter')
      kbps = 64 if key in ('bed', 'rouse', 'roar', 'cheer', 'groan') else 80
      name = f'{key}-{i}'
      if write:
        encode(y, tmp, kbps)
        h = hashlib.sha256(open(tmp, 'rb').read()).hexdigest()[:10]
        fn = f'{name}.{h}.m4a'; os.replace(tmp, os.path.join(OUT, fn))
      else: fn = name + '.m4a'
      made.setdefault(key, []).append((fn, round((len(y) - 2*margin)/SR, 6), round(margin/SR, 6), spec))
      print(f'{fn:28s} {len(y)/SR:6.3f} s  peak {peak:6.1f} dBFS')
  if write:
    table(made); licences(made); credits(made)

def table(made):
  """the SOUND_FILES table in src/sound.js, between its two marker lines"""
  srcs = sorted({sid for specs in made.values() for _, _, _, s in specs for sid, _ in s['layers']})
  lines = ['const SOUND_FILES = {']
  for key, files in made.items():
    lines.append(f"  {key}:[{', '.join(f'[{json.dumps(fn)}, {d}' + (f', {m}' if m else '') + ']' for fn, d, m, _ in files)}],")
  lines.append('};')
  path = os.path.join(GAME, 'src', 'sound.js'); text = open(path).read()
  a, b = '// sound-make: files from here', '// sound-make: files to here'
  if a not in text or b not in text: raise SystemExit('src/sound.js has no sound-make markers')
  text = text[:text.index(a) + len(a)] + '\n' + '\n'.join(lines).replace('"', "'") + '\n' + text[text.index(b):]
  open(path, 'w').write(text)

def credits(made):
  """each file's sources and licence on the sound test page (sounds.html), between its two marker lines: plain words, no links"""
  lines = ['var CREDITS = {']
  for key, files in made.items():
    for fn, d, m, spec in files:
      if key in SFX:
        lines.append(f"  '{fn}':'made with {SFX_PAGE} for this game',")
        continue
      by = []
      for sid, _ in spec['layers']:
        page, author = SRC[sid][0], SRC[sid][1]
        if SRC[sid][2] in EL: t = 'made with ElevenLabs Sound Effects for this game' + (' by the owner' if SRC[sid][2] == OWN else '')
        else: t = f"{page.rstrip('/').split('/')[-1]} by {author} ({'OpenGameArt' if 'opengameart.org' in page else 'kenney.nl'})"
        if t not in by: by.append(t)
      lic = ' and '.join(sorted({'ElevenLabs paid plan, commercial use' if SRC[sid][2] in EL else SRC[sid][2] for sid, _ in spec['layers']}))
      lines.append(f"  '{fn}':'{'; '.join(by)} · {lic}',")
  lines.append('};')
  path = os.path.join(GAME, 'sounds.html'); text = open(path).read()
  a, b = '/* sound-make: credits from here */', '/* sound-make: credits to here */'
  if a not in text or b not in text: raise SystemExit('sounds.html has no sound-make markers')
  text = text[:text.index(a) + len(a)] + '\n' + '\n'.join(lines) + '\n' + text[text.index(b):]
  open(path, 'w').write(text)

def did(spec):
  parts = []
  for sid, o in spec['layers']:
    p = sid
    if o.get('start'): p += f" from {o['start']} s"
    if o.get('dur'): p += f", {o['dur']} s"
    if o.get('rate', 1) != 1: p += ', rate ' + ('to '.join(f'{r:g} ' for r in o['rate']).strip() if isinstance(o['rate'], list) else f"{o['rate']:g}")
    if o.get('at'): p += f", at {o['at']:g} s"
    if o.get('fin'): p += f", faded in over {o['fin']:g} s"
    if o.get('fout'): p += f", faded out over {o['fout']:g} s"
    if o.get('db'): p += f", {o['db']:g} dB"
    if o.get('hp') or o.get('lp'): p += ', ' + ' '.join(x for x in [f"high-pass {o['hp']} Hz" if o.get('hp') else '', f"low-pass {o['lp']} Hz" if o.get('lp') else ''] if x)
    parts.append(p)
  s = 'layers: ' + '; '.join(parts)
  if spec.get('hp') and spec.get('lp'): s += f". Filtered {spec['hp']} Hz to {spec['lp']} Hz"
  elif spec.get('hp'): s += f". High-passed at {spec['hp']} Hz"
  elif spec.get('lp'): s += f". Low-passed at {spec['lp']} Hz"
  if spec.get('reverb'): s += f". A short open-air tail ({int(spec['reverb']*100)}% wet)"
  if 'loop' in spec: s += f". Looped: {spec['loop']:g} s with a {spec['xfade']:g} s equal-power crossfade of its end into its start, and 2048 samples of itself either side of the loop"
  elif 'curve' in spec: s += '. Shaped by the recipe\'s own swell'
  elif 'fadein' in spec or 'fadeout' in spec: s += f". Trimmed to {spec['dur']:g} s, its own shape kept, faded in over {spec.get('fadein', 0.001)*1000:g} ms and out over {spec.get('fadeout', 0.06):g} s"
  else: s += f". Trimmed to {spec['dur']:g} s, faded"
  if spec.get('even'): s += f". Levelled slowly ({spec['even'][0]:g} s, {int(spec['even'][1]*100)}% of the way to even), so the take's swells are gentler"
  if any(SRC[sid][2] in MADE_BY for sid, _ in spec['layers']): s += '. Stereo take mixed to mono'
  if SRC[spec['layers'][0][0]][2] == SFX_SOURCE: return s + '. Gain set to the game target, mono, 48 kHz, AAC in .m4a'
  return s + ('. Gain set 6 dB over the bed\'s' if spec is OUTS.get('rouse', [None])[0] else '. Gain set to match the recipe through the bus') + '; mono, 48 kHz, AAC in .m4a'

def licences(made):
  used = {}
  for key, files in made.items():
    for fn, d, m, spec in files:
      for sid, _ in spec['layers']: used.setdefault(sid, []).append(fn)
  crowd = [k for k, files in made.items() if any(SRC[sid][2] in EL for _, _, _, spec in files for sid, _ in spec['layers'])]
  out = ['# Sound Licences', '',
    f'The crowd ({", ".join(crowd)}) was made with ElevenLabs Sound Effects for this game, on the owner\'s paid ElevenLabs plan, which grants',
    f'commercial use. The bed, the rouse and the roars are three takes the owner made and picked by ear on {OWN_MADE} (Ambient, Rising and',
    f'Celebrating; their prompts were not given with the takes). The cheers and groans are from {MADE} (model eleven_text_to_sound_v3): each take\'s prompt',
    'is listed below, three or four takes of each prompt were made, and the ones used were picked by measurement.',
    '', f'The 29 match, Head Coach and Career takes were generated with {SFX_PAGE} on {SFX_DATE}.',
    'The source rows quote the original prompts. The packer uses edited stereo MP3s. The whistles and hooters were retimed,',
    'including two short blasts and a long one for full time. Missed tackles were trimmed from the 0.5 s generation setting to 0.4 s.',
    'The other recordings use the CC0 sources below, checked on their source pages on ' + FETCHED + '.',
    'The original downloads and MP3s are kept outside the repository. `tools/sound-make.py` builds the game assets from them.', '',
    'Kick-off, Tick, Menu Tap and Gather are synthesised in `src/sound.js`. If a recording is unavailable the game can',
    'play its synthesised version. The rouse adds a second layer to the crowd and is optional.', '',
    '## Sources', '', '| Source | Page | Author | Licence | Its file | What it is |', '|---|---|---|---|---|---|']
  for sid in sorted(used):
    page, by, lic, path, what = SRC[sid]
    out.append(f'| `{sid}` | {page} | {by} | {lic} | {os.path.basename(path)} | {what}{". " + NOTES[sid] if sid in NOTES else ""} |')
  out += ['', '## Files', '', '| File | Sources | Licence | Fetched or made | What we did |', '|---|---|---|---|---|']
  for key, files in made.items():
    for fn, d, m, spec in files:
      sids = []
      for sid, _ in spec['layers']:
        if sid not in sids: sids.append(sid)
      lic = ' and '.join(sorted({SRC[s][2] for s in sids}))
      srcs = '; '.join(dict.fromkeys(f'{SRC[s][0]} ({SRC[s][1]})' for s in sids))   # a page once, however many of its files
      out.append(f'| `{fn}` | {srcs} | {lic} | {max(fetched(s) for s in sids)} | {did(spec)} |')
  open(os.path.join(OUT, 'LICENCES.md'), 'w').write('\n'.join(out) + '\n')

if __name__ == '__main__':
  main()
