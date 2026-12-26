/* =========================================================
   An interview's pop-up (#m-interview; the owner, 26 Dec 2026), over a result. The rules, the questions and what an answer does: src/coach-interview.js.
   To be built: this is its place.
   ========================================================= */
let ivUp = null, ivAt = -Infinity;                     // the interview that is up: { q, step ('ask' or 'said'), said }; when its step came up (its buttons are held a moment, careerTapEarly)
/* The interview waiting on the result just shown, put up over it. False with none. */
function hcIvOpen() { return false; }
function hcIvShut() { if (!ivUp) return false; ivUp = null; $('m-interview').hidden = true; return true; }
$('m-interview').hidden = true;                        // closed until asked for (the tools' stand-in elements start open)
