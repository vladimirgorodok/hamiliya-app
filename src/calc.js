// Матричные расчёты Хамилии — порт scripts/hamiliya_calc.py (Python).
// Арифметика и правила те же, что в навыке:
//  - Ё = 7, Е = 6; Й = 2 (согласная), Ъ = 1, Ь = 3;
//  - ноль в мантре звуков не даёт, но в сумме кода не меняет результат;
//  - латиница переводится по звучанию (черновик, требует проверки).
export const ALPHABET = {
  а: 1,
  б: 2,
  в: 3,
  г: 4,
  д: 5,
  е: 6,
  ё: 7,
  ж: 8,
  з: 9,
  и: 1,
  й: 2,
  к: 3,
  л: 4,
  м: 5,
  н: 6,
  о: 7,
  п: 8,
  р: 9,
  с: 1,
  т: 2,
  у: 3,
  ф: 4,
  х: 5,
  ц: 6,
  ч: 7,
  ш: 8,
  щ: 9,
  ъ: 1,
  ы: 2,
  ь: 3,
  э: 4,
  ю: 5,
  я: 6,
};

// Буквы по цифрам (для сборки мантры из кода).
export const DIGIT_LETTERS = {
  1: "АИСЪ",
  2: "БЙТЫ",
  3: "ВКУЬ",
  4: "ГЛФЭ",
  5: "ДМХЮ",
  6: "ЕНЦЯ",
  7: "ЁОЧ",
  8: "ЖПШ",
  9: "ЗРЩ",
};

export const VOWELS = new Set("аеёиоуыэюя".split(""));
export const CONSONANTS = new Set("бвгджзйклмнпрстфхцчшщъь".split(""));

// Латиница -> кириллица по звучанию (черновик).
const LATIN_MAP = [
  ["shch", "щ"],
  ["sch", "щ"],
  ["tch", "ч"],
  ["zh", "ж"],
  ["kh", "х"],
  ["ts", "ц"],
  ["ch", "ч"],
  ["sh", "ш"],
  ["yo", "ё"],
  ["yu", "ю"],
  ["ya", "я"],
  ["ye", "е"],
  ["ja", "я"],
  ["ju", "ю"],
  ["je", "е"],
  ["a", "а"],
  ["b", "б"],
  ["c", "к"],
  ["d", "д"],
  ["e", "е"],
  ["f", "ф"],
  ["g", "г"],
  ["h", "х"],
  ["i", "и"],
  ["j", "дж"],
  ["k", "к"],
  ["l", "л"],
  ["m", "м"],
  ["n", "н"],
  ["o", "о"],
  ["p", "п"],
  ["q", "к"],
  ["r", "р"],
  ["s", "с"],
  ["t", "т"],
  ["u", "у"],
  ["v", "в"],
  ["w", "в"],
  ["x", "кс"],
  ["y", "и"],
  ["z", "з"],
];

export function translit(text) {
  let out = "";
  let i = 0;
  const low = text.toLowerCase();
  while (i < low.length) {
    const found = LATIN_MAP.find(([lat]) => low.startsWith(lat, i));
    if (found) {
      out += found[1];
      i += found[0].length;
    } else {
      out += low[i];
      i += 1;
    }
  }
  return out;
}

// Оставить только буквы таблицы; латиницу перевести по звучанию.
export function normalize(text, autoTranslit = true) {
  const hadLatin = /[a-z]/i.test(text);
  let cleaned = text;
  if (hadLatin && autoTranslit) cleaned = translit(cleaned);
  return {
    clean: Array.from(cleaned.toLowerCase())
      .filter((ch) => ch in ALPHABET)
      .join(""),
    hadLatin,
  };
}

export function digitalRoot(n) {
  const steps = [n];
  let cur = n;
  while (cur > 9) {
    cur = String(cur)
      .split("")
      .reduce((s, d) => s + Number(d), 0);
    steps.push(cur);
  }
  return { digit: cur, steps };
}

// "58; 5+8 = 13; 1+3 = 4"
export function fmtChain(total, steps) {
  const parts = [String(steps[0])];
  for (let i = 0; i < steps.length - 1; i += 1) {
    const prev = steps[i];
    const digits = String(prev).split("").join("+");
    parts.push(`${digits} = ${steps[i + 1]}`);
  }
  return parts.join("; ");
}

export function textRows(text) {
  const upper = text.toUpperCase();
  return {
    letters: upper,
    values: Array.from(text)
      .map((ch) => ALPHABET[ch.toLowerCase()])
      .join(" + "),
  };
}

export function sumText(text) {
  let total = 0;
  for (const ch of text.toLowerCase())
    if (ch in ALPHABET) total += ALPHABET[ch];
  return total;
}

// --- Счёт по тексту (слово/фраза, мантра) -----------------------------------
function reportText(title, text, out) {
  const { clean, hadLatin } = normalize(text);
  if (!clean) {
    out("Нечего считать: в тексте нет букв русского алфавита.");
    return { digit: null };
  }
  const { letters, values } = textRows(clean);
  const total = sumText(clean);
  const { digit, steps } = digitalRoot(total);
  out(title);
  if (hadLatin) {
    out("  (латиница переведена автоматически, черновик — проверьте");
    out("   написание по звучанию, напр. Kate -> Кэйт)");
  }
  out(`  ${letters}`);
  out(`  ${values.replace(/ /g, "  ")}`);
  out(`  ${fmtChain(total, steps)}`);
  out(`  Цифра = ${digit}`);
  return { digit, text: clean, sum: total, steps };
}

// --- ИОФ ---------------------------------------------------------------------
function reportIof(text, out) {
  const { clean, hadLatin } = normalize(text);
  if (!clean) {
    out("Нечего считать: нет букв русского алфавита.");
    return { digit: null };
  }
  const { letters, values } = textRows(clean);
  const total = sumText(clean);
  const { digit, steps } = digitalRoot(total);
  out("Цифра ИОФ");
  if (hadLatin) out(`  латиница по звучанию: ${clean.toUpperCase()}`);
  out(`  ${letters}`);
  out(`  ${values.replace(/ /g, "  ")}`);
  out(`  ${fmtChain(total, steps)}`);
  out(`  Цифра ИОФ = ${digit}`);
  return { digit, text: clean, sum: total, steps };
}

// --- Гласные/согласные и ведущая буква ---------------------------------------
function reportVowels(text, out, wantVowels) {
  const { clean } = normalize(text);
  const letters = Array.from(clean).filter((ch) =>
    wantVowels ? VOWELS.has(ch) : CONSONANTS.has(ch),
  );
  out(wantVowels ? "Гласные ИОФ" : "Согласные ИОФ");
  if (!letters.length) {
    out("  (нет)");
    return { digit: null };
  }
  const shown = Array.from(text)
    .map((ch) => ch.toLowerCase())
    .filter((ch) => (wantVowels ? VOWELS.has(ch) : CONSONANTS.has(ch)));
  out(`  ${shown.join(" ")}`);
  const total = letters.reduce((s, ch) => s + ALPHABET[ch], 0);
  const { digit, steps } = digitalRoot(total);
  out(
    `  ${Array.from(letters)
      .map((c) => ALPHABET[c])
      .join(" + ")} = ${fmtChain(total, steps)}`,
  );
  if (wantVowels && clean.includes("й")) {
    out("  ⚠ в мантру Й выписывается как И (Й=согласная, И=гласная).");
  }
  return { digit, letters, text: shown.join(" ") };
}

function leading(letters, out, kind) {
  if (!letters.length) {
    out("Нет букв для подсчёта.");
    return { digit: null };
  }
  const counts = new Map();
  for (const ch of letters) counts.set(ch, (counts.get(ch) || 0) + 1);
  const top = Math.max(...counts.values());
  const winners = [...counts.entries()]
    .filter(([, c]) => c === top)
    .map(([ch]) => ch)
    .sort();
  out(`Ведущая ${kind}`);
  const pretty = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([ch, c]) => `${ch.toUpperCase()} — ${c}`)
    .join(", ");
  out(`  частоты: ${pretty}`);
  if (counts.size > 1 && new Set(counts.values()).size === 1) {
    out("  ⚠ все буквы встречаются одинаково часто — ведущую определите");
    out("    на слух (произнесите ИОФ: какая звучит громче/длиннее).");
  }
  if (winners.length === 1) {
    const ch = winners[0];
    out(`  ведущая буква: ${ch.toUpperCase()} -> ${ALPHABET[ch]}`);
    out(`  Цифра = ${ALPHABET[ch]}`);
    return { digit: ALPHABET[ch], letters: winners, counts };
  }
  const total = winners.reduce((s, ch) => s + ALPHABET[ch], 0);
  const { digit, steps } = digitalRoot(total);
  out(
    `  ведущих букв несколько: ${winners.map((c) => c.toUpperCase()).join(", ")}`,
  );
  out(`  ${fmtChain(total, steps)}`);
  out(`  Цифра = ${digit}`);
  return { digit, letters: winners, counts, sum: total };
}

// --- Коды, мантры ------------------------------------------------------------
export function codeDigits(text) {
  return Array.from(text)
    .filter((ch) => /[0-9]/.test(ch))
    .map(Number);
}

function reportCode(text, out) {
  const digits = codeDigits(text);
  if (!digits.length) {
    out("Нечего считать: в коде нет цифр.");
    return { digit: null };
  }
  const total = digits.reduce((s, d) => s + d, 0);
  const { digit, steps } = digitalRoot(total);
  out(`Цифра кода ${digits.join(" ")}`);
  out(`  ${digits.join(" + ")} = ${total}`);
  if (steps.length > 1) out(`  ${fmtChain(total, steps)}`);
  out(`  Цифра кода = ${digit}`);
  return { digit, digits, sum: total, steps };
}

export function codeToMantra(text, { spaced = false, upper = false } = {}) {
  const digits = codeDigits(text);
  const groups = [];
  for (const d of digits) {
    if (d === 0) continue; // ноль не учитывается и звуков не даёт
    const word = DIGIT_LETTERS[d];
    groups.push(upper ? word : word[0] + word.slice(1).toLowerCase());
  }
  return { mantra: groups.join(spaced ? " " : ""), digits };
}

function reportTemp(text, out) {
  const digits = codeDigits(text);
  if (digits.length !== 9) {
    out(`⚠ временной код — это 9 цифр, получено ${digits.length}.`);
  }
  const pretty = Array.from({ length: Math.ceil(digits.length / 3) }, (_, i) =>
    digits.slice(i * 3, i * 3 + 3).join(""),
  ).join(" ");
  out(`Временной код: ${pretty}`);
  if (digits.length >= 9) {
    out(
      `  позиции:      ${Array.from({ length: 9 }, (_, i) => i + 1).join(" ")}`,
    );
    out(`  цифры:        ${digits.slice(0, 9).join(" ")}`);
    const first = [digits[0], digits[3], digits[6]];
    const third = [digits[2], digits[5], digits[8]];
    out(`  1-я, 4-я, 7-я цифры: ${first.join(", ")}`);
    out(`  3-я, 6-я, 9-я цифры: ${third.join(", ")}`);
    return { first, third };
  }
  return { first: null, third: null };
}

function parseDate(text) {
  const clean = String(text).trim().replace(/\//g, ".").replace(/-/g, ".");
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(clean);
  if (!m) throw new Error("дата должна быть в виде ДД.ММ.ГГГГ или ГГГГ-ММ-ДД");
  const [, d, mo, y] = m.map(Number);
  if (y < 1000) throw new Error("год должен быть четырёхзначным");
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== mo - 1 ||
    dt.getUTCDate() !== d
  ) {
    throw new Error("такого дня не существует");
  }
  return dt;
}

function todayMoscow() {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "Europe/Moscow" }),
  );
}

// --- Сборка полной карточки ---------------------------------------------------
function reportPrograms(text, out) {
  const items = text
    .split(/[;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!items.length) {
    out("Нечего считать: нужен список программ через «;» или с новой строки.");
    return { digit: null };
  }
  const sounds = [];
  let total = 0;
  out("Цифры программ");
  items.forEach((item, i) => {
    const { clean, hadLatin } = normalize(item);
    if (!clean) {
      out(`  ${i + 1}. ${item} — пропущено (нет русских букв)`);
      return;
    }
    const value = sumText(clean);
    const { digit } = digitalRoot(value);
    const group = DIGIT_LETTERS[digit];
    sounds.push(group[0] + group.slice(1).toLowerCase());
    total += Array.from(group.toLowerCase()).reduce(
      (s, c) => s + ALPHABET[c],
      0,
    );
    const warn = hadLatin ? `  (латиница: ${clean.toUpperCase()})` : "";
    out(
      `  ${String(i + 1).padStart(2)}. ${item.padEnd(22)} ${String(value).padStart(3)} -> ${digit}  = ${group}${warn}`,
    );
  });
  if (!sounds.length) return { digit: null };
  const mantra = sounds.join("");
  const { digit, steps } = digitalRoot(total);
  out(`  Звуковая форма: ${mantra}`);
  out(`  Цифра сегмента: ${fmtChain(total, steps)}`);
  return { digit, mantra, total };
}

function reportJoin(text, out) {
  const tokens = text.split(/[\s;]+/).filter(Boolean);
  if (!tokens.length) {
    out("Нечего склеивать.");
    return { digit: null };
  }
  const parts = [];
  for (const tok of tokens) {
    if (/^[0-9]+$/.test(tok)) {
      const { mantra } = codeToMantra(tok);
      parts.push(mantra);
      out(
        `  код ${Array.from(tok)
          .filter((c) => c !== " ")
          .join("")} -> ${mantra}`,
      );
    } else {
      const { clean } = normalize(tok);
      if (!clean) continue;
      const piece = clean[0].toUpperCase() + clean.slice(1);
      parts.push(piece);
      out(`  звуки -> ${piece}`);
    }
  }
  if (!parts.length) {
    out("Нечего склеивать.");
    return { digit: null };
  }
  const mantra = parts.join("");
  const total = Array.from(mantra.toLowerCase())
    .filter((ch) => ch in ALPHABET)
    .reduce((s, ch) => s + ALPHABET[ch], 0);
  const { digit, steps } = digitalRoot(total);
  out("Цельная мантра:");
  out(`  ${mantra}`);
  out(`  цифра: ${fmtChain(total, steps)}`);
  out(`  Цифра мантры = ${digit}`);
  return { digit, mantra, total };
}

function reportAll(text, dateText, out) {
  out("=".repeat(46));
  out("МАТРИЧНЫЕ ДАННЫЕ (для листа перед практикой)");
  out("=".repeat(46));
  reportIof(text, out);
  out("");
  if (dateText) {
    reportDigits("Цифра даты рождения", dateText, out);
    out("");
  }
  reportVowels(text, out, true);
  out("");
  reportVowels(text, out, false);
  out("");
  const { clean } = normalize(text);
  leading(
    [...clean].filter((ch) => VOWELS.has(ch)),
    out,
    "гласная",
  );
  out("");
  leading(
    [...clean].filter((ch) => CONSONANTS.has(ch)),
    out,
    "согласная",
  );
  out("");
  reportDigits(
    "Текущая дата по Москве",
    todayMoscow()
      .toLocaleDateString("ru-RU", {
        timeZone: "Europe/Moscow",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      .replace(/\./g, "")
      .replace(/(\d{2})(\d{2})(\d{4})/, "$1.$2.$3"),
    out,
  );
}

function reportDigits(title, text, out, letterNames = false) {
  const parts = [];
  const spelled = [];
  if (letterNames) {
    for (const ch of text) {
      const low = ch.toLowerCase();
      const name = LETTER_NAMES[low];
      if (name) {
        spelled.push(name);
        parts.push(sumText(name));
      } else if (/[0-9]/.test(ch)) {
        parts.push(Number(ch));
      }
    }
  } else {
    for (const ch of text) if (/[0-9]/.test(ch)) parts.push(Number(ch));
  }
  if (!parts.length) {
    out("Нечего считать: нет цифр.");
    return { digit: null };
  }
  const total = parts.reduce((s, d) => s + d, 0);
  const { digit, steps } = digitalRoot(total);
  out(title);
  if (spelled.length) out(`  буквы по названию: ${spelled.join(", ")}`);
  out(`  ${parts.join(" + ")} = ${total}`);
  if (steps.length > 1) out(`  ${fmtChain(total, steps)}`);
  out(`  Цифра = ${digit}`);
  return { digit, parts, sum: total, steps };
}

// Названия букв — для серии паспорта, где стоят буквы (Н -> «аш», В -> «би»).
const LETTER_NAMES = {
  а: "а",
  б: "бэ",
  в: "вэ",
  г: "гэ",
  д: "дэ",
  е: "е",
  ё: "ё",
  ж: "жэ",
  з: "зэ",
  и: "и",
  й: "и краткое",
  к: "ка",
  л: "эль",
  м: "эм",
  н: "эн",
  о: "о",
  п: "пэ",
  р: "эр",
  с: "эс",
  т: "тэ",
  у: "у",
  ф: "эф",
  х: "ха",
  ц: "цэ",
  ч: "че",
  ш: "ша",
  щ: "ща",
  ъ: "твёрдый знак",
  ы: "ы",
  ь: "мягкий знак",
  э: "э",
  ю: "ю",
  я: "я",
  a: "эй",
  b: "би",
  c: "си",
  d: "ди",
  e: "и",
  f: "эф",
  g: "джи",
  h: "аш",
  i: "ай",
  j: "джей",
  k: "кей",
  l: "эль",
  m: "эм",
  n: "эн",
  o: "оу",
  p: "пи",
  q: "кью",
  r: "ар",
  s: "эс",
  t: "ти",
  u: "ю",
  v: "ви",
  w: "дабл-ю",
  x: "экс",
  y: "уай",
  z: "зед",
};

// --- Публичный API ------------------------------------------------------------
export function calculate(cmd, text, options = {}) {
  const { date, spaced = false, upper = false } = options;
  const out = [];
  const log = (line = "") => out.push(line);
  let result = null;

  switch (cmd) {
    case "table":
      return {
        lines: Object.entries(DIGIT_LETTERS).map(
          ([d, l]) => `${d}: ${l.split("").join(" ")}`,
        ),
        result: null,
      };
    case "word":
      result = reportText(`Программа «${text}»`, text, log);
      break;
    case "iof":
      result = reportIof(text, log);
      break;
    case "date":
      try {
        parseDate(text);
      } catch (e) {
        log(`⚠ ${e.message} — считаю по цифрам как есть.`);
      }
      result = reportDigits("Цифра даты рождения", text, log);
      break;
    case "digits":
    case "card":
      result = reportDigits(
        cmd === "card" ? "Цифра номера карты" : "Цифра",
        text,
        log,
      );
      break;
    case "passport":
      result = reportDigits("Цифра паспорта", text, log, true);
      break;
    case "vowels":
      result = reportVowels(text, log, true);
      break;
    case "consonants":
      result = reportVowels(text, log, false);
      break;
    case "leading-vowel":
      result = leading(
        [...normalize(text).clean].filter((ch) => VOWELS.has(ch)),
        log,
        "гласная",
      );
      break;
    case "leading-consonant":
      result = leading(
        [...normalize(text).clean].filter((ch) => CONSONANTS.has(ch)),
        log,
        "согласная",
      );
      break;
    case "code":
      result = reportCode(text, log);
      break;
    case "mantra-from-code": {
      const { mantra, digits } = codeToMantra(text, { spaced, upper });
      log(`Мантра из кода ${digits.join(" ")}:`);
      log(`  ${mantra}`);
      log("  (0 не учитывается и звуков не даёт; пробелы в отправке");
      log("   убираются, чтобы не прерывать поток)");
      result = mantra;
      break;
    }
    case "mantra":
      result = reportText("Цифра мантры", text, log);
      break;
    case "programs":
      result = reportPrograms(text, log);
      break;
    case "join":
      result = reportJoin(text, log);
      break;
    case "today": {
      const day = todayMoscow();
      const d = `${String(day.getDate()).padStart(2, "0")}.${String(day.getMonth() + 1).padStart(2, "0")}.${day.getFullYear()}`;
      log(`Текущая дата по Москве: ${d}`);
      result = reportDigits("Цифра текущей даты", d, log);
      break;
    }
    case "temp":
      result = reportTemp(text, log);
      break;
    case "all":
      reportAll(text, date ?? "", log);
      result = { digit: null, lines: out.length };
      break;
    default:
      throw new Error(`Неизвестная команда: ${cmd}`);
  }
  return { lines: out, result };
}
