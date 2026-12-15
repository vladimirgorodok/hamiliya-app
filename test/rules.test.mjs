// Единичные проверки правил Хамилии (крайние случаи и спорные буквы).
import { calculate } from "../src/calc.js";
import assert from "node:assert/strict";

const digit = (cmd, text) => calculate(cmd, text).result.digit;

// Ё = 7, Е = 6
assert.equal(digit("word", "лёгкий"), 3); // 4+7+4+3+1+2 = 21 -> 3
assert.equal(digit("word", "легкий"), 2); // 4+6+4+3+1+2 = 20 -> 2
assert.notEqual(digit("word", "лёгкий"), digit("word", "легкий"));

// ноль в коде не даёт звуков, но в сумме не мешает
assert.equal(digit("code", "101"), 2); // 1+0+1 = 2
assert.equal(calculate("mantra-from-code", "101").lines[1], "  АисъАисъ");
assert.ok(
  calculate("mantra-from-code", "101").lines[2].includes("0 не учитывается"),
);

// Й = 2 согласная; в гласных выписывается как И
assert.equal(digit("consonants", "й"), 2);
assert.equal(digit("vowels", "й"), null);

// Ъ = 1, Ь = 3
assert.equal(digit("word", "ъ"), 1);
assert.equal(digit("word", "ь"), 3);

assert.equal(digit("word", "Кэйт"), 2); // К=3 э=4 й=2 т=2 -> 11 -> 2
const kate = calculate("word", "Kate");
assert.equal(digit("word", "Кэйт"), 2); // К=3 э=4 й=2 т=2 -> 11 -> 2
assert.ok(kate.lines.some((l) => l.includes("латиница")));

// ведущая при равенстве — сумма цифр
assert.equal(digit("leading-vowel", "А Е"), 7); // 1 + 6 = 7

// дата в неверном виде
assert.ok(calculate("date", "31.02.2020").lines.some((l) => l.includes("⚠")));
assert.ok(calculate("temp", "12345678").lines[0].includes("9 цифр"));

// программы: звуковая форма = сегмент
const prog = calculate("programs", "Я; Мой партнёр; Финансы");
assert.equal(prog.result.mantra, "ЕнцяБйтыВкуь");
assert.equal(prog.result.digit, 8);

// код из одних нулей: мантра пустая
const zero = calculate("mantra-from-code", "0");
assert.equal(zero.result, "");

console.log("Все проверки правил пройдены.");
