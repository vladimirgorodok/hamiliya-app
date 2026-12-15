// Сравнение с эталоном: python3 scripts/hamiliya_calc.py ... (каждый кейс — пара)
const { calculate } = await import("../src/calc.js");
import { execFileSync } from "node:child_process";

const PY = "/root/apps/hamiliya-skill/scripts/hamiliya_calc.py";
const cases = [
  ["word", ["кундалини"]],
  ["word", ["Лёгкость и свобода"]],
  ["iof", ["Иван Иванович Иванов"]],
  ["iof", ["Анна Ивановна Иванова"]],
  ["date", ["30.12.1992"]],
  ["card", ["4279 3806 3952 7722"]],
  ["passport", ["45 21 346718"]],
  ["vowels", ["Анна Ивановна Иванова"]],
  ["consonants", ["Анна Ивановна Иванова"]],
  ["leading-vowel", ["Анна Ивановна Иванова"]],
  ["leading-consonant", ["Анна Ивановна Иванова"]],
  ["code", ["963 188 237"]],
  ["mantra-from-code", ["123 369 108"]],
  ["mantra", ["АисъДмхюБйтыЖпшАаа"]],
  ["programs", ["Я; Мой партнёр; Финансы"]],
  ["join", ["372425108 62364623"]],
  ["temp", ["963 188 237"]],
];

// Берём только «суммирующие» строки (числа) и итоговую цифру из текста Python.
function pyFacts(py) {
  const totals = [];
  const digits = [];
  for (const line of py.split("\n")) {
    const t = line.trim();
    if (/= \d+(; .*)?$/.test(t) && /\+/.test(t))
      totals.push(t.replace(/\s+/g, ""));
    const m = /Цифра(?: ИОФ| кода)? = (\d+)$/.exec(t);
    if (m) digits.push(m[1]);
  }
  return { totals: totals.join("|"), digits: digits.join("|") };
}

function jsFacts(lines) {
  const totals = [];
  const digits = [];
  for (const line of lines) {
    const t = line.trim();
    if (/= \d+(; .*)?$/.test(t) && /\+/.test(t))
      totals.push(t.replace(/\s+/g, ""));
    const m =
      /(?:Цифра(?: ИОФ| кода)?|Цифра мантры|Цифра сегмента) = (\d+)$/.exec(t);
    if (m) digits.push(m[1]);
  }
  return { totals: totals.join("|"), digits: digits.join("|") };
}

let failures = 0;
for (const [cmd, args] of cases) {
  const py = execFileSync("python3", [PY, cmd, ...args], { encoding: "utf8" });
  const { lines, result } = calculate(cmd, args.join(" "));
  const a = pyFacts(py);
  if (cmd === "join") a.digits = String(result.digit);
  const b = jsFacts(lines);
  // В JS «позиции/цифры» из temp попадают в totals — выкидываем строки без «=».
  const ok = a.totals === b.totals && a.digits === b.digits;
  if (!ok) {
    failures++;
    console.log(`\n✗ ${cmd} ${args.join(" ")}`);
    console.log("  py:", a.totals, "||", a.digits);
    console.log("  js:", b.totals, "||", b.digits);
  } else {
    console.log(`✓ ${cmd} ${args.join(" ")}`);
  }
}
const iof = calculate("iof", "Иван Иванович Иванов");
const date = calculate("date", "30.12.1992");
const jv = calculate("leading-vowel", "Анна Ивановна Иванова");
const jc = calculate("leading-consonant", "Анна Ивановна Иванова");
console.log(
  "\nИОФ/ДР/ведущие:",
  iof.result.digit,
  date.result.digit,
  jv.result.digit,
  jc.result.digit,
);
console.log(
  failures
    ? `\n${failures} кейсов не совпало`
    : "\nВсе кейсы совпали с Python.",
);
process.exit(failures ? 1 : 0);
