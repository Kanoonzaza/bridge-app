import { SUITS, NAME, SYMBOL, dummyPoints } from '../../cards.js';
import { plays } from '../../pool/answers.js';

// 1NT (15–17) and 2NT (20–21, or 22–24 after 2♣–2♦) auctions: responses, opener's replies, responder's next bid.
// Decisions get the card's answers as `sys` (js/pool/answers.js): Texas transfers and Smolen are pool questions.
// A meaning may belong to one option of the pool (its `opt`, e.g. 'texas:off'); the others are tagged by js/pool/tags.js.
const NT = '1nt-opening-and-responses-tier-0';
const SMOLEN = 'smolen-tier-2';
const GERBER = 'rkcb-1430-and-slam-tools-tier-1';
const R = (call, why, extra = {}) => ({ call, why, ...extra });
const top3 = (e, s) => ['A', 'K', 'Q'].filter((r) => e.hand[s].includes(r)).length;
const other = (M) => (M === 'H' ? 'S' : 'H');

// ---------- Responder over 1NT ----------
export function respond1NT(e, sys = null) {
  const h = e.hcp;
  const { S, H, D, C } = e.len;
  const long = ['H', 'S'].filter((M) => e.len[M] >= 6).sort((a, b) => e.len[b] - e.len[a])[0];
  const xfer = (M) => (M === 'H' ? '2D' : '2H');
  if (long) {
    if (h + e.len[long] - 6 >= 10 && h <= 15 && !plays(sys, 'texas', 'on')) return R(xfer(long), [`${e.len[long]} ${NAME[long]}`, `${h} HCP: game`, 'transfer, then bid game'], { plan: `Opener completes the transfer: bid 4${SYMBOL[long]}.` });
    if (h + e.len[long] - 6 >= 10 && h <= 15) return R(M4(long), [`${e.len[long]} ${NAME[long]}`, `${h} HCP: game${e.len[long] >= 7 && h >= 12 ? ', with slam interest after the transfer' : ', no slam interest'}`], { plan: e.len[long] >= 7 && h >= 12 ? `Opener bids 4${SYMBOL[long]}: bid 4NT (key cards) for slam.` : `Opener bids 4${SYMBOL[long]}: pass.` });
    return R(xfer(long), [`${e.len[long]} ${NAME[long]}`, 'transfer: the strong hand declares'],
      { plan: h <= 7 ? `Pass 2${SYMBOL[long]}.` : h <= 9 ? `Then 3${SYMBOL[long]} (invitational).` : `Then 4${SYMBOL[long]} (mild slam interest).` });
  }
  if (S >= 5 && H >= 5) {
    if (h <= 7) return R('2H', ['5-5 in the majors, weak: transfer to spades and pass']);
    if (h <= 9) return R('2D', ['5-5 in the majors, invitational'], { plan: 'Over 2♥, bid 2♠.' });
    return R('2H', ['5-5 in the majors, game forcing'], { plan: 'Over 2♠, bid 3♥.' });
  }
  const five = ['S', 'H'].find((M) => e.len[M] === 5);
  if (five && e.len[other(five)] === 4) {
    if (h <= 7) return R(xfer(five), [`5 ${NAME[five]} + 4 ${NAME[other(five)]}, weak: transfer to the 5-card major`], { plan: `Pass 2${SYMBOL[five]}.` });
    return R('2C', [`5 ${NAME[five]} + 4 ${NAME[other(five)]}`, 'Stayman first'],
      { plan: h <= 9 ? `Over 2♦, bid 2${SYMBOL[five]} (5 cards, invitational).` : `Over 2♦, bid 3${SYMBOL[other(five)]} (Smolen).` });
  }
  if (five) {
    return R(xfer(five), [`5 ${NAME[five]}`, 'transfer: the strong hand declares'],
      { plan: h <= 7 ? `Pass 2${SYMBOL[five]}.` : h <= 9 ? 'Then 2NT (5 cards, invitational).' : h <= 15 ? 'Then 3NT (choice of games).' : 'Then 4NT (quantitative).' });
  }
  if (h <= 7 && S >= 4 && H >= 4 && C <= 1) return R('2C', ['garbage Stayman: 4-4 in the majors, short clubs'], { plan: 'Pass whatever opener replies.' });
  if ((S >= 4 || H >= 4) && h >= 8) return R('2C', [`a 4-card major, ${h} HCP`, 'Stayman: look for a 4-4 fit']);
  const minor = ['C', 'D'].find((m) => e.len[m] >= 6);
  if (minor && e.len[minor] === 6 && top3(e, minor) >= 2 && h >= 6 && h <= 9) return R(`3${minor}`, [`good 6-card ${NAME[minor]}`, 'invites 3NT']);
  // Four-suit transfers (pool question 'nt-2s'): 2♠ = clubs, 2NT = diamonds; the 2NT invitation goes through Stayman.
  const fourSuit = plays(sys, 'nt-2s', 'four-suit');
  if (minor && h <= 7 && fourSuit) return R(minor === 'C' ? '2S' : '2N', [`${e.len[minor]} ${NAME[minor]}, weak`, 'transfer, then pass'], { plan: 'Opener completes the transfer: pass.' });
  if (minor && h <= 7) return R('2S', [`${e.len[minor]} ${NAME[minor]}, weak`], { plan: minor === 'C' ? 'Opener bids 3♣: pass.' : 'Opener bids 3♣: bid 3♦ to play.' });
  if (h >= 14 && ((C >= 5 && D >= 4) || (D >= 5 && C >= 4))) return R('3S', ['both minors', `${h} HCP: slam interest`], { plan: 'Opener shows a minor fit (4♣/4♦) or bids 3NT without one.' });
  if (minor && h >= 14 && h <= 19 && !fourSuit) return R('2S', [`${e.len[minor]} ${NAME[minor]}`, `${h} HCP: slam try in the minor`], { plan: `After 3♣, bid 4${SYMBOL[minor]} (slam try).` });
  if (h >= 20) return R('4C', [`${h} HCP: slam values`, 'Gerber: ask for aces']);
  if (h >= 18) return R('6N', [`${h} HCP opposite 15–17: small slam`]);
  if (h >= 16) return R('4N', [`${h} HCP: invite 6NT`]);
  if (h >= 10) return R('3N', [`${h} HCP: game`]);
  if (h >= 8 && fourSuit) return R('2C', [`${h} HCP: invite`, 'Stayman first: 2NT next (2NT itself is a transfer)'], { plan: 'Over any reply, bid 2NT to invite.' });
  if (h >= 8) return R('2N', [`${h} HCP: invite`]);
  return R('P', [`${h} HCP opposite 15–17: no game`]);
}
const M4 = (M) => (M === 'H' ? '4D' : '4H');

// Rows: [call, meaning, shows?, notes?, opt?]. A call may have one meaning per option: the key is then 'call|opt'.
const callTable = (rows, notes = NT) => Object.fromEntries(rows.map(([call, meaning, shows = {}, n = notes, opt]) => [opt ? `${call}|${opt}` : call, { meaning, shows, notes: n, ...(opt ? { opt } : {}) }]));

const ONE_NT = callTable([
  ['P', '0–7, no game.', { hcp: [0, 7] }],
  ['2C', 'Stayman: asks for a 4-card major (garbage Stayman allowed).', {}],
  ['2D', 'Transfer: 5+ hearts.', { len: { H: [5, 13] } }],
  ['2H', 'Transfer: 5+ spades.', { len: { S: [5, 13] } }],
  ['2S', 'Minor puppet: opener must bid 3♣. Weak with a long minor, or (then 4♣/4♦) a slam try in that minor.', {}],
  ['3S', 'Both minors (5-4 or longer), slam interest. (Proposed.)', { len: { C: [4, 13], D: [4, 13] } }],
  ['2N', '8–9 balanced, invitational.', { hcp: [8, 9] }, NT, 'nt-2s:puppet'],
  ['2S', 'Transfer to clubs: 6+ clubs, weak (to play).', { len: { C: [6, 13] } }, NT, 'nt-2s:four-suit'],
  ['2N', 'Transfer to diamonds: 6+ diamonds, weak (to play).', { len: { D: [6, 13] } }, NT, 'nt-2s:four-suit'],
  ['3C', 'Good 6-card clubs, invites 3NT.', { len: { C: [6, 6] } }],
  ['3D', 'Good 6-card diamonds, invites 3NT.', { len: { D: [6, 6] } }],
  ['3N', '10–15, to play.', { hcp: [10, 15] }],
  ['4C', 'Gerber: asks for aces.', {}],
  ['4D', 'Texas: transfer to 4♥, to play.', { len: { H: [6, 13] } }],
  ['4H', 'Texas: transfer to 4♠, to play.', { len: { S: [6, 13] } }],
  ['4H', 'To play: 6+ hearts.', { len: { H: [6, 13] } }, NT, 'texas:off'],
  ['4S', 'To play: 6+ spades.', { len: { S: [6, 13] } }, NT, 'texas:off'],
  ['4N', 'Quantitative: 16–17, invites 6NT.', { hcp: [16, 17] }],
  ['6N', 'To play.', { hcp: [18, 19] }],
]);

// ---------- Responder over 2NT (20–21) or 2♣–2♦–2NT (22–24): same structure one level higher ----------
export function respond2NT(e, min, sys = null) {
  const h = e.hcp;
  const need = 25 - min;
  const long = ['H', 'S'].filter((M) => e.len[M] >= 6).sort((a, b) => e.len[b] - e.len[a])[0];
  if (long && h >= need && h <= need + 6 && plays(sys, 'texas', 'on')) return R(M4(long), [`${e.len[long]} ${NAME[long]}`, `${h} HCP: game`]);
  const five = ['S', 'H'].find((M) => e.len[M] >= 5);
  if (five && e.len[other(five)] === 4 && h >= need) return R('3C', [`5 ${NAME[five]} + 4 ${NAME[other(five)]}`, 'Stayman'], { plan: `Over 3♦, bid 3${SYMBOL[other(five)]} (Smolen).` });
  if (five) return R(five === 'H' ? '3D' : '3H', [`${e.len[five]} ${NAME[five]}`, 'transfer'], { plan: h < need ? 'Pass the completion.' : 'Then 3NT (choice of games) or game in the major with 6.' });
  if ((e.len.S >= 4 || e.len.H >= 4) && h >= need) return R('3C', ['a 4-card major', 'Stayman']);
  if (e.len.C >= 5 && e.len.D >= 4 || e.len.D >= 5 && e.len.C >= 4) { if (h >= need + 6) return R('3S', ['both minors', 'slam interest']); }
  if (h >= need + 10) return R('6N', [`${h} HCP: small slam`]);
  if (h >= need + 7) return R('4N', [`${h} HCP: invite 6NT`]);
  if (h >= need) return R('3N', [`${h} HCP: game`]);
  return R('P', [`${h} HCP: no game`]);
}

// min: the opener's minimum (20 after 2NT, 22 after 2♣–2♦–2NT); Stayman needs game values opposite it.
const twoNTTable = (min = 20) => callTable([
  ['P', 'No game.', {}],
  ['3C', `Stayman: ${25 - min}+ HCP and a 4-card major (game values; no garbage Stayman).`, { hcp: [25 - min, 37] }],
  ['3D', 'Transfer: 5+ hearts.', { len: { H: [5, 13] } }],
  ['3H', 'Transfer: 5+ spades.', { len: { S: [5, 13] } }],
  ['3S', 'Both minors (5-4 or longer), slam interest.', {}],
  ['3N', 'To play.', {}],
  ['4C', 'Gerber: asks for aces.', {}],
  ['4D', 'Texas: transfer to 4♥.', { len: { H: [6, 13] } }],
  ['4H', 'Texas: transfer to 4♠.', { len: { S: [6, 13] } }],
  ['4H', 'To play: 6+ hearts.', { len: { H: [6, 13] } }, NT, 'texas:off'],
  ['4S', 'To play: 6+ spades.', { len: { S: [6, 13] } }, NT, 'texas:off'],
  ['4N', 'Quantitative: invites 6NT.', {}],
  ['6N', 'To play.', {}],
]);

// ---------- Opener's replies ----------
const stayman = (lv) => (e) => (e.len.H >= 4 ? R(`${lv}H`, ['4 hearts (bid hearts first with both majors)']) : e.len.S >= 4 ? R(`${lv}S`, ['4 spades']) : R(`${lv}D`, ['no 4-card major']));
const staymanTable = (lv) => callTable([
  [`${lv}D`, 'No 4-card major.', { len: { H: [0, 3], S: [0, 3] } }],
  [`${lv}H`, '4 hearts (may also have 4 spades).', { len: { H: [4, 5] } }],
  [`${lv}S`, '4 spades, not 4 hearts.', { len: { S: [4, 5], H: [0, 3] } }],
]);
const transferReply = (M, lv, superOk) => (e) => (superOk && e.len[M] >= 4 && e.hcp >= 17
  ? R(`${lv + 1}${M}`, [`4 ${NAME[M]} and a maximum`, 'super-accept'])
  : R(`${lv}${M}`, ['complete the transfer']));
const transferTable = (M, lv, superOk) => callTable([
  [`${lv}${M}`, 'Completes the transfer.', {}],
  ...(superOk ? [[`${lv + 1}${M}`, `Super-accept: 4 ${NAME[M]} and a maximum.`, { len: { [M]: [4, 5] } }]] : []),
]);
const gerberReply = (lv) => (e) => {
  const aces = SUITS.filter((s) => e.hand[s].includes('A')).length;
  const call = { 0: '4D', 4: '4D', 1: '4H', 2: '4S', 3: '4N' }[aces];
  return R(call, [`${aces} ace${aces === 1 ? '' : 's'}`]);
};
const GERBER_REPLIES = callTable([
  ['4D', '0 or 4 aces.', {}], ['4H', '1 ace.', {}], ['4S', '2 aces.', {}], ['4N', '3 aces.', {}],
], GERBER);

// ---------- Responder's next bid ----------
export function afterStayman(e, reply, min, sys = null) {
  const h = e.hcp;
  const need = 25 - min;
  const lv = Number(reply[0]);
  const inv = lv === 2 && h >= need - 2 && h < need;
  const s = reply[1];
  if (!inv && h < need) return R('P', [s === 'D' ? 'weak: play the diamond part-score' : 'weak: pass the reply']);
  if (s === 'D') {
    const five = ['S', 'H'].find((M) => e.len[M] === 5 && e.len[other(M)] === 4);
    if (five && inv) return R(`2${five}`, [`5 ${NAME[five]} + 4 ${NAME[other(five)]}`, 'invitational']);
    if (five && !plays(sys, 'smolen', 'on')) return R(`3${five}`, [`5 ${NAME[five]} + 4 ${NAME[other(five)]}`, `show the 5 ${NAME[five]}, game forcing: opener raises with 3 or bids 3NT`]);
    if (five) return R(`3${other(five)}`, [`4 ${NAME[other(five)]} + 5 ${NAME[five]}`, 'Smolen: game forcing, the notrump hand declares']);
    if (h >= 33 - min) return R('6N', [`${h} HCP: small slam`]);
    if (h >= 31 - min) return R('4N', [`${h} HCP: invite 6NT`]);
    return inv ? R('2N', [`${h} HCP: invite`]) : R('3N', [`${h} HCP: game`, 'no major fit']);
  }
  // With a 4-4 major fit, 16+ opposite 15–17 makes slam far more often than not (double dummy, 200 deals each:
  // 6M beat 4M by 6.3 IMPs a deal at 16 and 6.8 at 17), so there is no stopping in game.
  // A shapely 15 (a singleton or void to ruff: 17+ dummy points) makes it too (73% of 152 deals, +5.1 IMPs); a balanced 15 does not (-0.6).
  const slam = min === 15 ? h >= 16 || dummyPoints(e, s) >= 17 : h >= 33 - min;
  if (e.len[s] >= 4) return inv ? R(`3${s}`, [`4 ${NAME[s]}: a fit`, 'invitational']) : slam ? R(`6${s}`, [`4 ${NAME[s]}: a fit`, `${h} HCP opposite 15–17: small slam`]) : R(`4${s}`, [`4 ${NAME[s]}: a fit`, 'game']);
  if (h >= 33 - min) return R('6N', [`${h} HCP: small slam`]);
  if (h >= 31 - min) return R('4N', [`${h} HCP: invite 6NT`]);
  if (s === 'H' && e.len.S >= 4) return inv ? R('2S', ['4 spades, no heart fit', 'invitational']) : R('3N', ['4 spades, game values', 'opener corrects to 4♠ with 4 spades']);
  return inv ? R('2N', [`${h} HCP: invite`]) : R('3N', [`${h} HCP: game`]);
}

function staymanFollowTable(reply) {
  const lv = Number(reply[0]);
  const s = reply[1];
  const rows = [['P', 'Weak: to play.', {}]];
  if (s === 'D') {
    rows.push(['3H', '5 hearts (and 4 spades), game forcing: opener raises with 3 hearts or bids 3NT.', { len: { H: [5, 5], S: [4, 4] }, force: 'game' }, NT, 'smolen:off']);
    rows.push(['3S', '5 spades (and 4 hearts), game forcing: opener raises with 3 spades or bids 3NT.', { len: { S: [5, 5], H: [4, 4] }, force: 'game' }, NT, 'smolen:off']);
    if (lv === 2) {
      rows.push(['2H', '5 hearts + 4 spades, invitational.', { len: { H: [5, 5], S: [4, 4] } }]);
      rows.push(['2S', '5 spades + 4 hearts, invitational.', { len: { S: [5, 5], H: [4, 4] } }]);
    }
    rows.push(['3H', 'Smolen: 4 hearts + 5 spades, game forcing.', { len: { H: [4, 4], S: [5, 5] } }, SMOLEN]);
    rows.push(['3S', 'Smolen: 4 spades + 5 hearts, game forcing.', { len: { S: [4, 4], H: [5, 5] } }, SMOLEN]);
  } else {
    if (lv === 2) rows.push([`3${s}`, `4 ${NAME[s]}, invitational.`, { len: { [s]: [4, 13] } }]);
    rows.push([`4${s}`, `4 ${NAME[s]}, to play.`, { len: { [s]: [4, 13] } }]);
    if (s === 'H' && lv === 2) rows.push(['2S', '4 spades (not 4 hearts), invitational.', { len: { S: [4, 4] } }]);
  }
  if (lv === 2) rows.push(['2N', 'Invitational, no fit.', {}]);
  rows.push(['3N', s === 'H' ? 'To play; may hold 4 spades (opener corrects to 4♠ with 4).' : 'To play.', {}]);
  rows.push(['4N', 'Quantitative: invites 6NT.', {}], ['6N', 'To play.', {}]);
  if (s !== 'D') rows.push([`6${s}`, 'Small slam.', {}]);
  return callTable(rows);
}

// After a super-accept (17, 4 trumps): game needs 6 HCP with a flat 5-card suit. A singleton or void is worth
// 2 more, each extra trump 1 (double-dummy study: 4M beats stopping in 3M from there on, at both vulnerabilities).
export function superAcceptReply(e, M) {
  const short = ['S', 'H', 'D', 'C'].some((x) => x !== M && e.len[x] <= 1);
  const worth = e.hcp + (short ? 2 : 0) + Math.max(0, e.len[M] - 5);
  const why = [`${e.hcp} HCP`, `${e.len[M]} ${NAME[M]}`, ...(short ? ['a singleton or void'] : [])];
  return worth >= 6 ? R(`4${M}`, [...why, 'opener super-accepted: game']) : R('P', [...why, 'too weak for game even opposite a maximum']);
}

export function afterTransfer(e, M, completion, min, sys = null) {
  const h = e.hcp;
  const need = 25 - min;
  const lv = Number(completion[0]);
  const L = e.len[M];
  if (min === 15 && lv === 3) return superAcceptReply(e, M);
  if (lv === 3) {
    if (h < need) return R('P', [`${h} HCP: no game`]);
    if (L >= 6) return R(`4${M}`, [`${L} ${NAME[M]}`, 'game']);
    if (h >= need + 7) return R('4N', [`${h} HCP: quantitative, 5-card ${NAME[M]}`]);
    return R('3N', ['5 cards, game values: opener chooses 3NT or the major']);
  }
  if (M === 'H' && e.len.S >= 5) return R('2S', ['5 spades too, invitational']);
  if (M === 'S' && e.len.H >= 5 && h >= need) return R('3H', ['5 hearts too, game forcing']);
  if (h < need - 2) return R('P', [`${h} HCP: weak, play here`]);
  if (L >= 6) return h < need ? R(`3${M}`, [`${L} ${NAME[M]}`, 'invitational']) : R(`4${M}`, [`${L} ${NAME[M]}`, plays(sys, 'texas', 'on') ? 'game with mild slam interest' : 'game']);
  if (h < need) return R('2N', ['5 cards, invitational']);
  if (h >= need + 6) return R('4N', [`${h} HCP: quantitative, 5-card ${NAME[M]}`]);
  return R('3N', ['5 cards, game values: opener chooses 3NT or the major']);
}

function transferFollowTable(M, completion, superAccepted) {
  const lv = Number(completion[0]);
  if (superAccepted) return callTable([
    ['P', 'No game: a flat 0–5, 0–3 with a singleton or void, or 0–4 with 6 trumps.', {}],
    [`4${M}`, 'Game: a flat 6+, 4+ with a singleton or void, or 5+ with 6 trumps.', {}],
  ]);
  const rows = [
    ['P', 'Weak: to play.', {}],
    ['3N', `Exactly 5 ${NAME[M]}, game values: choose 3NT or 4${SYMBOL[M]}.`, { len: { [M]: [5, 5] } }],
    [`4${M}`, lv === 2 ? `6+ ${NAME[M]}, game, mild slam interest.` : `6+ ${NAME[M]}, game.`, { len: { [M]: [6, 13] } }, NT, 'texas:on'],
    [`4${M}`, `6+ ${NAME[M]}, game.`, { len: { [M]: [6, 13] } }, NT, 'texas:off'],
    ['4N', `Quantitative with 5 ${NAME[M]} (not RKCB).`, {}],
  ];
  if (lv === 2) {
    rows.push([`3${M}`, `6+ ${NAME[M]}, invitational.`, { len: { [M]: [6, 13] } }]);
    rows.push(['2N', `Exactly 5 ${NAME[M]}, invitational.`, { len: { [M]: [5, 5] } }]);
    if (M === 'H') rows.push(['2S', '5-5 in the majors, invitational.', { len: { H: [5, 13], S: [5, 13] } }]);
    if (M === 'S') rows.push(['3H', '5-5 in the majors, game forcing.', { len: { H: [5, 13], S: [5, 13] } }]);
    for (const s of ['C', 'D']) rows.push([`3${s}`, `Natural, 4+ ${NAME[s]}, game forcing.`, { len: { [s]: [4, 13] }, force: 'game' }]);
  }
  return callTable(rows);
}

const quantReply = (e, min) => (e.hcp >= min + 2 || (e.hcp === min + 1 && e.pattern[0] >= 5) ? R('6N', [`${e.hcp} HCP: accept`]) : R('P', [`${e.hcp} HCP: decline`]));

const S1 = [];
const add = (after, calls, decide, extra = {}) => S1.push({ after, calls, decide, ...extra });

// 1NT
add(['1N'], ONE_NT, (e, sys) => respond1NT(e, sys));
add(['1N', '2C'], staymanTable(2), stayman(2));
add(['1N', '2D'], transferTable('H', 2, true), transferReply('H', 2, true));
add(['1N', '2H'], transferTable('S', 2, true), transferReply('S', 2, true));
add(['1N', '2S'], callTable([['3C', 'Forced.', {}]]), () => R('3C', ['the puppet forces 3♣']));
// Four-suit transfers: opener completes; responder passes.
add(['1N', '2S'], callTable([['3C', 'Completes the transfer to clubs.', {}]]), () => R('3C', ['complete the transfer']), { opt: 'nt-2s:four-suit' });
add(['1N', '2N'], callTable([['3D', 'Completes the transfer to diamonds.', {}]]), () => R('3D', ['complete the transfer']), { opt: 'nt-2s:four-suit' });
add(['1N', '2S', '3C'], callTable([['P', 'Clubs: to play.', {}]]), () => R('P', ['to play in clubs']), { opt: 'nt-2s:four-suit' });
add(['1N', '2N', '3D'], callTable([['P', 'Diamonds: to play.', {}]]), () => R('P', ['to play in diamonds']), { opt: 'nt-2s:four-suit' });
add(['1N', '2N'], callTable([['P', '15: decline.', { hcp: [15, 15] }], ['3N', '16–17: accept.', { hcp: [16, 17] }]]),
  (e) => (e.hcp >= 16 ? R('3N', [`${e.hcp} HCP: accept`]) : R('P', [`${e.hcp} HCP: decline`])));
for (const m of ['C', 'D']) {
  add(['1N', `3${m}`], callTable([['P', 'No fitting honor or a suit unstopped.', {}], ['3N', `To play: a ${NAME[m]} honor and the other suits stopped.`, {}]]),
    (e) => (/[AKQ]/.test(e.hand[m]) ? R('3N', [`an honor in ${NAME[m]}: the suit should run`]) : R('P', [`no ${NAME[m]} honor`])));
}
add(['1N', '4D'], callTable([['4H', 'Completes the Texas transfer.', {}]]), () => R('4H', ['complete the Texas transfer']));
add(['1N', '4H'], callTable([['4S', 'Completes the Texas transfer.', {}]]), () => R('4S', ['complete the Texas transfer']));
// After the Texas transfer is completed, a 7-card major with 12+ HCP opposite 15–17 asks for key cards: slam makes
// more often than not (measured double dummy), and Texas is otherwise a sign-off.
const slamAfterTexas = (M) => [
  callTable([['P', 'Sign-off: game only.', {}], ['4N', `RKCB for ${NAME[M]}: slam try with a 7+ card suit and 12+ HCP.`, { len: { [M]: [7, 13] }, hcp: [12, 37] }]]),
  (e) => (e.len[M] >= 7 && e.hcp >= 12 ? R('4N', [`${e.len[M]} ${NAME[M]} and ${e.hcp} HCP opposite 15–17: slam is likely`, 'ask for key cards (RKCB)']) : R('P', ['game only: partner placed the contract'])),
];
add(['1N', '4D', '4H'], ...slamAfterTexas('H'));
add(['1N', '4H', '4S'], ...slamAfterTexas('S'));
add(['1N', '4N'], callTable([['P', '15: decline.', {}], ['6N', '17, or 16 with a good 5-card suit: accept.', {}]]), (e) => quantReply(e, 15));
add(['1N', '4C'], GERBER_REPLIES, gerberReply(4));
for (const pass of ['3N', '6N']) add(['1N', pass], callTable([['P', 'To play.', {}]]), () => R('P', ['partner placed the contract']));
for (const reply of ['2D', '2H', '2S']) add(['1N', '2C', reply], staymanFollowTable(reply), (e, sys) => afterStayman(e, reply, 15, sys));
add(['1N', '2D', '2H'], transferFollowTable('H', '2H', false), (e, sys) => afterTransfer(e, 'H', '2H', 15, sys));
add(['1N', '2H', '2S'], transferFollowTable('S', '2S', false), (e, sys) => afterTransfer(e, 'S', '2S', 15, sys));
add(['1N', '2D', '3H'], transferFollowTable('H', '3H', true), (e, sys) => afterTransfer(e, 'H', '3H', 15, sys));
add(['1N', '2H', '3S'], transferFollowTable('S', '3S', true), (e, sys) => afterTransfer(e, 'S', '3S', 15, sys));
add(['1N', '3S'], callTable([['3N', 'No 4-card minor: no slam.', {}], ['4C', '4+ clubs: slam interest.', { len: { C: [4, 13] } }], ['4D', '4+ diamonds: slam interest.', { len: { D: [4, 13] } }]]),
  (e) => (e.len.C >= 4 || e.len.D >= 4 ? (e.len.D > e.len.C ? R('4D', [`${e.len.D} diamonds: a fit`]) : R('4C', [`${e.len.C} clubs: a fit`])) : R('3N', ['no 4-card minor'])));
for (const m of ['C', 'D']) {
  add(['1N', '2S', '3C', `4${m}`], callTable([[`5${m}`, 'Minimum or no fit: game.', {}], [`6${m}`, 'Maximum with a fit: slam.', {}]]),
    (e) => (e.hcp >= 16 && e.len[m] >= 3 ? R(`6${m}`, [`${e.hcp} HCP and ${e.len[m]} ${NAME[m]}: accept the slam try`]) : R(`5${m}`, ['decline the slam try: game in the minor'])));
}
add(['1N', '2S', '3C'], callTable([['P', 'Long clubs: to play.', {}], ['3D', 'Long diamonds: to play.', {}], ['4C', '6+ clubs: slam try. (Proposed.)', {}], ['4D', '6+ diamonds: slam try. (Proposed.)', {}]]),
  (e) => (e.hcp >= 14 ? R(e.len.D > e.len.C ? '4D' : '4C', ['strong long minor: slam try']) : e.len.D > e.len.C ? R('3D', ['long diamonds: to play']) : R('P', ['long clubs: to play'])));

// 2NT and 2♣–2♦–2NT
for (const [pre, min] of [[['2N'], 20], [['2C', '2D', '2N'], 22]]) {
  add([...pre], twoNTTable(min), (e, sys) => respond2NT(e, min, sys));
  add([...pre, '3C'], staymanTable(3), stayman(3));
  add([...pre, '3D'], transferTable('H', 3, false), transferReply('H', 3, false));
  add([...pre, '3H'], transferTable('S', 3, false), transferReply('S', 3, false));
  add([...pre, '4D'], callTable([['4H', 'Completes the Texas transfer.', {}]]), () => R('4H', ['complete the Texas transfer']));
  add([...pre, '4H'], callTable([['4S', 'Completes the Texas transfer.', {}]]), () => R('4S', ['complete the Texas transfer']));
  add([...pre, '4N'], callTable([['P', 'Minimum: decline.', {}], ['6N', 'Maximum: accept.', {}]]), (e) => quantReply(e, min));
  add([...pre, '4C'], GERBER_REPLIES, gerberReply(4));
  add([...pre, '3S'], callTable([['3N', 'No minor fit.', {}], ['4C', '4+ clubs.', {}], ['4D', '4+ diamonds.', {}]]),
    (e) => (e.len.C >= 4 && e.len.C >= e.len.D ? R('4C', ['club fit']) : e.len.D >= 4 ? R('4D', ['diamond fit']) : R('3N', ['no minor fit'])));
  for (const pass of ['3N', '6N']) add([...pre, pass], callTable([['P', 'To play.', {}]]), () => R('P', ['partner placed the contract']));
  for (const reply of ['3D', '3H', '3S']) add([...pre, '3C', reply], staymanFollowTable(reply), (e, sys) => afterStayman(e, reply, min, sys));
  add([...pre, '3D', '3H'], transferFollowTable('H', '3H', false), (e, sys) => afterTransfer(e, 'H', '3H', min, sys));
  add([...pre, '3H', '3S'], transferFollowTable('S', '3S', false), (e, sys) => afterTransfer(e, 'S', '3S', min, sys));
}

const SITUATIONS = S1;
// Each decision gets the card's answers (st.sys); a meaning that belongs to one option carries `opt`.
const entries = SITUATIONS.flatMap((sit) => Object.entries(sit.calls).map(([key, c]) => {
  const call = key.split('|')[0];
  return {
    after: sit.after,
    call,
    meaning: c.meaning,
    shows: c.shows,
    notes: c.notes,
    ...(c.opt || sit.opt ? { opt: c.opt ?? sit.opt } : {}),
    priority: 10,
    pick: (e, st) => sit.decide(e, st?.sys).call === call,
    why: (e, st) => sit.decide(e, st?.sys).why,
    plan: (e, st) => sit.decide(e, st?.sys).plan ?? null,
    close: (e, st) => sit.decide(e, st?.sys).close ?? null,
  };
}));

export default entries;
export { SITUATIONS };
