// Сквозной тест UI: набираем строку, жмём, сверяем с Python-эталоном.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";

const PY = process.env.REF_SCRIPT || "/root/scripts-ref/hamiliya_calc.py";
const URL = "http://localhost:5199/";

const cases = [
  ["word", "кундалини"],
  ["iof", "Иван Иванович Иванов"],
  ["date", "30.12.1992"],
  ["card", "4279 3806 3952 7722"],
  ["code", "963 188 237"],
  ["mantra-from-code", "123 369 108"],
  ["programs", "Я; Мой партнёр; Финансы"],
  ["temp", "963 188 237"],
  ["all", "Иван Иванович Иванов"],
];

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(URL);

let failures = 0;
for (const [cmd, text] of cases) {
  // выбираем кнопку-тип (или ждём подсказки, если нужно)
  await page.click(
    `.chip:has-text("${cmd === "mantra-from-code" ? "mantra-from-code" : cmd}")`,
  );
  await page.waitForSelector(".chip.on");
  await page.fill("#q", text);
  await page.click(".input-row button[type=submit]");
  await page.waitForSelector(".result .output");

  const out = await page.textContent(".result .output");
  const py = execFileSync("python3", [PY, cmd, text], { encoding: "utf8" });

  // Итоговые цифры из Python и из UI
  const digitPattern = /Цифра(?: ИОФ| кода)? = (\d+)/g;
  const pyDigits = [...py.matchAll(digitPattern)].map((m) => m[1]);

  // сравниваем суммы и цепочки
  // сравниваем цепочки и итоговые цифры (формат строк JS отличается)
  const norm = (txt) => String(txt ?? "").replace(/[\s]/g, "");
  const pyChain = [
    ...py.matchAll(
      /(?:^|\n)\s*(?:\d+; )?\d+(?: \+ \d+)+ = \d+(?:; \d+\+.* = \d+)*/g,
    ),
  ].map((m) => norm(m[1]));
  const jsChain = [
    ...out.matchAll(
      /(?:^|\n)\s*(?:\d+; )?\d+(?: \+ \d+)+ = \d+(?:; \d+\+.* = \d+)*/g,
    ),
  ].map((m) => norm(m[1]));
  const jsDigits = [...out.matchAll(digitPattern)].map((m) => m[1]);
  // У «all» итог показывается в виде «Цифра ИОФ = …» и т. п., ответного
  // блока нет — проверяем просто совпадение цифр и цепочек.
  const ok =
    JSON.stringify(pyDigits) === JSON.stringify(jsDigits) &&
    JSON.stringify(pyChain) === JSON.stringify(jsChain);
  if (!ok) failures++;
  console.log(
    `${ok ? "✓" : "✗"} ${cmd} «${text}»  js=${jsDigits.join(",")} py=${pyDigits.join(",")}`,
  );
  if (!ok) {
    console.log("--- py ---\n" + py);
    console.log("--- js ---\n" + out);
  }
}

await browser.close();
console.log(
  failures
    ? `\n${failures} провалов`
    : "\nUI совпадает с Python на всех кейсах.",
);
process.exit(failures ? 1 : 0);
