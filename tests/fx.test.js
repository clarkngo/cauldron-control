"use strict";
/* Tests for the optional visual effects (plain requestAnimationFrame and the Web Animations API): honest, and off under Reduce motion. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM, VirtualConsole } = require("jsdom");

const ROOT = path.join(__dirname, "..");
const HTML = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

function load(prep) {
  const errors = [], vc = new VirtualConsole(); vc.on("jsdomError", e => errors.push(String(e.message || e)));
  const dom = new JSDOM(HTML, { url: "http://localhost/", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      let seed = 777; w.Math.random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
      w.scrollTo = () => {}; w.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: () => () => {}, set: () => true });
      if (prep) prep(w);
    } });
  const w = dom.window; return { w, d: w.document, $: id => w.document.getElementById(id), CC: w.CC, FX: w.CC.fx, errors };
}
function withGame(fn, prep) { const env = load(prep); try { fn(env); assert.deepEqual(env.errors, []); } finally { env.w.close(); } }
function begin(env, r) { env.d.querySelector(`#jumpRow button[data-round="${r}"]`).click(); env.$("btnBegin").click(); env.CC.A.pause(); }
const gaugeAngle = env => +env.$("needle").getAttribute("transform").match(/rotate\(([-\d.]+)/)[1];

test("no third-party library ships with the game, and it makes no network request", () => {
  assert.ok(!/gsap|greensock/i.test(HTML), "no animation library");
  assert.ok(!/<script[^>]+src=/i.test(HTML));
  const scripts = HTML.match(/<script\b[^>]*>[\s\S]*?<\/script>/g) || [];
  assert.equal(scripts.length, 2, "two inline scripts: the theme switch that runs before first paint, and the game itself");
  assert.ok(scripts[0].length < 400 && /cc-theme/.test(scripts[0]), "the first script only sets the theme");
  assert.ok(!/\bfetch\s*\(|XMLHttpRequest|sendBeacon|new WebSocket|<link[^>]+href=["']http/i.test(HTML));
  assert.ok(HTML.length < 250 * 1024, `index.html is ${Math.round(HTML.length / 1024)} KB`);
});

test("the effects are switched on by default", () => withGame(env => {
  assert.equal(env.FX.on(), true);
}));

test("the gauge needle points where the TRUE pressure is (instantly when motion is reduced)", () => withGame(env => {
  env.$("motionToggle").click();                                    // Reduce motion on: the needle jumps straight there
  begin(env, 1); for (let i = 0; i < 5; i++) env.CC.step();
  const P = 1.0 + (env.CC.state().T - 20) * 0.012, expect = -120 + (P - 1.0) / 1.4 * 240;
  assert.ok(Math.abs(gaugeAngle(env) - expect) < 2, `needle ${gaugeAngle(env)} vs expected ${expect.toFixed(1)}`);
  assert.equal(env.d.querySelectorAll("#gauge #needle").length, 1, "the dial is drawn once");
  assert.match(env.$("gauge").getAttribute("aria-label"), /bar, normal/);
}));

test("the needle and vessel are driven by the TRUE state, not the spoofed display (round 3)", () => withGame(env => {
  begin(env, 3); for (let i = 0; i < 52; i++) env.CC.step();
  const s = env.CC.state(), t = env.FX.debug().target;
  assert.ok(s.T > 88 && Math.abs(s.reading - 75) < 2, "the display is spoofed while the vessel is hot");
  const kTrue = Math.max(0, Math.min(1, (s.T - 55) / 55)), kShown = Math.max(0, Math.min(1, (s.reading - 55) / 55));
  assert.ok(Math.abs(t.speed - (.8 + kTrue * 3.2)) < 0.01, "vessel speed follows the true temperature");
  assert.ok(Math.abs(t.speed - (.8 + kShown * 3.2)) > 0.5, "and clearly not the temperature on the screen");
  assert.ok(t.flame >= 0.99, "the flame follows the true heater output (100% under attack), not the 42% the HMI shows");
}));

test("Reduce motion stops every effect, restores the page, and turning it off again restarts them", () => withGame(env => {
  begin(env, 1); for (let i = 0; i < 3; i++) env.CC.step();
  assert.equal(env.FX.debug().ticking, true); assert.ok(env.d.body.classList.contains("fx"));
  env.$("motionToggle").click();                                    // on
  const d = env.FX.debug();
  assert.equal(d.ticking, false); assert.equal(d.animations, 0); assert.ok(!env.d.body.classList.contains("fx"));
  assert.equal(env.$("surface").getAttribute("ry"), "10"); assert.equal(env.$("liquid").getAttribute("y"), "100");
  assert.equal(env.FX.on(), false);
  env.CC.step(); assert.equal(env.FX.debug().ticking, false, "no effects start while motion is reduced");
  env.$("motionToggle").click();                                    // off again
  assert.equal(env.FX.on(), true); assert.equal(env.FX.debug().ticking, true);
}));

test("the system's prefers-reduced-motion setting turns the effects off from the start", () => withGame(env => {
  assert.equal(env.FX.on(), false); assert.ok(env.d.body.classList.contains("still"));
  begin(env, 1); env.CC.step(); assert.equal(env.FX.debug().ticking, false);
}, w => { w.matchMedia = q => ({ matches: /reduce/.test(q), addEventListener() {}, removeEventListener() {} }); }));

test("the debrief chart replays in two steps, can be skipped, and is static with reduced motion", () => {
  withGame(env => {
    begin(env, 3); while (!env.CC.state().ended) env.CC.step();
    assert.equal(env.$("chartCtl").hidden, false);
    assert.equal(env.FX.debug().chart, true, "replay is running");
    assert.equal(env.$("btnSkipChart").hidden, false); assert.equal(env.$("btnReplay").disabled, true);
    env.$("btnSkipChart").click();
    assert.equal(env.FX.debug().chart, false); assert.equal(env.$("btnSkipChart").hidden, true); assert.equal(env.$("btnReplay").disabled, false);
    env.$("btnReplay").click(); assert.equal(env.FX.debug().chart, true, "replay can be run again");
    env.$("btnNext").click(); assert.equal(env.FX.debug().chart, false, "leaving the screen stops it");
  });
  withGame(env => {
    env.$("motionToggle").click(); begin(env, 3); while (!env.CC.state().ended) env.CC.step();
    assert.equal(env.$("chartCtl").hidden, true); assert.equal(env.FX.debug().chart, false);
    assert.ok(env.$("dbChartText").textContent.length > 20, "the text alternative is unaffected");
  });
});

const recordAnimations = w => {
  w.__anims = [];
  w.Element.prototype.animate = function (frames, opts) {
    const a = { el: this, frames, opts, cancelled: false, cancel() { this.cancelled = true; if (this.oncancel) this.oncancel(); } };
    w.__anims.push(a); return a;
  };
};

test("screens fade in with the Web Animations API (nothing is left half-faded), and Reduce motion cancels it", () => withGame(env => {
  env.d.querySelector('#jumpRow button[data-round="2"]').click();
  const a = env.w.__anims.filter(x => !x.cancelled);
  assert.ok(a.length >= 3, "the brief's sections animate in");
  assert.ok(a.every(x => x.opts.fill === "backwards" && x.opts.duration <= 500), "each starts from hidden but ends with no leftover style");
  assert.ok(a.every(x => !x.el.style.opacity && !x.el.style.transform), "no inline styles are used");
  env.$("motionToggle").click();
  assert.ok(env.w.__anims.every(x => x.cancelled), "every effect is cancelled when motion is reduced");
  env.d.querySelector('#jumpRow button[data-round="3"]').click();
  assert.equal(env.w.__anims.filter(x => !x.cancelled).length, 0, "and none start while it is on");
}, recordAnimations));

test("alarms slide in, high and critical ones flash, and none animate under Reduce motion", () => withGame(env => {
  begin(env, 5); for (let i = 0; i < 40; i++) env.CC.step();
  const live = env.w.__anims.filter(x => !x.cancelled && x.el.closest && x.el.closest("#log"));
  assert.ok(live.length > 20, "the flood is animated");
  assert.ok(live.some(x => x.opts.duration === 1400), "a critical alarm flashes for 1.4 s");
  assert.ok(live.some(x => x.opts.duration === 220), "nuisance alarms slide in quickly");
  const before = env.w.__anims.length;
  env.$("motionToggle").click(); for (let i = 0; i < 5; i++) env.CC.step();
  assert.equal(env.w.__anims.length, before, "no new animation after Reduce motion is switched on");
}, recordAnimations));
