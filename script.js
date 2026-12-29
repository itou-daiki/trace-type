'use strict';

// ---- JIS配列キーマッピング ---- //
const jisKeyMap = {
  // 英字（小文字）
  'a': ['A'], 'b': ['B'], 'c': ['C'], 'd': ['D'], 'e': ['E'], 'f': ['F'], 'g': ['G'], 'h': ['H'],
  'i': ['I'], 'j': ['J'], 'k': ['K'], 'l': ['L'], 'm': ['M'], 'n': ['N'], 'o': ['O'], 'p': ['P'],
  'q': ['Q'], 'r': ['R'], 's': ['S'], 't': ['T'], 'u': ['U'], 'v': ['V'], 'w': ['W'], 'x': ['X'],
  'y': ['Y'], 'z': ['Z'],

  // 英字（大文字）
  'A': ['Shift', 'A'], 'B': ['Shift', 'B'], 'C': ['Shift', 'C'], 'D': ['Shift', 'D'], 'E': ['Shift', 'E'],
  'F': ['Shift', 'F'], 'G': ['Shift', 'G'], 'H': ['Shift', 'H'], 'I': ['Shift', 'I'], 'J': ['Shift', 'J'],
  'K': ['Shift', 'K'], 'L': ['Shift', 'L'], 'M': ['Shift', 'M'], 'N': ['Shift', 'N'], 'O': ['Shift', 'O'],
  'P': ['Shift', 'P'], 'Q': ['Shift', 'Q'], 'R': ['Shift', 'R'], 'S': ['Shift', 'S'], 'T': ['Shift', 'T'],
  'U': ['Shift', 'U'], 'V': ['Shift', 'V'], 'W': ['Shift', 'W'], 'X': ['Shift', 'X'], 'Y': ['Shift', 'Y'],
  'Z': ['Shift', 'Z'],

  // 数字
  '0': ['0'], '1': ['1'], '2': ['2'], '3': ['3'], '4': ['4'], '5': ['5'], '6': ['6'], '7': ['7'], '8': ['8'], '9': ['9'],

  // 記号（Shiftなし）
  '-': ['-'], '^': ['^'], '\\': ['\\'], '@': ['@'], '[': ['['], ';': [';'], ':': [':'], ']': [']'], ',': [','], '.': ['.'], '/': ['/'],

  // 記号（Shiftあり）
  '!': ['Shift', '1'], '"': ['Shift', '2'], '#': ['Shift', '3'], '$': ['Shift', '4'], '%': ['Shift', '5'],
  '&': ['Shift', '6'], "'": ['Shift', '7'], '(': ['Shift', '8'], ')': ['Shift', '9'], '=': ['Shift', '-'],
  '~': ['Shift', '^'], '|': ['Shift', '\\'], '`': ['Shift', '@'], '{': ['Shift', '['], '+': ['Shift', ';'],
  '*': ['Shift', ':'], '}': ['Shift', ']'], '<': ['Shift', ','], '>': ['Shift', '.'], '?': ['Shift', '/'],
  '_': ['Shift', '\\'],

  // 全角記号
  '＜': ['Shift', ','], '＞': ['Shift', '.'],

  // 全角数字
  '０': ['０'], '１': ['１'], '２': ['２'], '３': ['３'], '４': ['４'],
  '５': ['５'], '６': ['６'], '７': ['７'], '８': ['８'], '９': ['９'],

  // 特殊文字
  ' ': ['スペース'], '　': ['全角スペース'], '\n': ['Enter'], '\t': ['Tab'],

  // ひらがな（ローマ字入力）
  'あ': ['a'], 'い': ['i'], 'う': ['u'], 'え': ['e'], 'お': ['o'],
  'か': ['k', 'a'], 'き': ['k', 'i'], 'く': ['k', 'u'], 'け': ['k', 'e'], 'こ': ['k', 'o'],
  'が': ['g', 'a'], 'ぎ': ['g', 'i'], 'ぐ': ['g', 'u'], 'げ': ['g', 'e'], 'ご': ['g', 'o'],
  'さ': ['s', 'a'], 'し': ['s', 'i'], 'す': ['s', 'u'], 'せ': ['s', 'e'], 'そ': ['s', 'o'],
  'ざ': ['z', 'a'], 'じ': ['z', 'i'], 'ず': ['z', 'u'], 'ぜ': ['z', 'e'], 'ぞ': ['z', 'o'],
  'た': ['t', 'a'], 'ち': ['t', 'i'], 'つ': ['t', 'u'], 'て': ['t', 'e'], 'と': ['t', 'o'],
  'だ': ['d', 'a'], 'ぢ': ['d', 'i'], 'づ': ['d', 'u'], 'で': ['d', 'e'], 'ど': ['d', 'o'],
  'な': ['n', 'a'], 'に': ['n', 'i'], 'ぬ': ['n', 'u'], 'ね': ['n', 'e'], 'の': ['n', 'o'],
  'は': ['h', 'a'], 'ひ': ['h', 'i'], 'ふ': ['h', 'u'], 'へ': ['h', 'e'], 'ほ': ['h', 'o'],
  'ば': ['b', 'a'], 'び': ['b', 'i'], 'ぶ': ['b', 'u'], 'べ': ['b', 'e'], 'ぼ': ['b', 'o'],
  'ぱ': ['p', 'a'], 'ぴ': ['p', 'i'], 'ぷ': ['p', 'u'], 'ぺ': ['p', 'e'], 'ぽ': ['p', 'o'],
  'ま': ['m', 'a'], 'み': ['m', 'i'], 'む': ['m', 'u'], 'め': ['m', 'e'], 'も': ['m', 'o'],
  'や': ['y', 'a'], 'ゆ': ['y', 'u'], 'よ': ['y', 'o'],
  'ら': ['r', 'a'], 'り': ['r', 'i'], 'る': ['r', 'u'], 'れ': ['r', 'e'], 'ろ': ['r', 'o'],
  'わ': ['w', 'a'], 'ゐ': ['w', 'i'], 'ゑ': ['w', 'e'], 'を': ['w', 'o'], 'ん': ['n', 'n'],

  // 小さい文字
  'ぁ': ['l', 'a'], 'ぃ': ['l', 'i'], 'ぅ': ['l', 'u'], 'ぇ': ['l', 'e'], 'ぉ': ['l', 'o'],
  'っ': ['l', 't', 'u'], 'ゃ': ['l', 'y', 'a'], 'ゅ': ['l', 'y', 'u'], 'ょ': ['l', 'y', 'o'],

  // カタカナ（ローマ字入力）
  'ア': ['a'], 'イ': ['i'], 'ウ': ['u'], 'エ': ['e'], 'オ': ['o'],
  'カ': ['k', 'a'], 'キ': ['k', 'i'], 'ク': ['k', 'u'], 'ケ': ['k', 'e'], 'コ': ['k', 'o'],
  'ガ': ['g', 'a'], 'ギ': ['g', 'i'], 'グ': ['g', 'u'], 'ゲ': ['g', 'e'], 'ゴ': ['g', 'o'],
  'サ': ['s', 'a'], 'シ': ['s', 'i'], 'ス': ['s', 'u'], 'セ': ['s', 'e'], 'ソ': ['s', 'o'],
  'ザ': ['z', 'a'], 'ジ': ['z', 'i'], 'ズ': ['z', 'u'], 'ゼ': ['z', 'e'], 'ゾ': ['z', 'o'],
  'タ': ['t', 'a'], 'チ': ['t', 'i'], 'ツ': ['t', 'u'], 'テ': ['t', 'e'], 'ト': ['t', 'o'],
  'ダ': ['d', 'a'], 'ヂ': ['d', 'i'], 'ヅ': ['d', 'u'], 'デ': ['d', 'e'], 'ド': ['d', 'o'],
  'ナ': ['n', 'a'], 'ニ': ['n', 'i'], 'ヌ': ['n', 'u'], 'ネ': ['n', 'e'], 'ノ': ['n', 'o'],
  'ハ': ['h', 'a'], 'ヒ': ['h', 'i'], 'フ': ['h', 'u'], 'ヘ': ['h', 'e'], 'ホ': ['h', 'o'],
  'バ': ['b', 'a'], 'ビ': ['b', 'i'], 'ブ': ['b', 'u'], 'ベ': ['b', 'e'], 'ボ': ['b', 'o'],
  'パ': ['p', 'a'], 'ピ': ['p', 'i'], 'プ': ['p', 'u'], 'ペ': ['p', 'e'], 'ポ': ['p', 'o'],
  'マ': ['m', 'a'], 'ミ': ['m', 'i'], 'ム': ['m', 'u'], 'メ': ['m', 'e'], 'モ': ['m', 'o'],
  'ヤ': ['y', 'a'], 'ユ': ['y', 'u'], 'ヨ': ['y', 'o'],
  'ラ': ['r', 'a'], 'リ': ['r', 'i'], 'ル': ['r', 'u'], 'レ': ['r', 'e'], 'ロ': ['r', 'o'],
  'ワ': ['w', 'a'], 'ヰ': ['w', 'i'], 'ヱ': ['w', 'e'], 'ヲ': ['w', 'o'], 'ン': ['n', 'n'],

  // 小さいカタカナ
  'ァ': ['l', 'a'], 'ィ': ['l', 'i'], 'ゥ': ['l', 'u'], 'ェ': ['l', 'e'], 'ォ': ['l', 'o'],
  'ッ': ['l', 't', 'u'], 'ャ': ['l', 'y', 'a'], 'ュ': ['l', 'y', 'u'], 'ョ': ['l', 'y', 'o'],


  // 日本語の句読点
  '、': [','], '。': ['.'], '，': ['，'], '．': ['．'], '「': ['「'], '」': ['」'], '『': ['『'], '』': ['』'],
  '（': ['（'], '）': ['）'], '【': ['【'], '】': ['】'], '〈': ['〈'], '〉': ['〉'],
  '《': ['《'], '》': ['》'], '〔': ['〔'], '〕': ['〕'], '［': ['［'], '］': ['］'],
  '｛': ['｛'], '｝': ['｝'], '〜': ['〜'], '・': ['・'], '…': ['…'], '‥': ['‥'],
  '！': ['Shift', '1'], '？': ['Shift', '/'], '：': ['：'], '；': ['；'], 'ー': ['-'],
  '○': ['○'], '△': ['△']
};


const byId = id => document.getElementById(id);
const fileSelect = byId('file-select');
const field = byId('text-input');
const sample = byId('typing-container');
const score = byId('score-area');
const shortFile = 'はじめての短文.md';
let session = null;
let intervalId;
let composing = false;
let audioContext;

async function loadChoices() {
  fileSelect.disabled = true;
  byId('reload-btn').hidden = true;
  byId('load-error').hidden = true;
  byId('load-status').textContent = '教材を読み込んでいます…';
  try {
    const response = await fetch('Practice/files.json');
    if (!response.ok) throw new Error();
    const files = await response.json();
    const choices = files.filter(name => typeof name === 'string' && /^[^/\\]+\.md$/.test(name));
    if (!choices.length) throw new Error();
    fileSelect.length = 1;
    for (const name of choices) {
      const title = name.replace(/\.md$/, '').replace(/^(\d+)_/, '$1　');
      fileSelect.add(new Option(title, name));
    }
    fileSelect.disabled = false;
    byId('short-practice').hidden = !choices.includes(shortFile);
  } catch {
    showError('教材の一覧を読み込めません。接続を確認して再読み込みしてください。');
    byId('reload-btn').hidden = false;
  } finally {
    byId('load-status').textContent = '';
  }
}

function showError(message) {
  byId('load-error').textContent = message;
  byId('load-error').hidden = false;
}

// 選択中の教材だけ先読みし、すぐに開始しても同じ応答を使う。
let previewRequest;
async function readLesson(name) {
  const response = await fetch('Practice/' + encodeURIComponent(name));
  if (!response.ok) throw new Error();
  const source = (await response.text()).replace(/\r\n?/g, '\n').replace(/\n+$/, '').normalize('NFC');
  if (!source.trim()) throw new Error();
  return source;
}

function showPreview(source) {
  const lines = source.split('\n');
  const opening = Array.from(lines[0].trim());
  byId('preview').textContent = Array.from(source).length + '字・' + lines.length + '行　' +
    opening.slice(0, 22).join('') + (opening.length > 22 ? '…' : '');
}

async function previewLesson() {
  const name = fileSelect.value;
  byId('preview').textContent = '';
  previewRequest = null;
  if (!name) return;
  const request = { name, source: readLesson(name).catch(() => null) };
  previewRequest = request;
  const source = await request.source;
  if (request === previewRequest && source) showPreview(source);
}

async function loadPractice() {
  if (!fileSelect.value || fileSelect.disabled) return;
  fileSelect.disabled = true;
  byId('start-btn').disabled = true;
  byId('short-btn').disabled = true;
  byId('resume-btn').disabled = true;
  byId('load-error').hidden = true;
  byId('load-status').textContent = '見本を読み込んでいます…';
  try {
    const name = fileSelect.value;
    const pending = previewRequest;
    previewRequest = null;
    byId('preview').textContent = '';
    const source = await (pending?.name === name ? pending.source : readLesson(name));
    if (!source) throw new Error();
    start(Array.from(source));
  } catch {
    showError('この教材を読み込めませんでした。「スタート」で再試行するか、別の教材を選んでください。');
  } finally {
    byId('load-status').textContent = '';
    fileSelect.disabled = false;
    byId('resume-btn').disabled = false;
    byId('short-btn').disabled = false;
    byId('start-btn').disabled = !fileSelect.value;
  }
}

function start(text, { fullText = null, checkTarget = null, retry = false } = {}) {
  clearInterval(intervalId);
  composing = false;
  byId('ime-indicator').hidden = true;
  byId('chooser').hidden = true;
  byId('instructions').hidden = true;
  byId('session').hidden = false;
  byId('session-title').textContent = checkTarget
    ? (retry ? '別の文に再挑戦' : '別の文で確認') + '（' + text.length + '字）'
    : (fullText ? '部分練習　' : '') + fileSelect.selectedOptions[0].text;
  byId('restart-btn').hidden = false;
  score.hidden = true;
  field.value = '';
  field.disabled = false;
  byId('mouse-clicks').textContent = '0';

  // 見本は練習ごとに一度だけ生成し、入力が変わった箇所だけを塗り直す。
  const nodes = text.map(char => {
    const span = document.createElement('span');
    span.textContent = char === '\n' ? '↵\n' : char;
    if (char === '\n') span.classList.add('return-mark');
    return span;
  });
  sample.replaceChildren(...nodes);
  sample.scrollTop = 0;
  session = { text, nodes, typed: [], locked: 0, errors: 0, clicks: 0, done: false,
    name: fileSelect.value, fullText, checkTarget, retry, commitEnds: [], trouble: new Map(), correction: null,
    elapsed: 0, runningSince: null, pauses: 0 };
  updateDisplay(0, 0);
  field.focus({ preventScroll: true });
  byId('session-title').scrollIntoView({ block: 'nearest' });
  keepWorkVisible();
  updateTimer(0);
  syncClock();
}

// 入力欄、ウィンドウ、タブは別々にフォーカスや表示状態が変わる。
// 複数の通知が続いても、計測中の区間だけを一度ずつ加える。
function elapsedSeconds() {
  const { elapsed, runningSince } = session;
  return (elapsed + (runningSince === null ? 0 : performance.now() - runningSince)) / 1000;
}

function syncClock(event) {
  if (!session || session.done) return;
  const running = !session.suspended && event?.type !== 'blur' && !document.hidden &&
    document.hasFocus() && document.activeElement === field;
  byId('pause-notice').hidden = running;
  if (running === (session.runningSince !== null)) return;
  if (running) {
    session.runningSince = performance.now();
    intervalId = setInterval(() => updateTimer(elapsedSeconds()), 100);
  } else {
    clearInterval(intervalId);
    session.elapsed += performance.now() - session.runningSince;
    session.runningSince = null;
    session.pauses++;
    updateTimer(elapsedSeconds());
  }
}

for (const target of [field, window]) {
  target.addEventListener('blur', syncClock);
  target.addEventListener('focus', syncClock);
}
document.addEventListener('visibilitychange', syncClock);

function changePractice() {
  flushCommit();
  if (!session || composing) return;
  const resumable = !session.done && (session.typed.length || session.errors);
  byId('resume').hidden = !resumable;
  if (resumable) {
    session.suspended = true;
    syncClock();
    byId('resume-btn').textContent = '続きに戻る　' + byId('session-title').textContent +
      '（' + session.locked + ' / ' + session.text.length + '字）';
  } else {
    clearInterval(intervalId);
    session = null;
    field.disabled = true;
    field.value = '';
    sample.replaceChildren();
  }
  byId('session').hidden = true;
  byId('chooser').hidden = false;
  byId('instructions').hidden = false;
  previewLesson();
  (resumable ? byId('resume-btn') : fileSelect).focus();
}

function resumePractice() {
  if (!session?.suspended || fileSelect.disabled) return;
  previewRequest = null;
  fileSelect.value = session.name;
  byId('start-btn').disabled = false;
  session.suspended = false;
  byId('chooser').hidden = true;
  byId('instructions').hidden = true;
  byId('session').hidden = false;
  field.focus({ preventScroll: true });
  updateDisplay(session.locked, session.typed.length);
  revealSelection();
  keepWorkVisible();
}

// textarea は選択行の座標を公開しない。途中への移動時だけ、同じ幅と
// 折り返しの非表示テキストで行位置を測る（改行数だけでは近似できない）。
function revealSelection() {
  if (field.scrollHeight <= field.clientHeight) return;
  if (field.selectionStart === field.value.length) {
    field.scrollTop = field.scrollHeight;
    return;
  }
  const mirror = document.createElement('div');
  const style = getComputedStyle(field);
  mirror.style.cssText = 'position:fixed;top:0;left:0;visibility:hidden;pointer-events:none';
  mirror.style.width = field.clientWidth + 'px';
  for (const key of ['font', 'lineHeight', 'letterSpacing', 'padding', 'whiteSpace',
    'wordBreak', 'overflowWrap', 'tabSize']) mirror.style[key] = style[key];
  mirror.textContent = field.value;
  document.body.append(mirror);
  const range = document.createRange();
  range.setStart(mirror.firstChild, field.selectionStart);
  range.setEnd(mirror.firstChild, field.selectionStart + 1);
  const top = range.getBoundingClientRect().top - mirror.getBoundingClientRect().top;
  mirror.remove();
  field.scrollTop = Math.max(0, top - field.clientHeight / 3);
}

// 狭い画面では折り返した案内と訂正ボタンのぶんだけ入力欄が動く。
// Tabでブラウザがボタンだけを画面中央へ運ばないよう、見本から一緒に収める。
function keepWorkVisible() {
  const button = byId('select-error');
  if (!session || session.done || session.suspended ||
      (document.activeElement !== field && document.activeElement !== button)) return;
  const viewport = window.visualViewport;
  const top = viewport?.offsetTop || 0;
  const height = viewport?.height || innerHeight;
  const focus = session.nodes[session.locked];
  if (!focus) return;
  const upper = sample.getBoundingClientRect().top - 6;
  const lower = (button.hidden ? field : button).getBoundingClientRect().bottom + 6;
  const first = lower - upper <= height ? upper : focus.getBoundingClientRect().top - 4;
  const last = lower - first <= height || document.activeElement === button
    ? lower : field.getBoundingClientRect().bottom + 5;
  if (last > top + height) window.scrollBy(0, Math.ceil(last - top - height));
  else if (first < top && last - first <= height) window.scrollBy(0, Math.floor(first - top));
}

window.visualViewport?.addEventListener('resize', keepWorkVisible);
field.addEventListener('focus', keepWorkVisible);
new ResizeObserver(keepWorkVisible).observe(byId('input-guide'));

function updateDisplay(from, oldLength) {
  const { text, typed, locked, nodes, correction } = session;
  const end = Math.min(nodes.length - 1, Math.max(correction?.end ?? typed.length, oldLength) + 1);
  for (let i = from; i <= end; i++) {
    const node = nodes[i];
    const wrong = correction?.bad.has(i) || false;
    node.classList.toggle('typed-correct', !wrong && i < (correction?.end ?? typed.length));
    node.classList.toggle('typed-incorrect', wrong);
    node.classList.toggle('current-char', !session.checkTarget && i === locked && i === typed.length);
  }
  const target = nodes[locked] || nodes.at(-1);
  if (target) {
    // ページ全体を動かさず、見本の中だけをスクロールする。
    const top = target.offsetTop;
    if (top < sample.scrollTop || top + target.offsetHeight > sample.scrollTop + sample.clientHeight - 28) {
      sample.scrollTop = Math.max(0, top - sample.clientHeight / 3);
    }
  }
  const percent = locked === text.length ? 100 : Math.min(99, Math.round(locked / text.length * 100));
  byId('progress-bar').style.width = percent + '%';
  byId('progress-track').setAttribute('aria-valuenow', String(percent));
  byId('progress-text').textContent = percent + '%';
  byId('counts').textContent = locked + ' / ' + text.length + ' 字が一致';
  byId('input-chars').textContent = typed.length;
  byId('live-errors').textContent = session.errors;
  updateGuide();
  if (correction) keepWorkVisible();
}

const punctuation = {
  '、':'読点「、」', '。':'句点「。」', ',':'半角コンマ「,」', '.':'半角ピリオド「.」',
  '，':'全角コンマ「，」', '．':'全角ピリオド「．」'
};

function describeCharacter(char) {
  const special = { '\n': '改行 ↵', ' ': '半角空白', '　': '全角空白', '\t': 'Tab' };
  return special[char] || char;
}

// 入力例は手掛かりに限る。正誤はどの綴りでも確定した日本語で判定する。
function kanaHint(char, following) {
  const hiragana = c => /^[ァ-ヶ]$/.test(c) ? String.fromCodePoint(c.codePointAt(0) - 0x60) : c;
  const first = hiragana(char);
  const second = hiragana(following);
  const examples = {
    'し':'shi / si', 'ち':'chi / ti', 'つ':'tsu / tu', 'じ':'ji / zi', 'ふ':'fu / hu',
    'ん':'nn', 'っ':'xtu / ltu'
  };
  const small = { 'ゃ':'a', 'ゅ':'u', 'ょ':'o' };
  const pairs = { 'き':'ky', 'ぎ':'gy', 'し':'sh sy', 'じ':'j zy', 'ち':'ch ty',
    'に':'ny', 'ひ':'hy', 'び':'by', 'ぴ':'py', 'み':'my', 'り':'ry' };
  if (small[second] && pairs[first]) {
    return char + following + ' → ' + pairs[first].split(' ').map(key => key + small[second]).join(' / ');
  }
  if (first === 'っ' && /^[か-ぢつ-どは-ぽ]$/.test(second)) {
    const keys = jisKeyMap[second];
    if (keys && /^[kgsztdhbpf]$/.test(keys[0])) {
      return char + following + ' → ' + keys[0] + keys.join('') + '（' + char + 'だけなら xtu / ltu）';
    }
  }
  if (/^[ぁぃぅぇぉゃゅょ]$/.test(first)) {
    const keys = jisKeyMap[first].join('');
    return 'x' + keys.slice(1) + ' / ' + keys;
  }
  return examples[first];
}

function updateGuide() {
  const { text, typed, locked, correction } = session;
  const char = text[locked];
  const mistake = typed.length > locked;
  const hint = byId('guide-key-hint');
  hint.replaceChildren();
  byId('input-guide').classList.toggle('error', mistake);
  const mismatch = byId('guide-mismatch');
  mismatch.hidden = !mistake;
  mismatch.textContent = mistake ? '入力　' + (punctuation[typed[locked]] || describeCharacter(typed[locked])) : '';
  byId('select-error').hidden = !mistake;
  byId('select-error').textContent = '最初の誤字を選択';
  // 別文では入力前の文字やキーを教えず、確定後の修正は通常どおり支援する。
  if (session.checkTarget && char && !mistake) {
    byId('guide-label').textContent = '見本を見て入力（キーのヒントなし）';
    byId('guide-next-char').textContent = '';
    byId('guide-char-width').textContent = '';
    return;
  }
  byId('guide-label').textContent = !char ? '入力完了' : mistake ? '→　見本' : '次の文字';
  const blank = { '\n': '↵', ' ': '空白', '　': '空白', '\t': 'Tab' };
  byId('guide-next-char').textContent = char ? blank[char] || char : '';
  byId('guide-char-width').textContent = !char || char === '\n' || char === '\t' ? '' :
    /^[\x00-\x7f\uff61-\uff9f]$/.test(char) ? '半角' : '全角';
  if (!char) return;
  if (mistake) {
    byId('guide-next-char').textContent = punctuation[char] || describeCharacter(char);
    if (punctuation[char] || [' ', '　'].includes(char)) byId('guide-char-width').textContent = '';
    if (correction.shift === -1) {
      mismatch.textContent = '1文字抜けているようです';
      byId('select-error').textContent = '抜けた位置へ移動';
      hint.textContent = 'Tab → Enter で挿入位置に移り、見本の文字を入れます。';
      return;
    }
    if (correction.shift === 1) {
      byId('select-error').textContent = '余分な文字を選択';
      hint.textContent = 'Tab → Enter で余分な文字を選び、Backspace で消します。';
      return;
    }
    hint.textContent = typed.length === locked + 1
      ? '末尾の誤字は Backspace で消せます。'
      : 'Tab → Enter で誤字を選び、打ち直せます。';
    return;
  }
  if (punctuation[char]) {
    hint.textContent = punctuation[char] + (char === '、' ? '　日本語入力で , キー' :
      char === '。' ? '　日本語入力で . キー' : '　全角・半角を確認');
    return;
  }
  const example = kanaHint(char, text[locked + 1]);
  if (example) {
    hint.textContent = '入力例　' + example;
    return;
  }
  const keyChar = char === '　' ? char : char.normalize('NFKC');
  const keys = jisKeyMap[keyChar] || jisKeyMap[char];
  if (!keys) {
    hint.textContent = '読みを入力して変換';
    return;
  }
  keys.forEach((key, i) => {
    if (i && keys[0] === 'Shift') hint.append(' + ');
    const kbd = document.createElement('kbd');
    kbd.textContent = key;
    hint.append(kbd);
  });
}

// 一致した先頭以降だけを見本の「途中まで」と照合する。未入力の末尾は誤りにしない。
// 挿入・抜け・置換は各1。最小回数が同じなら一致文字が多い経路、次に置換を優先。
// 長文の全組み合わせを作らず、前後16文字のずれまでを探索する。
function findCorrection(text, typed, locked) {
  if (typed.length === locked) return null;
  const band = 16;
  const width = 2 * band + 1;
  const m = text.length - locked;
  const n = Math.min(typed.length - locked, m + band);
  const penalty = n + 1;
  const moves = new Int8Array(n * width);
  let next = new Float64Array(width);
  let row = new Float64Array(width);
  // i は入力、j は見本の位置。列は j - i に対応する。
  for (let i = n - 1; i >= 0; i--) {
    for (let j = Math.min(i + band, m); j >= Math.max(i - band, 0); j--) {
      const col = band + j - i;
      const match = typed[locked + i] === text[locked + j];
      let cost = j < m ? next[col] + (match ? -1 : penalty) : Infinity;
      let shift = 0;
      if (col > 0 && next[col - 1] + penalty < cost) {
        cost = next[col - 1] + penalty;
        shift = 1;
      }
      if (j < m && col + 1 < width && row[col + 1] + penalty < cost) {
        cost = row[col + 1] + penalty;
        shift = -1;
      }
      row[col] = cost;
      moves[i * width + col] = shift;
    }
    [row, next] = [next, row];
  }

  const faults = [];
  let i = 0, j = 0;
  while (i < typed.length - locked) {
    const shift = i < n ? moves[i * width + band + j - i] : 1;
    if (shift || typed[locked + i] !== text[locked + j]) {
      faults.push({ pos: Math.min(locked + j, text.length - 1), at: locked + i, shift });
    }
    if (shift !== -1) i++;
    if (shift !== 1) j++;
  }
  return { shift: faults[0].shift, faults, bad: new Set(faults.map(f => f.pos)), end: locked + j };
}

// 選択中の誤字を同じ字で置き換えた場合、確定前後の文字列比較だけでは分からない。
function selectedMistake() {
  if (!session?.correction || field.selectionStart === field.selectionEnd) return null;
  const at = Array.from(field.value.slice(0, field.selectionStart)).length;
  return session.correction.faults.find(f => f.at === at && f.shift !== -1 &&
    field.selectionEnd - field.selectionStart === session.typed[at].length);
}

function recordError(pos) {
  session.errors++;
  session.trouble.set(pos, (session.trouble.get(pos) || 0) + 1);
}

function onInput(event) {
  if (!session || session.done || composing || event?.isComposing) return;
  session.pendingCommit = null;
  const { typed, text, locked, replacing, correction: previous } = session;
  session.replacing = null;
  const next = Array.from(field.value.normalize('NFC'));
  const normalized = next.join('');
  if (field.value !== normalized) field.value = normalized;

  // 範囲選択やモバイル操作でも、先頭から一致済みの文字列は変更させない。
  let first = 0;
  while (first < typed.length && typed[first] === next[first]) first++;
  if (first < locked) {
    field.value = typed.join('');
    field.setSelectionRange(field.value.length, field.value.length);
    return;
  }
  if (first === typed.length && typed.length === next.length) {
    if (replacing) {
      recordError(replacing.pos);
      byId('live-errors').textContent = session.errors;
    }
    return;
  }

  // 未確定の変換候補や、編集で動いただけの末尾は新しい誤入力に含めない。
  let suffix = 0;
  while (suffix < Math.min(typed.length, next.length) - first &&
         typed[typed.length - 1 - suffix] === next[next.length - 1 - suffix]) suffix++;
  const insertedEnd = next.length - suffix;
  if (session.checkTarget) {
    // 残っている文字にだけ、確定した範囲の末尾を対応させる。
    // 途中で挿入・削除しても、後続の文字と一緒に印が移動する。
    const ends = session.commitEnds;
    const added = Array(insertedEnd - first).fill(false);
    if (added.length) added[added.length - 1] = true;
    session.commitEnds = ends.slice(0, first).concat(added, ends.slice(typed.length - suffix));
  }
  while (session.locked < text.length && next[session.locked] === text[session.locked]) session.locked++;
  const complete = session.locked === text.length;
  const correction = findCorrection(text, next, session.locked);
  session.correction = complete ? null : correction;
  const priorErrors = session.errors;
  // 編集範囲の外に残った誤りは再計上しない。文末の追加確定で揃え方が
  // 変わっただけのときも、未訂正の誤りの増分だけを今回の入力に帰する。
  if (correction && insertedEnd > first) {
    const removedEnd = typed.length - suffix;
    const retained = (previous?.faults || []).filter(f =>
      (f.at < first || f.at >= removedEnd) && !(f.shift === -1 && f.at === first));
    let remaining = correction.faults.length - retained.length;
    for (const fault of correction.faults) {
      if (remaining <= 0) break;
      if (fault.at >= first && fault.at < insertedEnd) {
        recordError(fault.pos);
        remaining--;
      }
    }
  }
  // 最後まで一致した後の余分な確定文字も数えてから、見本の長さに揃える。
  if (complete && next.length > text.length) {
    next.length = text.length;
    field.value = next.join('');
  }
  session.typed = next;
  // 途中の誤字を直して後続も一致したら、次の入力は一致済みの末尾から始める。
  if (session.locked === next.length && field.selectionStart !== field.value.length) {
    field.setSelectionRange(field.value.length, field.value.length);
    revealSelection();
  }
  updateDisplay(locked, previous?.end ?? typed.length);
  if (session.locked === text.length) finish();
  if (insertedEnd > first) {
    try { playTone(session.errors > priorErrors); } catch { /* 音が使えなくても練習は続ける */ }
  }
}

function updateTimer(seconds) {
  byId('timer').textContent = seconds.toFixed(2);
  byId('live-cpm').textContent = seconds ? Math.round(session.locked * 60 / seconds) : 0;
  byId('real-time-wpm').textContent = seconds ? Math.round(session.locked * 12 / seconds) : 0;
}

const rounds = new Map();
// 別文は見本の文字から選ぶ。元の教材やこのページですでに出した文は除く。
const checkTexts = [
  'あっという間に日が暮れた。',
  '雨がやんだら、庭に出よう。',
  '図書室で、地図を広げた。',
  '朝の駅で、友達と待ち合わせた。',
  '小鳥が電線に止まる。\n遠くで鐘が鳴る。',
  'しおりを本にはさんだ。',
  'ちょうど今、バスが来た。',
  '花の数を一つずつ調べる。',
  'ゆっくり坂を上った。',
  '青い空に白い雲が浮かぶ。\n風が少し強い。',
  '　校庭で、種をまきました。',
  '　毎朝、気温を記録する。',
  '大きな声で「おはよう」と言う。',
  '今日は何曜日ですか？',
  '日田のまちを歩いてみよう！',
  '色の三原色をRGBで表す。',
  'A班とB班のデータを比べる。',
  '写真の名前は「春 01」です。',
  '調査の結果を表にまとめる。',
  '資料を読み、研究の問いを決める。',
  '情報を集めて、仮説を検証する。',
  '有効な回答は全体の80%です。'
];
const shownChecks = new Set();

function focusAt(text, index) {
  const char = text[index];
  if (!char) return null;
  // 例文にない字を単独で変換するのは難しい。見本の短い漢字・カタカナ・英数字の
  // 連続は一緒に引用する。長い文字列や記号は指定位置の1字だけを使う。
  const script = [/\p{Script=Han}/u, /[ァ-ヺー]/u, /[A-Za-z0-9]/].find(re => re.test(char));
  let from = index;
  let to = index + 1;
  if (script) {
    while (from > 0 && script.test(text[from - 1])) from--;
    while (to < text.length && script.test(text[to])) to++;
  }
  return { char, word: to - from <= 8 ? text.slice(from, to).join('') : char };
}

function focusLabel(char) {
  return punctuation[char] || '「' + describeCharacter(char) + '」';
}

function offerCheck(target) {
  const button = byId('try-another');
  button.hidden = true;
  button.onclick = null;
  if (!target) return;
  const original = session.fullText || session.text;
  const source = original.join('');
  const choices = checkTexts.filter(line => line.includes(target.char) && !source.includes(line));
  if (!choices.length) {
    const quote = 'カードに「' + target.word + '」と書いた。';
    if (!source.includes(quote)) choices.push(quote);
  }
  const next = choices.find(line => !shownChecks.has(line));
  if (!next) return;
  button.hidden = false;
  const chars = Array.from(next);
  button.textContent = focusLabel(target.char) + 'を別の文で試す（' + chars.length + '字）';
  button.onclick = () => {
    shownChecks.add(next);
    start(chars, { fullText: original, checkTarget: target });
  };
}

function showRecent(list) {
  const table = byId('recent');
  table.hidden = list.length < 3;
  const body = table.tBodies[0];
  body.replaceChildren();
  if (table.hidden) return;
  for (const [round, , , errors, speed, accuracy, pauses] of list.slice(-3)) {
    const row = body.insertRow();
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = round;
    row.append(label);
    for (const value of [speed, accuracy + '%', errors, pauses]) row.insertCell().textContent = value;
  }
}

function compareRound(seconds, accuracy) {
  if (session.fullText) showRecent([]);
  byId('save-practice').textContent = session.fullText ? '元の全文の記録をCSVで保存' : '同じ教材の練習記録をCSVで保存';
  if (session.checkTarget) {
    byId('comparison').textContent = '別の文の結果は、元の全文の比較とCSVに含めません。';
    return;
  }
  if (session.fullText) {
    byId('comparison').textContent = '部分練習は前回との比較やCSVには含めません。「全文をもう一度」で戻れます。';
    return;
  }
  const key = fileSelect.value;
  const source = session.text.join('');
  const saved = rounds.get(key);
  const list = saved?.source === source ? saved.list : [];
  const previous = list.at(-1);
  const cpm = Number(byId('cpm-score').textContent);
  const row = [list.length+1, seconds.toFixed(2), session.locked, session.errors, cpm, accuracy, session.pauses];
  const signed = n => n>0 ? '+'+n : String(n);
  byId('comparison').textContent = previous
    ? `この教材の${row[0]}回目。前回との差　速さ ${signed(cpm-previous[4])}字/分、誤入力 ${signed(session.errors-previous[3])}回、正確率 ${signed(Number((accuracy-previous[5]).toFixed(2)))}ポイント。`
    : '「もう一度」で同じ教材の速さと正確率を比べられます。';
  list.push(row);
  showRecent(list);
  rounds.set(key, { source, list, target: saved?.source === source ? saved.target : null });
  byId('save-practice').onclick = () => {
    const csv = '回,秒,一致した文字数,誤入力の累計,１分あたりの文字数,正確率(%),中断回数\r\n'+list.map(r=>r.join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
    a.download = key.replace(/\.md$/,'')+'-練習記録.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
}

function reviewCheck(review, index) {
  const { checkTarget, trouble, text, commitEnds } = session;
  const count = text.reduce((total, char, i) => total + (char === checkTarget.char ? trouble.get(i) || 0 : 0), 0);
  const label = focusLabel(checkTarget.char);
  review.textContent = label + 'の位置は' + (count ? '誤入力' + count + '回です。' : '誤入力なしです。');
  if (index !== undefined && text[index] !== checkTarget.char) {
    review.append(`次は${index + 1}字目の${focusLabel(text[index])}に注意。`);
  }

  const phrase = document.createElement('p');
  phrase.className = 'excerpt';
  text.forEach((char, i) => {
    const shown = char === '\n' ? '↵' : char;
    if (trouble.has(i)) {
      const mark = document.createElement('mark');
      mark.textContent = describeCharacter(char);
      phrase.append(mark);
    } else {
      phrase.append(shown);
    }
    if (commitEnds[i] && i < text.length - 1) {
      const divider = document.createElement('span');
      divider.textContent = '｜';
      divider.setAttribute('aria-label', 'ここで確定');
      phrase.append(divider);
    }
  });
  const legend = document.createElement('p');
  legend.className = 'hint';
  const notes = [];
  if (phrase.querySelector('span')) notes.push('｜は確定した位置');
  if (trouble.size) notes.push('下線は誤入力の位置');
  legend.textContent = notes.length ? notes.join('、') + 'です。' : '途中の確定位置はありません。';
  review.append(phrase, legend);
}

function updateReview() {
  const { trouble, text, fullText, checkTarget } = session;
  const review = byId('review');
  const part = byId('practice-part');
  part.hidden = true;
  part.onclick = null;
  const [index, count] = [...trouble].sort(([a, x], [b, y]) => y - x || a - b)[0] || [];
  if (checkTarget) {
    reviewCheck(review, index);
    offerCheck(trouble.size ? focusAt(text, index) : checkTarget);
    return;
  }
  const record = rounds.get(fileSelect.value);
  if (!trouble.size) {
    offerCheck(record.target || focusAt(text, text.findIndex(char => char === '、' || char === '。')));
    review.textContent = (fullText ? 'この部分は' : '全文で') + '誤入力なしです。' +
      (byId('try-another').hidden ? 'もう一度、全文で速さと正確率を比べましょう。' : '別の文でも確かめてみましょう。');
    return;
  }
  const char = text[index];
  const target = focusAt(text, index);
  if (!fullText) record.target = target;
  offerCheck(target);
  review.textContent = `次は${index + 1}字目の${focusLabel(char)}に注意。ここでの誤入力は${count}回です。`;
  // 入力した文や誤字は表示・保存せず、見本から前後の短い範囲を取り出す。
  let begin = index;
  let end = index + 1;
  // 短い文なら文末で区切る。改行自体を直したときは前後も含める。
  while (begin > 0 && index - begin < 8 && !['。','！','？','\n'].includes(text[begin - 1])) begin--;
  while (end < text.length && end - index <= 8 && text[end] !== '\n' &&
         !['。','！','？'].includes(text[end - 1])) end++;
  if (char === '\n') {
    begin = Math.max(0, index - 8);
    end = Math.min(text.length, index + 9);
  }
  const phrase = document.createElement('p');
  phrase.className = 'excerpt';
  const mark = document.createElement('mark');
  mark.textContent = describeCharacter(char);
  const context = chars => chars.join('').replaceAll('\n', '↵').replaceAll('\t', '⇥');
  phrase.append(context(text.slice(begin, index)), mark, context(text.slice(index + 1, end)));
  review.append(phrase);
  if (!fullText && end - begin < text.length) {
    part.hidden = false;
    part.onclick = () => start(text.slice(begin, end), { fullText: text });
  }
  if (fullText) {
    part.hidden = false;
    part.textContent = '部分練習をもう一度';
    part.onclick = () => start(text, { fullText });
  } else {
    part.textContent = 'この部分だけ練習';
  }
}

function finish() {
  session.done = true;
  clearInterval(intervalId);
  // 画面とCSVに残る秒数から同じ字/分を再計算できるようにする。
  const seconds = Math.max(0.01, Number(elapsedSeconds().toFixed(2)));
  byId('duration').textContent = seconds.toFixed(2);
  byId('pause-notice').hidden = true;
  updateTimer(seconds);
  field.disabled = true;
  const length = session.text.length;
  byId('total-chars').textContent = length;
  byId('correct-chars').textContent = session.locked;
  byId('error-chars').textContent = session.errors;
  const accuracy = Number((100 * length / (length + session.errors)).toFixed(2));
  byId('accuracy-score').textContent = accuracy + '%';
  byId('wpm-score').textContent = byId('real-time-wpm').textContent;
  byId('cpm-score').textContent = byId('live-cpm').textContent;
  byId('pause-count').textContent = session.pauses;
  byId('restart-btn').hidden = true;
  byId('score-title').textContent = session.checkTarget
    ? (session.retry ? '別の文の再挑戦結果' : '別の文の結果') : 'タイピング結果';
  byId('retry-btn').textContent = session.checkTarget ? '元の全文に戻る' : session.fullText ? '全文をもう一度' : 'もう一度';
  compareRound(seconds, accuracy);
  updateReview();
  score.hidden = false;
  byId('score-title').focus({ preventScroll: true });
  score.scrollIntoView({ block: 'nearest' });
}

byId('select-error').addEventListener('click', () => {
  if (!session || session.done || composing || session.typed.length === session.locked) return;
  const { typed, locked, correction } = session;
  // 教材はコードポイント単位、textarea の選択位置は UTF-16 単位。
  const start = typed.slice(0, locked).join('').length;
  field.focus({ preventScroll: true });
  field.setSelectionRange(start, correction.shift === -1 ? start : start + typed[locked].length);
  revealSelection();
  byId('guide-key-hint').textContent = correction.shift === -1 ? 'ここに見本の文字を入れてください。' :
    correction.shift === 1 ? '選んだ文字を Backspace で消してください。' :
    '選んだ文字を見本どおりに打ち直してください。';
  keepWorkVisible();
});

// 最終 input より先に次の編集が始まる場合も、直前に確定した値を取りこぼさない。
function flushCommit() {
  if (session?.pendingCommit) onInput();
}

field.addEventListener('compositionstart', () => {
  flushCommit();
  if (!session || session.done) return;
  session.replacing = selectedMistake();
  composing = true;
  byId('ime-indicator').hidden = false;
});
field.addEventListener('compositionend', event => {
  if (!composing || !session || session.done) return;
  composing = false;
  byId('ime-indicator').hidden = true;
  if (!event.data) session.replacing = null;
  // input が先に届いた場合の補完。別の変換や再挑戦には持ち越さない。
  const token = Symbol();
  session.pendingCommit = token;
  setTimeout(() => { if (session?.pendingCommit === token) onInput(); }, 0);
});
field.addEventListener('input', onInput);
for (const name of ['paste', 'drop']) field.addEventListener(name, event => event.preventDefault());
field.addEventListener('beforeinput', event => {
  if (!composing && !event.isComposing && event.inputType !== 'insertCompositionText') {
    // compositionend の後に届く最終の挿入通知では、まだ変換候補が欄に残ることがある。
    if (event.inputType.startsWith('deleteContent')) flushCommit();
    if (session && !session.done && !session.pendingCommit) {
      session.replacing = event.inputType === 'insertText' ? selectedMistake() : null;
    }
  }
  if (['insertFromPaste', 'insertFromDrop', 'historyUndo', 'historyRedo'].includes(event.inputType)) event.preventDefault();
});
field.addEventListener('keydown', event => {
  if (event.isComposing || composing || event.keyCode === 229 || !session) return;
  flushCommit();
  if (session.done) return;
  if (event.key === 'Backspace' && session.typed.length === session.locked) event.preventDefault();
  if (event.key !== 'Tab' || event.shiftKey || event.altKey || event.metaKey || event.ctrlKey) return;
  if (session.text[session.locked] === '\t' &&
      (session.typed.length === session.locked || field.selectionStart !== field.selectionEnd ||
       (session.correction?.shift === -1 && field.selectionStart === session.typed.slice(0, session.locked).join('').length))) {
    event.preventDefault();
    field.setRangeText('\t', field.selectionStart, field.selectionEnd, 'end');
    onInput();
  } else if (session.typed.length > session.locked) {
    // Tab でボタンに移らない端末でも、案内どおり誤字を選べるようにする。
    event.preventDefault();
    byId('select-error').focus({ preventScroll: true });
    keepWorkVisible();
  }
});

function restart() {
  const { text, fullText, checkTarget } = session;
  start(text, { fullText, checkTarget, retry: true });
}

// ボタンをTab移動の対象にしない環境でも、教材選択・入力・結果の順に操作できる。
// 先頭のShift+Tabと末尾のTabはブラウザに任せ、外へ移動できるようにする。
document.querySelector('main').addEventListener('keydown', event => {
  if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey || event.isComposing ||
      event.defaultPrevented || composing || event.keyCode === 229) return;
  const controls = [...event.currentTarget.querySelectorAll('button:enabled, select:enabled, textarea:enabled, [tabindex]')]
    .filter(el => (el.tabIndex >= 0 || el === event.target) && el.getClientRects().length);
  const index = controls.indexOf(event.target);
  if (index < 0) return;
  const next = controls[index + (event.shiftKey ? -1 : 1)];
  if (next) {
    event.preventDefault();
    next.focus();
  }
});

document.addEventListener('keydown', event => {
  if (!session || composing || event.isComposing || event.keyCode === 229 || event.defaultPrevented) return;
  if (session.suspended) {
    if (event.key === 'Escape') resumePractice();
    return;
  }
  if (event.key === 'Escape' || event.key === 'F5') {
    event.preventDefault();
    restart();
  }
});

// 開始・再試行ボタンのクリックを新しい練習に含めず、キーボード操作も除外。
document.addEventListener('click', event => {
  if (session && !session.suspended && !session.done && event.detail > 0) byId('mouse-clicks').textContent = ++session.clicks;
}, true);

// 端末によっては矢印キーだけで選択が確定しないため、案内どおり上下で選べるようにする。
fileSelect.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.isComposing) return;
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const index = fileSelect.selectedIndex + (event.key === 'ArrowDown' ? 1 : -1);
  fileSelect.selectedIndex = Math.max(0, Math.min(index, fileSelect.options.length - 1));
  fileSelect.dispatchEvent(new Event('change', { bubbles: true }));
});
fileSelect.addEventListener('change', () => {
  byId('start-btn').disabled = !fileSelect.value;
  byId('load-error').hidden = true;
  previewLesson();
});
byId('start-btn').addEventListener('click', loadPractice);
byId('short-btn').addEventListener('click', () => {
  fileSelect.value = shortFile;
  loadPractice();
});
byId('reload-btn').addEventListener('click', loadChoices);
byId('change-btn').addEventListener('click', changePractice);
byId('resume-btn').addEventListener('click', resumePractice);
byId('retry-btn').addEventListener('click', () => start(session.fullText || session.text));
byId('restart-btn').addEventListener('click', restart);
byId('stats-toggle').addEventListener('click', event => {
  const grid = byId('stats-grid');
  grid.hidden = !grid.hidden;
  event.currentTarget.setAttribute('aria-expanded', String(!grid.hidden));
  event.currentTarget.textContent = grid.hidden ? '計測値を表示' : '計測値を隠す';
});

function setTheme(dark) {
  document.body.dataset.theme = dark ? 'dark' : 'light';
  byId('dark-mode-toggle').textContent = dark ? 'ライト' : 'ダーク';
}
let dark = matchMedia('(prefers-color-scheme: dark)').matches;
try {
  const saved = localStorage.getItem('theme');
  if (saved) dark = saved === 'dark';
} catch { /* 保存できないときは端末設定を使う */ }
setTheme(dark);
byId('dark-mode-toggle').addEventListener('click', () => {
  setTheme(document.body.dataset.theme !== 'dark');
  try { localStorage.setItem('theme', document.body.dataset.theme); } catch { /* この画面だけに適用 */ }
});

byId('sound-toggle').addEventListener('click', event => {
  const button = event.currentTarget;
  const enabled = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(enabled));
  button.textContent = enabled ? '入力音 オン' : '入力音 オフ';
});

function playTone(wrong) {
  if (byId('sound-toggle').getAttribute('aria-pressed') !== 'true' || !window.AudioContext) return;
  audioContext ??= new AudioContext();
  if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
  const tone = audioContext.createOscillator();
  const volume = audioContext.createGain();
  tone.connect(volume).connect(audioContext.destination);
  tone.frequency.value = wrong ? 300 : 800;
  volume.gain.setValueAtTime(0.07, audioContext.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.08);
  tone.start();
  tone.stop(audioContext.currentTime + 0.09);
}

loadChoices();
