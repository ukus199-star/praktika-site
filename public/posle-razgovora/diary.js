(() => {
  "use strict";

  const key = "praktika.posle-razgovora.session.v1";
  const fields = Array.from(document.querySelectorAll("textarea, select"));
  const storage = document.querySelector(".storage");
  const messages = document.querySelectorAll(".status");
  let canStore = true;

  function status(message, error = false) {
    for (const target of messages) {
      target.textContent = message;
      target.classList.toggle("error", error);
    }
  }

  function stopSaving() {
    canStore = false;
    storage.textContent = "Автосохранение недоступно. После обновления страницы ответы могут пропасть.";
    storage.classList.add("error");
    status(storage.textContent, true);
  }

  function save() {
    if (!canStore) return;
    const data = Object.fromEntries(fields.map(field => [field.id, field.value]));
    try {
      if (fields.some(field => field.value)) sessionStorage.setItem(key, JSON.stringify(data));
      else sessionStorage.removeItem(key);
    } catch {
      // Не оставляем в хранилище устаревшие ответы при исчерпании места.
      try { sessionStorage.removeItem(key); } catch { /* Хранилище заблокировано. */ }
      stopSaving();
    }
  }

  try {
    const raw = sessionStorage.getItem(key);
    if (raw) {
      const data = JSON.parse(raw);
      for (const field of fields) {
        if (typeof data?.[field.id] === "string") field.value = data[field.id];
      }
      if (fields.some(field => field.value)) status("Черновик восстановлен в этой вкладке.");
    }
  } catch {
    stopSaving();
  }

  for (const field of fields) {
    field.addEventListener("input", () => {
      if (canStore) status("");
      save();
    });
  }

  function clearAnswers() {
    if (fields.some(field => field.value) &&
        !window.confirm("Очистить все ответы в этой вкладке? Скачанные файлы останутся на устройстве.")) return;
    for (const field of fields) field.value = "";
    try {
      sessionStorage.removeItem(key);
      status("Ответы очищены.");
    } catch {
      status("Поля очищены. Удалить черновик из хранилища не удалось. Закройте вкладку.", true);
    }
  }

  function textFile(text) {
    return URL.createObjectURL(new Blob(["\uFEFF", text], {type: "text/plain;charset=utf-8"}));
  }

  // Только исходные заголовки и подсказки, без значений полей.
  // Чистый текст можно скачать и при потере связи после открытия страницы.
  function emptyWorkbook() {
    const nodes = document.querySelectorAll(
      "h1, h2, h3, label, header > p, .notice > p, .pause > p, " +
      "section > p:not(.storage, .status), footer > p"
    );
    return Array.from(nodes, node => {
      if (node.htmlFor === "timing") {
        return node.textContent + " Ещё во время разговора, сразу после или гораздо позже?";
      }
      if (node.querySelector(".num")) return node.textContent.replace(/^(\d+)/, "$1. ");
      return node.textContent.trim();
    }).join("\n\n") + "\n";
  }

  function downloadAnswers() {
    const filled = fields.filter(field => field.value.trim());
    if (!filled.length) {
      status("Пока нет ответов для скачивания. Заполните любое поле.", true);
      return;
    }
    const lines = [document.querySelector("h1").textContent, ""];
    for (const field of filled) {
      lines.push(field.labels[0].textContent, field.value.trim(), "");
    }
    try {
      const link = document.createElement("a");
      const url = textFile(lines.join("\n"));
      link.href = url;
      link.download = "moya-zapis.txt";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      status("Проверьте загрузки. Файл с ответами останется на устройстве до удаления.");
    } catch {
      status("Не получилось скачать файл. Ответы можно скопировать из полей.", true);
    }
  }

  for (const group of document.querySelectorAll(".actions")) {
    group.querySelector(".clear").addEventListener("click", clearAnswers);
    group.querySelector(".save").addEventListener("click", downloadAnswers);
    group.hidden = false;
  }
  if (typeof URL.createObjectURL === "function") {
    const blank = textFile(emptyWorkbook());
    for (const link of document.querySelectorAll("a[download]")) link.href = blank;
  }
})();
