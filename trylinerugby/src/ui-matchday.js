/* Conditions are fixed when a fixture starts. Only playback preferences change here. */
$('md-skip').addEventListener('click', daySkipIntro);

// One saved preference per switch, shared by the home screen, Settings and Pause.
function syncAudioControls() {
  for (const key of ['sound', 'commentary']) {
    for (const prefix of ['home-', 'pz-']) $(prefix + key).setAttribute('aria-pressed', String(settings[key]));
  }
  for (const seg of document.querySelectorAll('.seg[data-key]')) {
    const key = seg.dataset.key;
    if (key === 'sound' || key === 'commentary') [...seg.children].forEach((b, i) =>
      b.setAttribute('aria-pressed', String((i === 0) === settings[key])));
  }
}
function setAudioPreference(key, enabled) {
  settings[key] = enabled;
  if (key === 'sound') {
    if (settings.sound) ac();
    else soundOff();
  } else if (!settings.commentary) daySilence();
  if (settings.sound && settings.commentary && dayCurrent()) dayVoices().prepare();
  if (practice) {
    // Drills use temporary settings. Only persist the changed audio preference.
    practice.settings[key] = settings[key];
    saveWith(practice.settings);
  } else save();
  syncAudioControls();
}
for (const key of ['sound', 'commentary']) {
  $('home-' + key).addEventListener('click', () => {
    if (!$('s-home').hidden && !$('home-main').hidden) setAudioPreference(key, !settings[key]);
  });
  $('pz-' + key).addEventListener('click', () => {
    if (M && M.paused && !$('m-pause').hidden) setAudioPreference(key, !settings[key]);
  });
}
