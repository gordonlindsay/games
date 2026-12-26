// Exercise the first-run controls by touch, including a relaunch with the saved profile.
import assert from 'node:assert/strict';
import { playwright, serve } from './listing-shots.mjs';

const browser = await playwright().chromium.launch();
const server = await serve();
const url = `http://127.0.0.1:${server.address().port}/trylinerugby/`;
try {
  for (const [age, width, height] of [['mini',568,320], ['junior',844,390], ['adult',932,430]]) {
    const context = await browser.newContext({ viewport:{ width, height }, isMobile:true, hasTouch:true, serviceWorkers:'block' });
    try {
      // The game normally suppresses first-run setup for automated screenshot and engine tools.
      await context.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get:() => false }));
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      const linkedClub = age === 'adult' ? 'COB' : null;
      await page.goto(linkedClub ? url + '#club=' + linkedClub : url);
      const play = page.getByRole('button', { name:'Play a Quick Match', exact:true });
      assert.equal(await play.isVisible(), false);
      // re-pinned 20 Dec 2026 (several players on one phone): the setup opens on Your Union, then Your Name; Skip on each, as a person may
      // (21 Dec 2026) each step comes up where the last was pressed, so for a moment it takes no tap (the hold, tapUp in src/career-life.js):
      // a person looks before pressing again, and so does this
      const look = () => page.waitForTimeout(500);
      await page.locator('#su-opts .su-union').first().waitFor({ state:'visible' });
      await page.locator('#su-skip').tap();
      await page.locator('#su-name').waitFor({ state:'visible' }); await look();
      await page.locator('#su-skip').tap();
      await page.locator(`#su-opts [data-v="${age}"]`).waitFor({ state:'visible' }); await look();
      await page.locator(`#su-opts [data-v="${age}"]`).tap();
      await play.waitFor({ state:'visible' }); await look();
      const box = await play.boundingBox();
      assert.ok(box && box.height >= 44 && box.x >= 0 && box.y >= 0 && box.x+box.width <= width+1 && box.y+box.height <= height+1, 'Quick Match fits the visible screen');
      await play.tap();
      await page.locator('#hud').waitFor({ state:'visible' });
      const state = await page.evaluate(() => {
        const game = window.__tryline;
        return { age:game.profile.get().age, fixture:game.M.nat.map(t => t.id), human:game.M.side.map(s => !!s.human), demo:!!game.M.demo, kids:!!game.M.kids };
      });
      assert.equal(state.age, age);
      assert.equal(state.demo, false);
      assert.equal(state.kids, age === 'mini');
      assert.deepEqual(state.human, [true, false]);
      assert.equal(new Set(state.fixture).size, 2);
      if (linkedClub) assert.equal(state.fixture[0], linkedClub);
      await page.reload();
      await page.locator('#s-home').waitFor({ state:'visible' });
      const saved = await page.evaluate(() => ({ profile:window.__tryline.profile.get(), club:window.__tryline.debug.settings().myClub }));
      assert.deepEqual([saved.profile.age, saved.profile.gender, saved.profile.look, !!saved.club], [age, null, null, false]);
      await page.getByRole('button', { name:'Choose My Club', exact:true }).tap();
      await page.locator('#fl-q').waitFor({ state:'visible' });
      assert.deepEqual(errors, []);
      console.log(`${age} at ${width}×${height}: kicked off and relaunched at Home`);
    } finally { await context.close(); }
  }
} finally {
  await browser.close();
  server.close();
}
