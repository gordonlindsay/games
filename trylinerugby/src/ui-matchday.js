/* One set of controls, reachable before and during a match. The preview's
   opening fixture is local to the private HTML and uses standard teams/rules. */
const DAY_WEATHER = ['auto','day','rain','night'];
function dayRefresh(note) {
  const preview = dayPanel === 'preview', live = dayPanel === 'pause';
  $('md-play').hidden = $('md-pair').hidden = !preview;
  $('md-done').textContent = preview ? T_('Main menu') : live ? T_('Back') : T_('Done');
  $('md-kicker').textContent = preview ? 'TryLine   /   ' + T_('Rugby sevens') : live ? T_('Match paused') : T_('TryLine Rugby');   // the game's name is never translated
  if (preview) {
    const [a,b]=dayExhibitionTeams();
    $('md-pair').innerHTML = jersey(a) + '<b>' + esc(sideName(a)) + ' <i>' + esc(T_('v##versus')) + '</i> ' + esc(sideName(b)) + '</b>' + jersey(b);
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
  $('md-summary').textContent=$('md-'+settings.weather).textContent+'   ·   '+(settings.venue==='auto'?T_('By fixture'):$('md-g-'+settings.venue).textContent);   // the buttons' words are already in the language (langPage)
  const learner = live ? levelOf(0) === 0 && !M.careerPro : settings.diff === 0;
  $('md-note').textContent = note || (!settings.sound ? T_('Sound is off in Game settings.') :
    pair ? T_('Both players share the top view.') :
    learner ? T_('Tap Pass when a free runner calls. Steer to change target.') :
    preview ? T_('Tap during the intro to go straight to kick-off.') :
    T_('Choose a camera to suit your view of the pitch.'));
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
  const tips={auto:K_('The ground follows the fixture.'),club:K_('Club ground. A small crowd, close to the touchline.'),
    county:K_('County final atmosphere. Listen for the surge as play enters the 22.'),
    international:K_('International test. A full stadium and a longer echo.')};
  save(); dayRefresh(T_(tips[k]));
});
for (const k of DAY_WEATHER) $('md-'+k).addEventListener('click', () => {
  settings.weather = k;
  if (dayCurrent()) {
    dayState.weather = dayChooseWeather();
    // The pause card normally only redraws a few frames. Repaint the new lighting.
    pauseKey = '';
  }
  save(); dayRefresh(k === 'auto' ? T_('The game chooses conditions at kick-off.') :
    k === 'rain' ? T_('Rain affects the picture and sound. Handling stays the same.') :
    k === 'day' ? T_('A clear pitch in daylight.') : T_('An evening match under floodlights.'));
});
for (const i of CAMERA_IDS) $('md-view'+i).addEventListener('click', () => {
  if (dayPanel === 'pause' && M.two) return;
  settings.cam = i; settings.camPick = true;
  if (dayPanel === 'pause') pauseKey = '';
  save(); dayRefresh(i === 5 ? T_('Touchline view. Follow the arrow to score. Move up or down to change lanes.') :
    i === 4 ? T_('High keeps both wings in view.##High: the camera of that name') :
    i === 0 ? T_('Look down on the pitch. Run to the right.') :
    i === 1 ? T_('Low follows the ball from just behind your team.##Low: the camera of that name') : T_('Mid shows the support runners and the defensive line.##Mid: the camera of that name'));
});
$('md-commentary').addEventListener('click', () => {
  settings.commentary = !settings.commentary;
  daySilence();
  save();
  dayRefresh(!settings.sound ? T_('Sound is off in Game settings.') :
    settings.commentary ? T_('Commentary on for key moments.') : T_('Commentary off. You can still hear the crowd and players.'));
});
$('m-matchday').addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const buttons = [...$('m-matchday').querySelectorAll('button')].filter(b => !b.disabled && !b.closest('[hidden]'));
  const first = buttons[0], last = buttons[buttons.length-1];
  if (document.activeElement === (e.shiftKey ? first : last)) {
    e.preventDefault(); (e.shiftKey ? last : first).focus();
  }
});
