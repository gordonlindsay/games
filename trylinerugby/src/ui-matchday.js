/* One set of controls, reachable before and during a match. The preview's
   opening fixture is local to the private HTML and uses standard teams/rules. */
const DAY_WEATHER = ['auto','day','rain','night'];
function dayRefresh(note) {
  const preview = dayPanel === 'preview', live = dayPanel === 'pause';
  $('md-play').hidden = $('md-pair').hidden = !preview;
  $('md-done').textContent = preview ? 'Main menu' : live ? 'Back' : 'Done';
  $('md-kicker').textContent = preview ? 'TryLine   /   Rugby sevens' : live ? 'Match paused' : 'TryLine Rugby';
  if (preview) {
    const [a,b]=dayExhibitionTeams();
    $('md-pair').innerHTML = jersey(a) + '<b>' + esc(a.name) + ' <i>v</i> ' + esc(b.name) + '</b>' + jersey(b);
  }
  for (const k of DAY_GROUND_KEYS) $('md-g-'+k).setAttribute('aria-pressed',String(settings.venue===k));
  for (const k of DAY_WEATHER) $('md-' + k).setAttribute('aria-pressed',String(settings.weather === k));
  const pair = !!(live && M.two);
  for (const i of CAMERA_IDS) {
    const b = $('md-view'+i);
    b.disabled = pair;
    b.setAttribute('aria-pressed',String((pair ? 0 : settings.cam) === i));
  }
  $('md-commentary').setAttribute('aria-pressed',String(settings.commentary));
  $('md-summary').textContent=$('md-'+settings.weather).textContent+'   ·   '+(settings.venue==='auto'?'By fixture':$('md-g-'+settings.venue).textContent);
  const learner = live ? levelOf(0) === 0 && !M.careerPro : settings.diff === 0;
  $('md-note').textContent = note || (!settings.sound ? 'Sound is off in Game settings.' :
    pair ? 'Both players share the top view.' :
    learner ? 'Tap Pass when a free runner calls. Steer to change target.' :
    preview ? 'Tap during the intro to go straight to kick-off.' :
    'Choose a camera to suit your view of the pitch.');
}
function revealGrounds(show){
  $('md-more').setAttribute('aria-expanded',String(show));
  for (const e of document.querySelectorAll('#md-fields .md-field:not(.md-camera)'))e.hidden=!show;
}
$('md-more').addEventListener('click',()=>revealGrounds($('md-more').getAttribute('aria-expanded')!=='true'));
function dayOpenPanel(source) {
  if (dayPanel || (source === 'pause' && (!M || !M.paused || practice))) return;
  dayPanel = source; revealGrounds(false);
  $('m-matchday').hidden = false; dayRefresh();
  const b = $(source === 'preview' ? 'md-play' : 'md-done');
  if (focusEl) setFocus(b);
  if (typeof b.focus === 'function') b.focus({preventScroll:true});
}
function dayClosePanel(launch = false) {
  if (!dayPanel) return;
  dayPack?.stop();
  const old = dayPanel;
  dayPanel = null; $('m-matchday').hidden = true;
  const b = $(old === 'pause' ? 'md-pause' : old === 'preview' ? 'b-match' : 'md-open');
  if (focusEl) setFocus(launch ? null : b);
  if (!launch && typeof b.focus === 'function') b.focus({preventScroll:true});
  if (old === 'pause') {
    renderHintSwitches(); syncCameraButtons();
    pauseKey = '';
  } else renderHome();
}
function dayPreviewStart() {
  if (!window.TRYLINE_PREVIEW) return;
  if (!settings.camPick) {
    settings.cam = 4; settings.camPick = true;
    settings.weather = 'night';
  }
  dayOpenPanel('preview');
}
function dayPreviewPlay() {
  if (!window.TRYLINE_PREVIEW || dayPanel !== 'preview') return;
  const [a,b] = dayExhibitionTeams();
  dayClosePanel(true);
  startMatch(a,b,false);
}
$('md-open').addEventListener('click', () => dayOpenPanel('home'));
$('md-pause').addEventListener('click', () => dayOpenPanel('pause'));
$('md-skip').addEventListener('click', daySkipIntro);
$('md-play').addEventListener('click', dayPreviewPlay);
$('md-done').addEventListener('click', () => dayClosePanel());
for (const k of DAY_GROUND_KEYS) $('md-g-'+k).addEventListener('click', () => {
  settings.venue=k;
  if (dayCurrent()) {
    dayState.ground=dayGroundPick();
    if (BED) bedStop();
    pauseKey='';
  }
  const tips={auto:'The ground follows the fixture.',club:'Club ground. A small crowd, close to the touchline.',
    county:'County final atmosphere. Listen for the surge as play enters the 22.',
    international:'International test. A full stadium and a longer echo.'};
  save(); dayRefresh(tips[k]);
});
for (const k of DAY_WEATHER) $('md-'+k).addEventListener('click', () => {
  settings.weather = k;
  if (dayCurrent()) {
    dayState.weather = dayChooseWeather();
    // The pause card normally only redraws a few frames. Repaint the new lighting.
    pauseKey = '';
  }
  save(); dayRefresh(k === 'auto' ? 'The game chooses conditions at kick-off.' :
    k === 'rain' ? 'Rain affects the picture and sound. Handling stays the same.' :
    k === 'day' ? 'A clear pitch in daylight.' : 'An evening match under floodlights.');
});
for (const i of CAMERA_IDS) $('md-view'+i).addEventListener('click', () => {
  if (dayPanel === 'pause' && M.two) return;
  settings.cam = i; settings.camPick = true;
  if (dayPanel === 'pause') pauseKey = '';
  save(); dayRefresh(i === 5 ? 'Touchline view. Follow the arrow to score. Move up or down to change lanes.' :
    i === 4 ? 'High keeps both wings in view.' :
    i === 0 ? 'Look down on the pitch. Run to the right.' :
    i === 1 ? 'Low follows the ball from just behind your team.' : 'Mid shows the support runners and the defensive line.');
});
$('md-commentary').addEventListener('click', () => {
  settings.commentary = !settings.commentary;
  daySilence();
  save();
  dayRefresh(!settings.sound ? 'Sound is off in Game settings.' :
    settings.commentary ? 'Commentary on for key moments.' : 'Commentary off. You can still hear the crowd and players.');
});
$('m-matchday').addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const buttons = [...$('m-matchday').querySelectorAll('button')].filter(b => !b.disabled && !b.closest('[hidden]'));
  const first = buttons[0], last = buttons[buttons.length-1];
  if (document.activeElement === (e.shiftKey ? first : last)) {
    e.preventDefault(); (e.shiftKey ? last : first).focus();
  }
});
