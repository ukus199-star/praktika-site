(() => {
  "use strict";

  const STORAGE_KEY = "praktika.dnevnik-samonablyudeniya.v1";
  const status = document.getElementById("save-status");
  const entryList = document.getElementById("entry-list");
  const emptyState = document.getElementById("empty-state");
  const downloadAllButton = document.getElementById("download-all");
  const deleteAllButton = document.getElementById("delete-all");
  const saveButton = document.getElementById("save-entry");
  const dateInput = document.getElementById("episode-date");

  const questions = [
    ["Ситуация", "event"],
    ["Что я знаю о ситуации наверняка, без предположений?", "known-facts"],
    ["Что я замечаю в теле?", "body"],
    ["Мои заметки о теле", "body-other"],
    ["Что я чувствую?", "feelings"],
    ["Мои заметки о чувствах", "feelings-other"],
    ["Какие мысли и фантазии появляются?", "thoughts"],
    ["Что мне хочется сделать?", "actions"],
    ["Мои заметки о том, что хочется сделать", "actions-other"],
    ["Что я надеюсь получить от этого действия?", "hopes"],
    ["Мои заметки о том, что я надеюсь получить", "hopes-other"],
    ["В чём я сейчас нуждаюсь?", "needs"],
    ["Мои заметки о потребности", "needs-other"],
    ["Как я могу сейчас о себе позаботиться?", "care"],
  ];

  let entries = readEntries();
  setToday();
  renderEntries();

  saveButton.addEventListener("click", () => {
    clearStatus();
    const entry = collectEntry();
    entries.unshift(entry);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      entries.shift();
      showStatus("Не удалось сохранить запись в этом браузере. Поля остались заполнены - можно скачать запись как файл.", true);
      return;
    }

    renderEntries();
    clearFields();
    showStatus("Запись сохранена в этом браузере на этом устройстве.");
    window.scrollTo({
      top: document.getElementById("saved-title").offsetTop - 20,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  });

  document.getElementById("download-current").addEventListener("click", () => {
    const entry = collectEntry();
    downloadText(formatEntry(entry), `dnevnik-${entry.date}-${formatFileTime(entry.createdAt)}.txt`);
    showStatus("Файл с ответами скачан на устройство.");
  });

  document.getElementById("clear-form").addEventListener("click", () => {
    if (!window.confirm("Очистить все ответы в этой форме? Сохранённые записи останутся.")) return;
    clearFields();
    clearStatus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  downloadAllButton.addEventListener("click", () => {
    const body = entries.map(formatEntry).join("\n\n────────────────────────\n\n");
    downloadText(body, "dnevnik-samonablyudeniya.txt");
  });

  deleteAllButton.addEventListener("click", () => {
    if (!window.confirm("Удалить все сохранённые записи из этого браузера? Это действие нельзя отменить.")) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
      entries = [];
      renderEntries();
      showStatus("Все сохранённые записи удалены из этого браузера.");
    } catch {
      showStatus("Не удалось удалить записи. Проверь настройки хранения данных браузера.", true);
    }
  });

  function readEntries() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved.filter((entry) =>
        entry && typeof entry.id === "string" && typeof entry.date === "string" &&
        entry.answers && typeof entry.answers === "object" && !Array.isArray(entry.answers)
      );
    } catch {
      showStatus("Не удалось прочитать сохранённые записи. Можно продолжить и скачать новую запись как файл.", true);
      return [];
    }
  }

  function collectEntry() {
    const answers = {
      event: getText("event"),
      "known-facts": getText("known-facts"),
      body: getChecked("body"),
      "body-other": getText("body-other"),
      feelings: getChecked("feelings"),
      "feelings-other": getText("feelings-other"),
      thoughts: getText("thoughts"),
      actions: getChecked("actions"),
      "actions-other": getText("actions-other"),
      hopes: getChecked("hopes"),
      "hopes-other": getText("hopes-other"),
      needs: getChecked("needs"),
      "needs-other": getText("needs-other"),
      care: getText("care"),
    };
    return {
      id: makeId(),
      date: String(dateInput.value || todayValue()),
      createdAt: Date.now(),
      answers,
    };
  }

  function getText(id) {
    return String(document.getElementById(id).value || "").trim();
  }

  function getChecked(name) {
    return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map((input) => input.value);
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  function formatEntry(entry) {
    const date = formatDate(entry.date);
    const answers = entry.answers || {};
    const lines = [`Дневник самонаблюдения`, `Дата: ${date}`];
    if (entry.createdAt) lines.push(`Сохранено: ${formatTime(entry.createdAt)}`);
    for (const [label, key] of questions) {
      const value = answers[key];
      const content = Array.isArray(value) ? value.join(", ") : String(value || "").trim();
      lines.push("", `${label}:`, content || "—");
    }
    return lines.join("\n");
  }

  function renderEntries() {
    entryList.replaceChildren();
    emptyState.hidden = entries.length > 0;
    downloadAllButton.hidden = entries.length === 0;
    deleteAllButton.hidden = entries.length === 0;

    entries.forEach((entry) => {
      const details = document.createElement("details");
      details.className = "entry";
      const summary = document.createElement("summary");
      summary.textContent = `Эпизод от ${formatDate(entry.date)}${entry.createdAt ? ` · ${formatTime(entry.createdAt)}` : ""}`;
      details.append(summary);

      const content = document.createElement("div");
      content.className = "entry-body";
      const answers = entry.answers || {};
      for (const [label, key] of questions) {
        const value = answers[key];
        const text = Array.isArray(value) ? value.join(", ") : String(value || "").trim();
        if (!text) continue;
        const group = document.createElement("dl");
        group.className = "entry-answer";
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = text;
        group.append(term, description);
        content.append(group);
      }

      const actions = document.createElement("div");
      actions.className = "entry-actions";
      const downloadButton = document.createElement("button");
      downloadButton.className = "button button-secondary";
      downloadButton.type = "button";
      downloadButton.textContent = "Скачать запись";
      downloadButton.addEventListener("click", () => {
        downloadText(formatEntry(entry), `dnevnik-${entry.date}-${formatFileTime(entry.createdAt)}.txt`);
      });

      const deleteButton = document.createElement("button");
      deleteButton.className = "button button-quiet button-danger";
      deleteButton.type = "button";
      deleteButton.textContent = "Удалить запись";
      deleteButton.addEventListener("click", () => deleteEntry(entry.id));
      actions.append(downloadButton, deleteButton);
      content.append(actions);
      details.append(content);
      entryList.append(details);
    });
  }

  function deleteEntry(id) {
    if (!window.confirm("Удалить эту запись из браузера? Это действие нельзя отменить.")) return;
    const nextEntries = entries.filter((entry) => entry.id !== id);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextEntries));
      entries = nextEntries;
      renderEntries();
      showStatus("Запись удалена из этого браузера.");
    } catch {
      showStatus("Не удалось удалить запись. Проверь настройки хранения данных браузера.", true);
    }
  }

  function downloadText(text, filename) {
    const blob = new Blob(["\ufeff", text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function setToday() {
    dateInput.value = todayValue();
  }

  function clearFields() {
    for (const input of document.querySelectorAll("#episode-form input[type='text'], #episode-form textarea")) {
      input.value = "";
    }
    for (const checkbox of document.querySelectorAll("#episode-form input[type='checkbox']")) {
      checkbox.checked = false;
    }
    setToday();
  }

  function todayValue() {
    const date = new Date();
    const parts = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")];
    return parts.join("-");
  }

  function formatDate(value) {
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value || "без даты";
    return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(date);
  }

  function formatTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" }).format(date);
  }

  function formatFileTime(value) {
    const date = new Date(value || Date.now());
    if (Number.isNaN(date.getTime())) return "";
    return `${String(date.getHours()).padStart(2, "0")}-${String(date.getMinutes()).padStart(2, "0")}`;
  }

  function showStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  }

  function clearStatus() {
    status.textContent = "";
    status.classList.remove("is-error");
  }
})();
