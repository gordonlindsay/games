// Counties 1 Essex. The division publishes scores, standings and next week's fixtures in dated bulletins.
import { execFileSync } from 'node:child_process';
import { addDays, daysBetween, entryOf, entryProblems, realDay, runProblems, seasonOf } from './lib.mjs';

export const league = 'Counties 1 Essex';

// The division archives each Saturday's report under the season it belongs to.
// Holiday weekends can have no report. Only an actual 404 moves us back a week.
export function bulletinDates(today) {
  const season = seasonOf(today), year = season.slice(2,4);
  const saturday = addDays(today, -((new Date(today + 'T12:00:00Z').getUTCDay() + 1) % 7));
  const dates = [];
  for (let ago = 0; ago < 42; ago += 7) {
    const day = addDays(saturday, -ago);
    if (seasonOf(day) !== season) break;
    const file = day.slice(8) + day.slice(5,7) + day.slice(2,4);
    dates.push([day, 'https://rfulondon.com/res' + year + '/lon' + file + '.pdf']);
  }
  return dates;
}

export function parseBulletin(text, day) {
  const rows = [], matches = [];
  const stamp = new Date(day + 'T12:00:00Z').toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric', timeZone:'UTC' });
  const dated = [...text.matchAll(/(?:Matches To|Date)\s*:\s*(?:\w+\s+)?0?(\d{1,2}\s+[a-z]+,?\s+\d{4})/gi)]
    .some(m => m[1].replace(',', '').replace(/\s+/g, ' ') === stamp);
  if (!dated) throw new Error('RFU bulletin does not confirm its date ' + day);
  let inside = false, date = null;
  for (const raw of text.split(/\f|\r?\n/)) {
    const line = raw.trim();
    if (/^Counties 1 Essex(?:\s{2,}|$)/i.test(line)) { inside = true; date = null; continue; }
    if (!inside || !line) continue;
    if (/^(Counties|Regional|Fixtures and Results|Printed|\* Denotes|RUGBY FOOTBALL UNION)\b/i.test(line)) { inside = false; continue; }
    const d = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(line);
    if (d) { date = d[3] + '-' + d[2] + '-' + d[1]; continue; }
    const row = /^\*?\s*(.+?)\s+(-?\d+(?:\s+-?\d+){9})$/.exec(line);
    if (row) {
      const [p,w,draw,l,pf,pa,pd,pts] = row[2].split(/\s+/).map(Number);
      if (w+draw+l !== p || pf-pa !== pd || Math.min(p,w,draw,l,pf,pa) < 0) throw new Error('Invalid RFU table row for ' + row[1]);
      rows.push({ name:row[1], rank:rows.length + 1, p, w, d:draw, l, pf, pa, pts });
      continue;
    }
    const game = /^(.+?)\s{2,}(?:(\d{1,3})\s*-\s*(\d{1,3})|-)\s{2,}(.+?)$/.exec(line);
    if (game && date) {
      if (!realDay(date) || (!!game[2] && date > day)) throw new Error('Invalid RFU score date ' + date);
      matches.push({ date, home:game[1], away:game[4], h:game[2] ? +game[2] : null, a:game[3] ? +game[3] : null });
    }
  }
  const teams = new Set(rows.map(r => r.name));
  if (teams.size < 4 || teams.size !== rows.length || matches.some(m => !teams.has(m.home) || !teams.has(m.away) || m.home === m.away)) throw new Error('Incomplete or inconsistent RFU Essex bulletin for ' + day);
  return { day, rows, matches };
}

export function bulletinEntries(current, previous, clubs, idOf, held, today, known) {
  const entries = {}, byName = new Map(current.rows.map(r => [r.name, r]));
  const before = new Map((previous?.rows || []).map(r => [r.name, r]));
  const calendar = [...(previous?.matches || []), ...current.matches].sort((a,b) => a.date.localeCompare(b.date));
  const problems = previous ? runProblems({}, null, [{ league, now:current.rows, was:previous.rows, days:daysBetween(previous.day, current.day) }]) : [];
  if (problems.length) throw new Error(problems.join(', '));
  for (const [id, team] of clubs) {
    const row = byName.get(team);
    if (!row) throw new Error('RFU table has no ' + team);
    const line = { league, pos:row.rank, of:byName.size, p:row.p, w:row.w, d:row.d, l:row.l, pts:row.pts, read:current.day };   // right as of the bulletin's day
    const games = calendar.filter(m => m.home === team || m.away === team);
    const played = games.filter(m => m.h !== null).at(-1);
    if (!played || (held?.[id] && held[id].date > played.date)) {
      if (held?.[id]) {
        const entry = { ...held[id], ...(held[id].date > current.day ? null : line) };   // a result from after the bulletin keeps the line it came with
        if (!entryProblems(entry, 'clubs', known, today).length) entries[id] = entry;
      }
      continue;
    }
    const home = played.home === team, opp = home ? played.away : played.home;
    const opponent = byName.get(opp), was = before.get(team), they = before.get(opp);
    const next = games.find(m => m.date > played.date && m.h === null)?.date;
    const places = previous && played.date > previous.day && was && they && row.p === was.p+1 && opponent.p === they.p+1
      ? { prePos:was.rank, oppPos:they.rank, preP:was.p, oppPreP:they.p } : {};
    if (played.date >= addDays(today, -60)) entries[id] = entryOf({ ...line, ...places, date:played.date, ha:home ? 'h' : 'a', f:home ? played.h : played.a, a:home ? played.a : played.h, opp:idOf(league, opp), oppName:opp, next, comp:league, src:'rfu-london' });
  }
  return entries;
}

export async function readEssex(fetcher, clubs, idOf, held, today, known) {
  const reports = [];
  for (const [day,url] of bulletinDates(today)) {
    const response = await fetcher.get(url);
    if (response.status === 404) continue;
    if (response.status !== 200 || !Buffer.isBuffer(response.body) || response.body.subarray(0,5).toString() !== '%PDF-') throw new Error('Invalid RFU bulletin for ' + day);
    const text = execFileSync('pdftotext', ['-layout','-','-'], { input:response.body, timeout:20000, maxBuffer:4*1024*1024, encoding:'utf8' });
    reports.push(parseBulletin(text, day));
    if (reports.length === 2) break;
  }
  if (!reports.length) throw new Error('No published RFU Essex bulletin in the last six weeks');
  return { entries:bulletinEntries(reports[0], reports[1], clubs, idOf, held, today, known), day:reports[0].day };
}
