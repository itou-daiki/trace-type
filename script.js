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

async function loadPractice() {
  if (!fileSelect.value || fileSelect.disabled) return;
  fileSelect.disabled = true;
  byId('start-btn').disabled = true;
  byId('load-error').hidden = true;
  byId('load-status').textContent = '見本を読み込んでいます…';
  try {
    const response = await fetch('Practice/' + encodeURIComponent(fileSelect.value));
    if (!response.ok) throw new Error();
    // 行頭の全角空白は教材の一部。末尾の空行だけ取り除く。
    const source = (await response.text()).replace(/\r\n?/g, '\n').replace(/\n+$/, '').normalize('NFC');
    if (!source.trim()) throw new Error();
    start(Array.from(source));
  } catch {
    showError('この教材を読み込めませんでした。「スタート」で再試行するか、別の教材を選んでください。');
  } finally {
    byId('load-status').textContent = '';
    fileSelect.disabled = false;
    byId('start-btn').disabled = !fileSelect.value;
  }
}

function start(text) {
  clearInterval(intervalId);
  composing = false;
  byId('ime-indicator').hidden = true;
  byId('chooser').hidden = true;
  byId('instructions').hidden = true;
  byId('session').hidden = false;
  byId('session-title').textContent = fileSelect.selectedOptions[0].text;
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
  session = { text, nodes, typed: [], locked: 0, errors: 0, clicks: 0, done: false };
  updateDisplay(0, 0);
  field.focus({ preventScroll: true });
  byId('session-title').scrollIntoView({ block: 'nearest' });
  if (field.getBoundingClientRect().bottom > innerHeight) field.scrollIntoView({ block: 'nearest' });
  session.started = performance.now();
  updateTimer(0);
  intervalId = setInterval(() => updateTimer((performance.now() - session.started) / 1000), 100);
}

function changePractice() {
  clearInterval(intervalId);
  session = null;
  composing = false;
  field.disabled = true;
  field.value = '';
  sample.replaceChildren();
  byId('session').hidden = true;
  byId('chooser').hidden = false;
  byId('instructions').hidden = false;
  fileSelect.focus();
}

function updateDisplay(from, oldLength) {
  const { text, typed, locked, nodes } = session;
  const end = Math.min(nodes.length - 1, Math.max(typed.length, oldLength));
  for (let i = from; i <= end; i++) {
    const node = nodes[i];
    node.classList.toggle('typed-correct', i < typed.length && typed[i] === text[i]);
    node.classList.toggle('typed-incorrect', i < typed.length && typed[i] !== text[i]);
    node.classList.toggle('current-char', i === locked && i === typed.length);
  }
  const target = nodes[locked] || nodes.at(-1);
  if (target) {
    // ページ全体を動かさず、見本の中だけをスクロールする。
    const top = target.offsetTop;
    if (top < sample.scrollTop || top + target.offsetHeight > sample.scrollTop + sample.clientHeight - 10) {
      sample.scrollTop = Math.max(0, top - sample.clientHeight / 3);
    }
  }
  const percent = locked === text.length ? 100 : Math.min(99, Math.round(locked / text.length * 100));
  byId('progress-bar').style.width = percent + '%';
  byId('progress-track').setAttribute('aria-valuenow', String(percent));
  byId('progress-text').textContent = percent + '%';
  byId('counts').textContent = locked + ' / ' + text.length + ' 字が一致';
  byId('input-chars').textContent = typed.length;
  updateGuide();
}

function describeCharacter(char) {
  const special = { '\n': '改行 ↵', ' ': '半角空白', '　': '全角空白', '\t': 'Tab' };
  return special[char] || char;
}

function updateGuide() {
  const { text, typed, locked } = session;
  const char = text[locked];
  const mistake = typed.length > locked;
  const hint = byId('guide-key-hint');
  hint.replaceChildren();
  byId('input-guide').classList.toggle('error', mistake);
  const mismatch = byId('guide-mismatch');
  mismatch.hidden = !mistake;
  mismatch.textContent = mistake ? '入力　' + describeCharacter(typed[locked]) : '';
  byId('select-error').hidden = !mistake;
  byId('guide-label').textContent = !char ? '入力完了' : mistake ? '→　見本' : '次の文字';
  const blank = { '\n': '↵', ' ': '空白', '　': '空白', '\t': 'Tab' };
  byId('guide-next-char').textContent = char ? blank[char] || char : '';
  byId('guide-char-width').textContent = !char || char === '\n' || char === '\t' ? '' :
    /^[\x00-\x7f\uff61-\uff9f]$/.test(char) ? '半角' : '全角';
  if (!char) return;
  if (mistake) {
    byId('guide-next-char').textContent = describeCharacter(char);
    if ([' ', '　'].includes(char)) byId('guide-char-width').textContent = '';
    hint.textContent = typed.length === locked + 1
      ? '末尾の誤字は Backspace で消せます。'
      : 'Tab → Enter で誤字を選び、打ち直せます。';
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

function onInput(event) {
  if (!session || session.done || composing || event?.isComposing) return;
  const { typed, text, locked } = session;
  const next = Array.from(field.value.normalize('NFC')).slice(0, text.length);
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
  if (first === typed.length && typed.length === next.length) return;

  // 未確定の変換候補や、編集で動いただけの末尾は新しい誤入力に含めない。
  let suffix = 0;
  while (suffix < Math.min(typed.length, next.length) - first &&
         typed[typed.length - 1 - suffix] === next[next.length - 1 - suffix]) suffix++;
  const inserted = next.slice(first, next.length - suffix);
  const errors = inserted.filter((char, i) => char !== text[first + i]).length;
  session.errors += errors;
  session.typed = next;
  while (session.locked < next.length && next[session.locked] === text[session.locked]) session.locked++;
  // 途中の誤字を直して後続も一致したら、次の入力は一致済みの末尾から始める。
  if (session.locked === next.length && field.selectionStart !== field.value.length) {
    field.setSelectionRange(field.value.length, field.value.length);
  }
  updateDisplay(locked, typed.length);
  if (session.locked === text.length) finish();
  if (inserted.length) {
    try { playTone(errors > 0); } catch { /* 音が使えなくても練習は続ける */ }
  }
}

function updateTimer(seconds) {
  byId('timer').textContent = seconds.toFixed(2);
  byId('real-time-wpm').textContent = seconds ? Math.round(session.locked * 12 / seconds) : 0;
}

const rounds = new Map();
function compareRound(seconds) {
  const key = fileSelect.value;
  const list = rounds.get(key) || [];
  const previous = list.at(-1);
  const cpm = Number(byId('cpm-score').textContent);
  const row = [list.length+1, seconds.toFixed(2), session.locked, session.errors, cpm];
  const signed = n => n>0 ? '+'+n : String(n);
  byId('comparison').textContent = previous
    ? `この教材の${row[0]}回目。前回との差　１分あたりの文字数 ${signed(cpm-previous[4])}字、誤入力 ${signed(session.errors-previous[3])}回。`
    : '同じ教材でもう一度練習すると、速さと誤入力の変化を比べられます。記録はこのタブを閉じるか、再読み込みすると消えます。';
  list.push(row);
  rounds.set(key,list);
  byId('save-practice').onclick = () => {
    const csv = '回,秒,一致した文字数,誤入力の累計,１分あたりの文字数\r\n'+list.map(r=>r.join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
    a.download = key.replace(/\.md$/,'')+'-練習記録.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
}

function finish() {
  session.done = true;
  clearInterval(intervalId);
  const seconds = Math.max(0.01, (performance.now() - session.started) / 1000);
  updateTimer(seconds);
  field.disabled = true;
  const length = session.text.length;
  byId('total-chars').textContent = length;
  byId('correct-chars').textContent = session.locked;
  byId('error-chars').textContent = session.errors;
  byId('accuracy-score').textContent = (100 * length / (length + session.errors)).toLocaleString('ja-JP', {maximumFractionDigits: 2}) + '%';
  byId('wpm-score').textContent = byId('real-time-wpm').textContent;
  byId('cpm-score').textContent = Math.round(session.locked * 60 / seconds);
  byId('restart-btn').hidden = true;
  compareRound(seconds);
  score.hidden = false;
  byId('score-title').focus({ preventScroll: true });
  score.scrollIntoView({ block: 'nearest' });
}

byId('select-error').addEventListener('click', () => {
  if (!session || session.done || composing || session.typed.length === session.locked) return;
  const { typed, locked } = session;
  // 教材はコードポイント単位、textarea の選択位置は UTF-16 単位。
  const start = typed.slice(0, locked).join('').length;
  field.focus();
  field.setSelectionRange(start, start + typed[locked].length);
  byId('guide-key-hint').textContent = '選んだ文字を見本どおりに打ち直してください。';
});

field.addEventListener('compositionstart', () => {
  composing = true;
  byId('ime-indicator').hidden = false;
});
field.addEventListener('compositionend', () => {
  composing = false;
  byId('ime-indicator').hidden = true;
  // ブラウザにより最後の input と compositionend の順序が違う。同じ値は onInput で除外。
  const active = session;
  setTimeout(() => { if (session === active) onInput(); }, 0);
});
field.addEventListener('input', onInput);
for (const name of ['paste', 'drop']) field.addEventListener(name, event => event.preventDefault());
field.addEventListener('beforeinput', event => {
  if (['insertFromPaste', 'insertFromDrop', 'historyUndo', 'historyRedo'].includes(event.inputType)) event.preventDefault();
});
field.addEventListener('keydown', event => {
  if (event.isComposing || composing || !session) return;
  if (event.key === 'Backspace' && session.typed.length === session.locked) event.preventDefault();
  if (event.key !== 'Tab' || event.shiftKey || event.altKey || event.metaKey || event.ctrlKey) return;
  if (session.text[session.locked] === '\t' &&
      (session.typed.length === session.locked || field.selectionStart !== field.selectionEnd)) {
    event.preventDefault();
    field.setRangeText('\t', field.selectionStart, field.selectionEnd, 'end');
    onInput();
  } else if (session.typed.length > session.locked) {
    // Tab でボタンに移らない端末でも、案内どおり誤字を選べるようにする。
    event.preventDefault();
    byId('select-error').focus();
  }
});

document.addEventListener('keydown', event => {
  if (!session || composing || event.isComposing || event.keyCode === 229 || event.defaultPrevented) return;
  if (event.key === 'Escape' || event.key === 'F5') {
    event.preventDefault();
    start(session.text);
  }
});

// 開始・再試行ボタンのクリックを新しい練習に含めず、キーボード操作も除外。
document.addEventListener('click', event => {
  if (session && !session.done && event.detail > 0) byId('mouse-clicks').textContent = ++session.clicks;
}, true);

// 端末によっては矢印キーだけで選択が確定しないため、案内どおり上下で選べるようにする。
fileSelect.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.isComposing) return;
  if (event.key === 'Tab' && !event.shiftKey && !byId('start-btn').disabled) {
    event.preventDefault();
    byId('start-btn').focus();
    return;
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const index = fileSelect.selectedIndex + (event.key === 'ArrowDown' ? 1 : -1);
  fileSelect.selectedIndex = Math.max(0, Math.min(index, fileSelect.options.length - 1));
  fileSelect.dispatchEvent(new Event('change', { bubbles: true }));
});
fileSelect.addEventListener('change', () => {
  byId('start-btn').disabled = !fileSelect.value;
  byId('load-error').hidden = true;
});
byId('start-btn').addEventListener('click', loadPractice);
byId('reload-btn').addEventListener('click', loadChoices);
byId('change-btn').addEventListener('click', changePractice);
for (const id of ['retry-btn', 'restart-btn']) byId(id).addEventListener('click', () => start(session.text));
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
