import { useState } from "react";
import { COMMANDS, suggestCommand, runCommand } from "./commands.js";
import "./App.css";

const EXAMPLES = [
  ["word", "кундалини"],
  ["iof", "Иван Иванович Иванов"],
  ["date", "30.12.1992"],
  ["code", "963 188 237"],
  ["mantra-from-code", "123 369 108"],
  ["programs", "Я; Мой партнёр; Финансы"],
  ["all", "Иван Иванович Иванов"],
];

function App() {
  const [text, setText] = useState("");
  const [cmdId, setCmdId] = useState(null);
  const [options, setOptions] = useState({ spaced: false, upper: false });
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const detected = suggestCommand(text);
  const active = cmdId ?? detected?.cmd?.id ?? null;
  const activeCmd = COMMANDS.find((c) => c.id === active);

  function submit(nextText, nextCmd, opts = options) {
    if (!nextCmd) return;
    const out = runCommand(nextCmd, nextText, opts);
    if (!out.lines.length) return;
    setResult({ ...out, text: nextText });
    setHistory((h) =>
      [
        { id: out.cmdId, text: nextText, title: out.title, at: Date.now() },
        ...h,
      ].slice(0, 30),
    );
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    submit(text, active);
    setText("");
  }

  function choose(id) {
    setCmdId(id);
    setResult(null);
  }

  return (
    <div className="app">
      <header className="head">
        <h1>
          Хамилия <span>· калькулятор</span>
        </h1>
        <p>
          Расчёты из уроков Академии Ирины Чикуновой: слово/фраза в цифру, ИОФ,
          дата рождения, карта, паспорт, коды и мантры. Арифметика повторяет
          навык <code>hamiliya</code> (<code>scripts/hamiliya_calc.py</code>),
          тесты сверяют UI с Python-скриптом.
        </p>
      </header>

      <form className="panel" onSubmit={onSubmit}>
        <label className="field-label" htmlFor="q">
          Текстовая строка
        </label>
        <div className="input-row">
          <input
            id="q"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              activeCmd?.placeholder ?? "Например: Иван Иванович Иванов"
            }
            autoFocus
            autoComplete="off"
            enterKeyHint="send"
            spellCheck={false}
          />
          <button type="submit" disabled={!text.trim() || !active}>
            Рассчитать
          </button>
        </div>

        <div className="chips" role="tablist" aria-label="Тип расчёта">
          {COMMANDS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active === c.id}
              className={`chip ${active === c.id ? "on" : ""}`}
              onClick={() => choose(c.id)}
              title={c.title}
            >
              {c.id === "today" ? "сегодня" : c.id}
            </button>
          ))}
        </div>

        {detected && !cmdId && (
          <p className="hint">
            Подсказка: <code>{detected.cmd.id}</code> — {detected.cmd.title}.{" "}
            <button
              type="button"
              className="link"
              onClick={() => choose(detected.cmd.id)}
            >
              выбрать
            </button>
          </p>
        )}

        {active === "mantra-from-code" && (
          <div className="options">
            <label>
              <input
                type="checkbox"
                checked={options.spaced}
                onChange={(e) =>
                  setOptions({ ...options, spaced: e.target.checked })
                }
              />
              пробелы между группами
            </label>
            <label>
              <input
                type="checkbox"
                checked={options.upper}
                onChange={(e) =>
                  setOptions({ ...options, upper: e.target.checked })
                }
              />
              заглавными
            </label>
          </div>
        )}
      </form>

      <section className="examples">
        <h2>Примеры</h2>
        <div>
          {EXAMPLES.map(([cmd, ex]) => (
            <button
              key={cmd + ex}
              type="button"
              className="example"
              onClick={() => {
                setCmdId(cmd);
                setText(ex);
                submit(ex, cmd);
              }}
            >
              <code>{cmd}</code> {ex}
            </button>
          ))}
        </div>
      </section>

      {result && (
        <section className="panel result">
          <div className="result-head">
            <h2>
              <code>{result.cmdId}</code> — {result.title}
            </h2>
            <button
              type="button"
              className="link"
              onClick={() => setResult(null)}
            >
              свернуть
            </button>
          </div>
          {result.result?.digit != null && (
            <p className="answer">
              Итог: <b>{result.result.digit}</b>
              {typeof result.result.sum === "number"
                ? ` (сумма ${result.result.sum})`
                : ""}
            </p>
          )}
          <pre className="output">{result.lines.join("\n")}</pre>
        </section>
      )}

      {history.length > 0 && (
        <section className="panel history">
          <h2>История (только в браузере)</h2>
          <ul>
            {history.map((h, i) => (
              <li key={`${h.at}-${i}`}>
                <button
                  type="button"
                  className="link"
                  onClick={() => {
                    choose(h.id);
                    setText(h.text);
                    setResult(null);
                  }}
                >
                  {h.title}
                </button>{" "}
                <span>{h.text || "—"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer>
        <p>
          Эзотерический материал Хамилии (ченнелинг): расчёты — язык этой
          системы, а не научный метод. Не заменяет медицинскую помощь.
        </p>
        <p className="muted">
          Латиница переводится по звучанию — черновик, проверьте написание. Ё ≠
          Е (7/6), Й — согласная, ноль в мантре звуков не даёт. Дата считается
          по Москве.
        </p>
      </footer>
    </div>
  );
}

export default App;
