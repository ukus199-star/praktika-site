(() => {
  "use strict";

  const key = "praktika.kak-ya-segodnya.session.v1";
  const date = document.getElementById("date");
  const answers = [...document.querySelectorAll("textarea")];
  const fields = [date, ...answers];
  const storage = document.querySelector(".storage");
  const status = document.querySelector(".status");
  const actions = document.querySelector(".actions");
  const template = document.getElementById("template");

  function report(message, error = false) {
    status.textContent = message;
    status.classList.toggle("error", error);
  }

  function storageWarning() {
    storage.classList.add("error");
    storage.textContent = "Не удалось сохранить черновик в этой вкладке. Скачайте запись перед обновлением страницы.";
  }

  function today() {
    const now = new Date();
    return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")].join("-");
  }

  function showDraft() {
    storage.classList.remove("error");
    storage.textContent = "Черновик хранится в этой вкладке. Для каждого вечера можно скачать отдельную запись.";
  }

  function saveDraft() {
    report("");
    try {
      if (answers.some(field => field.value.trim())) {
        const data = Object.fromEntries(fields.map(field => [field.id, field.value]));
        sessionStorage.setItem(key, JSON.stringify(data));
      } else {
        sessionStorage.removeItem(key);
      }
      showDraft();
    } catch {
      try { sessionStorage.removeItem(key); } catch { /* Хранилище недоступно. */ }
      storageWarning();
    }
  }

  date.value = today();
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) {
      const data = JSON.parse(raw);
      for (const field of fields) {
        if (typeof data?.[field.id] === "string") field.value = data[field.id];
      }
      storage.textContent = "Во вкладке осталась предыдущая запись. Перед новой записью её можно скачать и очистить поля.";
    } else {
      showDraft();
    }
  } catch {
    storageWarning();
  }

  function clearRecord() {
    if (answers.some(field => field.value.trim()) &&
      !window.confirm("Очистить запись в этой вкладке? Нескачанные ответы пропадут. Скачанные файлы останутся на устройстве.")) return;
    for (const field of answers) field.value = "";
    date.value = today();
    try {
      sessionStorage.removeItem(key);
      showDraft();
      report("Ответы очищены. Можно начать новую запись.");
    } catch {
      storageWarning();
      report("Поля очищены, но удалить сохранённый черновик не удалось. Закройте вкладку.", true);
    }
  }

  function textURL(text) {
    return URL.createObjectURL(new Blob(["\uFEFF", text], {type: "text/plain;charset=utf-8"}));
  }

  function downloadRecord() {
    const filled = answers.filter(field => field.value.trim());
    if (!filled.length) {
      report("Пока нет ответов для скачивания. Заполните любое поле или скачайте пустой шаблон ниже.", true);
      return;
    }
    const lines = [document.querySelector("h1").textContent, ""];
    if (date.value) lines.push(date.value.split("-").reverse().join("."), "");
    for (const field of filled) {
      lines.push(field.labels[0].textContent, field.value.trim(), "");
    }
    try {
      const link = document.createElement("a");
      const url = textURL(lines.join("\n"));
      link.href = url;
      link.download = date.value ? "zapis-" + date.value + ".txt" : "zapis.txt";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      report("Проверьте загрузки перед очисткой. Файл останется на устройстве.");
    } catch {
      report("Не получилось скачать запись. Можно скопировать ответы из полей.", true);
    }
  }

  for (const field of fields) field.addEventListener("input", saveDraft);
  actions.querySelector(".save").addEventListener("click", downloadRecord);
  actions.querySelector(".clear").addEventListener("click", clearRecord);
  actions.hidden = false;

  // Текст остаётся доступен при потере связи. В шаблон входят только статические подписи.
  if (typeof URL.createObjectURL === "function") {
    const nodes = document.querySelectorAll(
      "h1, header > p:last-of-type, .notice > p, .date-field label, .question label, " +
      ".pause h2, .pause p, .choice-now label, .choice-now > p:not(.status)"
    );
    const lines = Array.from(nodes, node => node.textContent.trim());
    template.href = textURL(lines.join("\n\n") + "\n");
  }
})();
