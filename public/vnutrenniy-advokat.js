(() => {
  "use strict";

  const STORAGE_KEY = "praktika.vnutrenniy-advokat.session.v1";
  const workbook = document.getElementById("workbook");
  if (!workbook) return;

  const fields = Array.from(workbook.querySelectorAll("[data-answer]"));
  const statusTargets = Array.from(document.querySelectorAll("[data-status]"));
  let storageAvailable = true;

  try {
    const restored = readDraft();
    if (restored) showStatus("Черновик восстановлен в этой вкладке.");
  } catch {
    storageAvailable = false;
    showStatus("Автосохранение в этой вкладке недоступно. Заполненные ответы можно скачать на устройство.", true);
  }

  workbook.addEventListener("input", saveDraft);
  workbook.addEventListener("change", saveDraft);

  for (const button of workbook.querySelectorAll('[data-action="download"]')) {
    button.addEventListener("click", downloadAnswers);
  }

  for (const button of workbook.querySelectorAll('[data-action="clear"]')) {
    button.addEventListener("click", clearAnswers);
  }

  function readDraft() {
    const raw = sessionStorage.getItem(STORAGE_KEY);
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
    if (!storageAvailable) return;

    const answers = {};
    for (const field of fields) answers[field.id] = field.value;

    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, answers }));
      showStatus("Ответы сохраняются в этой вкладке.");
    } catch {
      storageAvailable = false;
      showStatus("Автосохранение недоступно. Перед закрытием вкладки скачайте заполненные ответы.", true);
    }
  }

  function downloadAnswers() {
    const empty = fields.every((field) => field.value.trim() === "");
    if (empty) {
      showStatus("Сначала заполните хотя бы одно поле.", true);
      return;
    }

    const invalidRating = fields.find((field) =>
      field.type === "number" && field.value !== "" && !field.checkValidity()
    );
    if (invalidRating) {
      invalidRating.reportValidity();
      invalidRating.focus();
      showStatus("Проверьте оценки: введите число от 0 до 100.", true);
      return;
    }

    try {
      downloadText(formatAnswers(), "vnutrenniy-advokat-answers.txt");
      showStatus("Файл с ответами скачан на устройство.");
    } catch {
      showStatus("Не удалось скачать файл. Попробуйте ещё раз или скопируйте ответы вручную.", true);
    }
  }

  function clearAnswers() {
    const hasAnswers = fields.some((field) => field.value.trim() !== "");
    if (hasAnswers && !window.confirm("Очистить все поля и удалить черновик из этой вкладки? Это действие нельзя отменить.")) {
      return;
    }

    for (const field of fields) field.value = "";

    try {
      sessionStorage.removeItem(STORAGE_KEY);
      storageAvailable = true;
      showStatus("Поля и черновик очищены.");
    } catch {
      storageAvailable = false;
      showStatus("Поля очищены, но браузер не смог удалить черновик из вкладки.", true);
    }
  }

  function formatAnswers() {
    const lines = ["Внутренний адвокат - рабочая тетрадка", ""];
    for (const field of fields) {
      lines.push(field.dataset.label || field.id, field.value.trim() || "—", "");
    }
    return lines.join("\n");
  }

  function downloadText(contents, filename) {
    const blob = new Blob(["\ufeff", contents], { type: "text/plain;charset=utf-8" });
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
    for (const status of statusTargets) {
      status.textContent = message;
      status.classList.toggle("is-error", isError);
    }
  }
})();
