// Проверка автоопределения типа по строке.
import { suggestCommand } from "../src/commands.js";
import assert from "node:assert/strict";

const pick = (t) => suggestCommand(t)?.cmd?.id;
assert.equal(pick("word кундалини"), "word");
assert.equal(pick("iof Иван Иванович Иванов"), "iof");
assert.equal(pick("30.12.1992"), "date");
assert.equal(pick("4279380639527722"), "card");
assert.equal(pick("963 188 237"), "card"); // 12 цифр с пробелами — карта
assert.equal(pick("Я; Мой партнёр; Финансы"), "programs");
assert.equal(pick("кундалини"), "word"); // обычное слово
assert.equal(pick("Анна Ивановна Иванова"), "word"); // ИОФ — по умолчанию word
assert.equal(suggestCommand("   "), null);

// "all" с текстом: текст не съедается как команда
const all = suggestCommand("all Иван Иванович Иванов");
assert.equal(all.cmd.id, "all");
assert.equal(all.text, "Иван Иванович Иванов");
// но "all" без текста оставляет пустой текст
// команда без текста: просто слово, подхватится как программа
assert.equal(suggestCommand("all").cmd.id, "word");

import { runCommand } from "../src/commands.js";
// "all" с датой рождения через "|"
const card = runCommand("all", "Иван Иванович Иванов | 30.12.1992");
assert.ok(card.lines.some((l) => l.includes("Цифра даты рождения")));
assert.ok(card.lines.some((l) => l.includes("27; 2+7 = 9")));

console.log("Автоопределение типов работает.");
