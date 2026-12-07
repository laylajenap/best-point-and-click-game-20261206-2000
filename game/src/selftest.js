// selftest.js — automated playthrough used by ?selftest=1. It drives the same
// functions the mouse and keyboard call, from the opening line to the win
// banner, and reports PASS or FAIL in document.title for headless checks.

import {
  LINES,
  selectItem,
  clickHotspot,
  pressOrganKey,
  scaleHoldStart,
  scaleHoldEnd,
  pressEnterKey,
} from './world.js';

export function runSelftest(world) {
  const steps = [];
  function check(name, ok, detail) {
    steps.push({ name, ok: !!ok, detail: detail || '' });
    return !!ok;
  }

  check('starts at stage 0 with intro dialogue', world.stage === 0 && world.dialogue === LINES.intro);
  check('organ refuses without the tuning fork', clickHotspot(world, 'organ') === 'need-fork');
  selectItem(world, 'fork');
  check('fork can be selected', world.selected === 'fork');
  check('organ opens with the fork', clickHotspot(world, 'organ') === 'ready' && world.organ.active);
  check('wrong organ key resets the sequence', pressOrganKey(world, 'A') === 'wrong' && world.organ.next === 0);
  check('organ key D accepted', pressOrganKey(world, 'D') === 'ok');
  check('organ key A accepted', pressOrganKey(world, 'A') === 'ok');
  check('organ key S finishes tuning', pressOrganKey(world, 'S') === 'done' && world.stage === 1);
  check('scale refuses without the envelope', clickHotspot(world, 'scale') === 'need-envelope');
  selectItem(world, 'envelope');
  check('envelope can be selected', world.selected === 'envelope');
  check('scale opens with the envelope', clickHotspot(world, 'scale') === 'ready' && world.scale.active);
  scaleHoldStart(world);
  world.scale.needle = 0.5;
  check('scale packs the dew at the centre', scaleHoldEnd(world) === 'done' && world.stage === 2 && world.envelopeRain);
  check('funnel refuses without the rain envelope selected', clickHotspot(world, 'funnel') === 'need-rain');
  selectItem(world, 'envelope');
  check('rain envelope selected', world.selected === 'envelope' && world.envelopeRain);
  check('funnel opens with the rain envelope', clickHotspot(world, 'funnel') === 'ready' && world.funnel.ready);
  check('Enter sends the rain and wins', pressEnterKey(world) === 'won' && world.won && world.stage === 3);
  check('win dialogue shows', world.dialogue === LINES.win);

  const failed = steps.filter((s) => !s.ok);
  const result = {
    pass: failed.length === 0,
    steps,
    failed: failed.map((s) => s.name + (s.detail ? ': ' + s.detail : '')),
  };
  document.title = result.pass
    ? 'SELFTEST PASS'
    : 'SELFTEST FAIL: ' + result.failed.join(' | ');
  return result;
}
