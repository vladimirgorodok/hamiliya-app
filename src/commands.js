import { calculate } from "./calc.js";

// Команды (в текстовой строке), совпадают с подкомандами Python-скрипта.
export const COMMANDS = [
  {
    id: "word",
    title: "Программа (слово/фраза) в цифру",
    placeholder: "кундалини",
  },
  {
    id: "iof",
    title: "ИОФ (имя + отчество + фамилия)",
    placeholder: "Иван Иванович Иванов",
  },
  {
    id: "date",
    title: "Дата рождения (ДД.ММ.ГГГГ)",
    placeholder: "30.12.1992",
  },
  { id: "card", title: "Номер карты", placeholder: "4279 3806 3952 7722" },
  {
    id: "passport",
    title: "Паспорт (серия + номер)",
    placeholder: "45 21 346718",
  },
  { id: "vowels", title: "Гласные ИОФ", placeholder: "Анна Ивановна Иванова" },
  {
    id: "consonants",
    title: "Согласные ИОФ",
    placeholder: "Анна Ивановна Иванова",
  },
  {
    id: "leading-vowel",
    title: "Ведущая гласная",
    placeholder: "Анна Ивановна Иванова",
  },
  {
    id: "leading-consonant",
    title: "Ведущая согласная",
    placeholder: "Анна Ивановна Иванова",
  },
  { id: "code", title: "Код (9 цифр) в цифру", placeholder: "963 188 237" },
  { id: "mantra-from-code", title: "Код в мантру", placeholder: "123 369 108" },
  {
    id: "mantra",
    title: "Мантра (звуки) в цифру",
    placeholder: "АисъДмхюБйтыЖпшАаа",
  },
  {
    id: "programs",
    title: "Список программ → звуки/мантра",
    placeholder: "Я; Мой партнёр; Финансы",
  },
  {
    id: "join",
    title: "Склеить мантру (коды/звуки) и посчитать",
    placeholder: "372425108 62364623",
  },
  { id: "today", title: "Цифра текущей даты (по Москве)", placeholder: "" },
  {
    id: "temp",
    title: "Временной код: 1/4/7 и 3/6/9 цифры",
    placeholder: "963 188 237",
  },
  {
    id: "all",
    title: "Вся карточка: ИОФ + дата + гласные/согласные + ведущие + сегодня",
    placeholder: "Иван Иванович Иванов",
  },
];

const WITHOUT_TEXT = new Set(["today"]);

export function suggestCommand(text) {
  const t = text.trim();
  if (!t) return null;
  // команда в начале строки: "word кундалини", "iof Иван ...", "all Иван ..."
  const headMatch = /^(?<cmd>[a-zа-яё]+)[ \t]*(?<rest>[\s\S]*)$/i.exec(t);
  if (headMatch && headMatch.groups.rest.trim() !== "") {
    const head = headMatch.groups.cmd.toLowerCase();
    const cmd =
      COMMANDS.find((c) => c.id === head) ??
      COMMANDS.find(
        (c) =>
          c.title.toLowerCase().startsWith(head) ||
          (head === "iof" && c.id === "iof"),
      );
    if (cmd)
      return {
        cmd,
        text: headMatch.groups.rest.trim(),
      };
  }
  // подсказка по содержимому
  if (/^\d{4}-\d{2}-\d{2}$|^\d{1,2}\.\d{1,2}\.\d{4}$/.test(t)) {
    return { cmd: COMMANDS.find((c) => c.id === "date"), text: t };
  }
  if (/^\d{6,}$/.test(t.replace(/\s/g, ""))) {
    return { cmd: COMMANDS.find((c) => c.id === "card"), text: t };
  }
  if (/^[0-9\s]+$/.test(t)) {
    return { cmd: COMMANDS.find((c) => c.id === "code"), text: t };
  }
  if (t.includes(";") || /\n/.test(t)) {
    // список программ: по каждому слову своя цифра, дальше звуки/мантра
    const looksLikePrograms =
      /[^\d;]/.test(t) && !/^\s*[\d\s.;:-]+\s*$/.test(t);
    if (looksLikePrograms) {
      return { cmd: COMMANDS.find((c) => c.id === "programs"), text: t };
    }
  }
  return { cmd: COMMANDS.find((c) => c.id === "word"), text: t };
}

export function runCommand(cmdId, text, opts = {}) {
  const useText = WITHOUT_TEXT.has(cmdId) ? "" : text.trim();
  // «all» умеет дату рождения после «|»: "Иван Иванович Иванов | 30.12.1992"
  let dateOpt = opts;
  let payload = useText;
  if (cmdId === "all" && useText.includes("|")) {
    const [name, d] = useText.split("|");
    payload = name.trim();
    dateOpt = { ...opts, date: d.trim() };
  }
  const { lines, result } = calculate(cmdId, payload, dateOpt);
  return {
    cmdId,
    lines,
    result,
    title: COMMANDS.find((c) => c.id === cmdId)?.title ?? cmdId,
  };
}
