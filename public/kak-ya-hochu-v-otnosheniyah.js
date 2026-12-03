(() => {
  "use strict";

  const STORAGE_KEY = "praktika.otnosheniya-samonablyudeniya.v1";
  const form = document.getElementById("workbook-form");
  const fields = Array.from(form.querySelectorAll("textarea"));
  const status = document.getElementById("save-status");

  try {
    const saved = readDraft();
    if (saved) {
      showStatus("Сохранённые ответы восстановлены на этом устройстве.");
    }
  } catch {
    showStatus("Не удалось прочитать ответы из браузера. Можно продолжить и скачать их как файл.", true);
  }

  form.addEventListener("input", saveDraft);
  form.addEventListener("submit", (event) => event.preventDefault());

  document.getElementById("download-answers").addEventListener("click", () => {
    downloadText(formatAnswers(), "otnosheniya-samonablyudeniya.txt");
    showStatus("Файл с ответами скачан на устройство.");
  });

  document.getElementById("clear-answers").addEventListener("click", () => {
    if (!window.confirm("Очистить поля и удалить сохранённые ответы из этого браузера? Это действие нельзя отменить.")) return;

    for (const field of fields) field.value = "";
    try {
      localStorage.removeItem(STORAGE_KEY);
      showStatus("Все ответы удалены из этого браузера.");
    } catch {
      showStatus("Поля очищены, но браузер не смог удалить сохранённую копию.", true);
    }
  });

  function readDraft() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;

    const draft = JSON.parse(raw);
    if (!draft || typeof draft !== "object" || draft.version !== 1 ||
      !draft.answers || typeof draft.answers !== "object" || Array.isArray(draft.answers)) {
      return false;
    }

    let restored = false;
    for (const field of fields) {
      const value = draft.answers[field.id];
      if (typeof value !== "string") continue;
      field.value = value;
      if (value.length > 0) restored = true;
    }
    return restored;
  }

  function saveDraft() {
    const answers = {};
    for (const field of fields) answers[field.id] = field.value;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, answers }));
      showStatus("Изменения автоматически сохранены в этом браузере.");
    } catch {
      showStatus("Не удалось сохранить ответы автоматически. Поля заполнены - скачайте их перед закрытием.", true);
    }
  }

  function formatAnswers() {
    const lines = ["Как я хочу чувствовать себя в отношениях", ""];
    for (const field of fields) {
      const label = form.querySelector(`label[for="${field.id}"]`);
      const title = label ? label.textContent.trim() : field.id;
      lines.push(title, field.value.trim() || "—", "");
    }
    return lines.join("\n");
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

  function showStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  }
})();
