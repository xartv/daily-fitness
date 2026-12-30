/* global document, window, getComputedStyle */
window.tokenGallery = function tokenGallery() {
  const manifest = JSON.parse(
    document.querySelector("#token-groups").textContent,
  );
  const style = getComputedStyle(document.documentElement);
  const value = (name) => style.getPropertyValue("--" + name).trim();
  const labels = {
    color: "Цвет",
    font: "Типографика",
    size: "Размеры",
    radius: "Скругления",
    space: "Отступы",
    border: "Границы",
    outline: "Фокус",
  };
  const roles = {
    "color-bg-page": "Фон экрана",
    "color-bg-surface": "Карточки и поля",
    "color-bg-raised": "Метки и верхний слой",
    "color-border-default": "Пунктир на фоне экрана",
    "color-border-control": "Граница поля на карточке",
    "color-text-primary": "Основной текст",
    "color-text-secondary": "Подписи и подсказки",
    "color-accent": "Основное действие",
    "color-accent-hover": "Наведение",
    "color-text-on-accent": "Текст на акценте",
    "color-error-text": "Ошибка",
    "color-error-bg": "Фон ошибки",
    "color-error-border": "Декоративная рамка ошибки",
    "size-touch-min": "Минимум для нажатия",
    "size-chip-visual": "Фон фильтра внутри цели 44 px",
    "size-control-compact": "Подход и кнопка добавления",
    "size-field": "Текстовое поле",
    "size-button": "Основная кнопка",
    "size-slot": "Пустой день",
    "size-list-row": "Строка каталога",
    "size-icon": "Размер значка",
    "font-size-12": "Метка",
    "font-size-13": "Подпись",
    "font-size-14": "Фильтр",
    "font-size-15": "Основной текст",
    "font-size-16": "Заголовок карточки и ввод",
    "font-size-18": "Группа",
    "font-size-28": "Страница",
    "font-size-30": "Название приложения",
  };
  const pairs = {
    "color-bg-page": "color-text-primary",
    "color-bg-surface": "color-text-primary",
    "color-bg-raised": "color-text-secondary",
    "color-accent": "color-text-on-accent",
    "color-accent-hover": "color-text-on-accent",
    "color-text-on-accent": "color-accent",
    "color-error-bg": "color-error-text",
    "color-error-text": "color-error-bg",
    "color-error-border": "color-error-bg",
    "color-border-control": "color-bg-surface",
  };
  function luminance(name) {
    const rgb = value(name)
      .slice(1)
      .match(/../g)
      .map((hex) => {
        const c = Number.parseInt(hex, 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }
  function sample(group, name) {
    const v = "var(--" + name + ")";
    if (group === "color") {
      const pair = pairs[name] ?? "color-bg-page";
      const a = luminance(name) + 0.05,
        b = luminance(pair) + 0.05;
      const ratio = (Math.max(a, b) / Math.min(a, b))
        .toFixed(2)
        .replace(".", ",");
      const border =
        name.startsWith("color-border-") || name === "color-error-border";
      const background = [
        "color-bg-page",
        "color-bg-surface",
        "color-bg-raised",
        "color-error-bg",
        "color-accent",
        "color-accent-hover",
      ].includes(name);
      const fg = background ? pair : name,
        bg = background ? name : pair;
      return `<div class="paint" style="background:var(--${bg});color:var(--${fg})">${border ? "<i></i>" : "Тренировка"}</div><small>Пара с --${pair} · ${ratio}:1</small>`;
    }
    if (group === "font") {
      const property = {
        family: "font-family",
        size: "font-size",
        weight: "font-weight",
        line: "line-height",
        letter: "letter-spacing",
      }[name.split("-")[1]];
      return `<div class="specimen" style="${property}:${v}">Жим лёжа${property === "line-height" ? "<br>" : " · "}61,25 × 10</div>`;
    }
    if (group === "size")
      return `<div class="measure"><span style="height:${v}">${value(name)}</span></div>`;
    if (group === "space")
      return `<div class="measure"><i style="width:${v}"></i></div>`;
    if (group === "border" || group === "outline")
      return `<div class="measure"><b style="${group === "outline" ? "outline:var(--outline-width-focus) solid var(--color-accent);outline-offset:var(--outline-offset-focus)" : "border:" + v + " solid var(--color-text-primary)"}"></b></div>`;
    return `<div class="measure"><b style="border-radius:${v}"></b></div>`;
  }
  return (
    `<h1>Токены</h1><p class="intro">Значения из темы Daily Fitness · <a href="tokens.json">JSON ↗</a> · <a href="tokens.css">CSS ↗</a></p>
 <div class="groups">${Object.entries(labels)
   .map(
     ([id, title]) =>
       `<button data-group="${id}" aria-pressed="${id === "color"}">${title} <small>${manifest[id].length}</small></button>`,
   )
   .join("")}</div>` +
    Object.entries(labels)
      .map(
        ([group, title]) =>
          `<section class="scale" data-scale="${group}" ${group === "color" ? "" : "hidden"}><h2>${title}</h2><div class="swatches">${manifest[group].map((name) => `<article class="swatch">${sample(group, name)}<div><code>--${name}</code><span>${value(name)}</span></div>${roles[name] ? "<p>" + roles[name] + "</p>" : ""}</article>`).join("")}</div></section>`,
      )
      .join("")
  );
};
