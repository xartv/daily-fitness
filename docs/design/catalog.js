/* global document, window, location */
const catalog = document.querySelector("#catalog");
const paths = {
  plus: "M5 12h14M12 5v14",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  close: "M6 6l12 12M18 6L6 18",
  weight: "M3 12h18M5 8v8m4-11v14m6-14v14m4-11v8",
  user: "M4 21v-2a8 5 0 0 1 16 0v2M12 3a4 4 0 1 0 .01 0",
};
const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const control = (name, label, target) =>
  `<a class="control" href="#${target}" aria-label="${label}">${icon(name)}</a>`;
const button = (text, target, variant = "primary", plus = false) =>
  `<a class="cta ${variant}" href="#${target}">${plus ? icon("plus") : ""}${text}</a>`;
const topBar = (
  label,
  target,
  title = "",
  variant = title ? "back-icon" : "back",
) =>
  variant !== "back"
    ? `<div class="row">${control(variant === "close" ? "close" : "left", label, target)}<h2 class="compact-heading">${title}</h2></div>`
    : `<div class="pair"><a class="cta text" data-back href="#${target}">${icon("left")}${label}</a></div>`;
const groups = ["Грудь", "Спина", "Ноги", "Плечи", "Руки", "Пресс"];
const chips = (options, selected) =>
  `<div class="filters">${options.map((x) => `<button type="button" class="filter" aria-pressed="${selected === x}"><span>${x}</span></button>`).join("")}</div>`;
const day = (name, date, active = false, add = true, accessibleDate = date) =>
  `<div class="pair day"><div class="row"><h2 class="${active ? "accent" : ""}">${name}</h2><span class="muted">${date}</span>${active ? "<mark>Сегодня</mark>" : ""}</div>${add ? control("plus", "Добавить тренировку, " + accessibleDate, "picker") : ""}</div>`;
const workouts = [
  [
    "Грудь и трицепс",
    "5 упражнений · 17 подходов",
    "Жим лёжа, жим гантелей, брусья, французский жим",
  ],
  [
    "Спина и бицепс",
    "5 упражнений · 16 подходов",
    "Подтягивания, тяга штанги, тяга блока, подъём на бицепс",
  ],
  [
    "Ноги",
    "4 упражнения · 14 подходов",
    "Присед со штангой, жим ногами, румынская тяга",
  ],
  ["Пресс", "2 упражнения · 6 подходов", "Скручивания, подъём ног в висе"],
  [
    "Плечи",
    "4 упражнения · 13 подходов",
    "Жим стоя, махи в стороны, тяга к подбородку",
  ],
];
const workout = (index, active = false) => {
  const [title, meta, summary] = workouts[index];
  return `<a class="card row ${active ? "today" : ""}" href="#workout"><div class="grow stack tight"><strong>${title}</strong><small>${meta}</small><small class="clip">${summary}</small></div>${icon("right")}</a>`;
};
const exercises = [
  ["Жим штанги лёжа", "Грудь · Штанга", "60 × 10|70 × 8|80 × 6|80 × 6"],
  ["Жим гантелей на наклонной", "Грудь · Гантели", "24 × 10|24 × 10|24 × 10"],
  [
    "Отжимания на брусьях",
    "Грудь · Собственный вес",
    "12 повт.|12 повт.|10 повт.",
    false,
  ],
  ["Французский жим", "Руки · Штанга", "30 × 12|30 × 10|30 × 10"],
  ["Разгибания на блоке", "Руки · Тренажёр", "20 × 15|25 × 12|25 × 12|30 × 10"],
];
const countForm = new Intl.PluralRules("ru");
const setCount = (n) =>
  n +
  " " +
  ({ one: "подход", few: "подхода" }[countForm.select(n)] ?? "подходов");
const exercise = ([title, meta, summary, tracksWeight = true], i) => {
  const sets = summary ? summary.split("|") : [];
  return `<a class="card exercise-card" href="#${tracksWeight ? "sets" : "bodyweight"}"><span class="tag">${i + 1}</span><div class="grow stack tight"><strong>${title}</strong><small>${[meta, setCount(sets.length)].filter(Boolean).join(" · ")}</small></div>${icon("right")}${sets.length ? '<div class="tags">' + sets.map((s) => `<span class="tag">${s}</span>`).join("") + "</div>" : ""}</a>`;
};
const entries = [
  ["Жим в тренажёре Hammer", "Грудь · Тренажёр", true, true],
  ...exercises
    .slice(0, 3)
    .map(([title, meta, , tracksWeight = true]) => [title, meta, tracksWeight]),
  ["Подтягивания", "Спина · Собственный вес", false],
  ["Жим ногами", "Ноги · Тренажёр", true],
  ["Жим гантелей сидя", "Плечи · Гантели", true],
  ["Сгибание рук с гантелями", "Руки · Гантели", true],
  ["Скручивания", "Пресс · Собственный вес", false],
];
const item = ([title, meta, tracksWeight, own]) =>
  `<a class="row item" href="#${tracksWeight ? "sets" : "bodyweight"}"><span class="control">${icon("weight")}</span><div class="grow"><b>${title}</b> ${own ? '<span class="own">Своё</span>' : ""}${meta ? `<br><small>${meta}</small>` : ""}</div><span class="accent">${icon("plus")}</span></a>`;
const row = (index, weighted) => {
  const field = (title, mode) =>
    `<label><span>${title}</span><input required id="${mode}-${index}" inputmode="${mode}" aria-label="${title}, подход ${index}"></label>`;
  return `<div class="set ${weighted ? "" : "without-weight"}"><b>${index}</b>${weighted ? field("Вес, кг", "decimal") : ""}${field("Повторения", "numeric")}<button type="button" class="control" aria-label="Удалить подход ${index}" data-remove>${icon("close")}</button></div>`;
};
const week =
  () => `<div class="pair"><h2>План на неделю</h2>${control("user", "Перейти ко входу", "login")}</div>
<div class="period pair"><button class="control" data-week="-1" aria-label="Предыдущая неделя">${icon("left")}</button><div><strong>28 сен – 4 окт</strong><br><small>Эта неделя · 5 тренировок</small></div><button class="control" data-week="1" aria-label="Следующая неделя">${icon("right")}</button></div><div id="days" class="stack section"></div>`;
let offset = 0;
let weekState = "ready";
function showWeek(empty = false) {
  const fmt = new Intl.DateTimeFormat("ru", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const date = (i) =>
    fmt.format(Date.UTC(2026, 8, 28 + i + offset * 7)).replace(".", "");
  const cards = [[0], [], [1], [2, 3], [], [4], []];
  document.querySelector(".period strong").textContent =
    date(0) + " – " + date(6);
  document.querySelector(".period small").textContent =
    empty || offset ? "Нет тренировок" : "Эта неделя · 5 тренировок";
  document.querySelector("#days").innerHTML = [
    "Пн",
    "Вт",
    "Ср",
    "Чт",
    "Пт",
    "Сб",
    "Вс",
  ]
    .map((name, i) => {
      const list = empty || offset ? [] : cards[i];
      const dateKey = new Date(Date.UTC(2026, 8, 28 + i + offset * 7));
      const fullDate = dateKey.toLocaleDateString("ru", {
        dateStyle: "full",
        timeZone: "UTC",
      });
      const content = list.length
        ? list.map((k) => workout(k, i === 3)).join("")
        : `<a class="cta slot" href="#picker" aria-label="Добавить тренировку, ${fullDate}">${icon("plus")}Добавить тренировку</a>`;
      return `<div class="stack" data-date="${dateKey.toISOString().slice(0, 10)}">${day(name, date(i), !offset && i === 3, !!list.length, fullDate)}${content}</div>`;
    })
    .join("");
}
const sets = (weighted) =>
  `${topBar("Тренировка", "workout")}<div class="sets"><h2>${weighted ? "Жим штанги лёжа" : "Отжимания на брусьях"}</h2><p class="muted">${weighted ? "Грудь · Штанга" : "Грудь · Собственный вес"}</p></div><div class="stack"><div class="set legend muted ${weighted ? "" : "without-weight"}"><span>№</span>${weighted ? "<span>Вес, кг</span>" : ""}<span>Повторения</span></div><div id="rows" class="stack"></div><button type="button" class="cta add" data-add>${icon("plus")}Добавить подход</button><small id="set-tip" role="status">Новый подход копирует значения последнего</small></div><label class="stack tight">Заметка<textarea placeholder="Например, пауза внизу"></textarea></label><div class="stack"><div id="save-message" role="status" hidden></div><button type="submit" class="cta primary" data-save>Сохранить</button></div>`;
const picker = () =>
  `${topBar("Закрыть", "workout", "Добавить упражнение", "close")}<label class="stack tight">Поиск<input type="search" placeholder="Найти упражнение"></label><fieldset><legend>Группа мышц</legend>${chips(["Все", ...groups], "Все")}</fieldset><div><div class="pair search-actions"><span class="status" role="status" id="count"></span><button type="button" class="cta text" data-clear hidden>Сбросить фильтры</button></div><div id="results"></div></div>${button("Создать своё упражнение", "custom", "outline")}`;
const custom = () =>
  `${topBar("Назад", "picker", "Новое упражнение")}<label class="stack tight">Название<input id="exercise-name" required value="Жим в тренажёре Hammer"></label><fieldset><legend>Группа мышц</legend>${chips(groups, "Грудь")}</fieldset><fieldset><legend>Снаряд</legend>${chips(["Штанга", "Гантели", "Тренажёр", "Собственный вес"], "Тренажёр")}</fieldset><label class="pair switch"><span>Учитывать рабочий вес<br><small>Выключи для упражнений без отягощения</small></span><input type="checkbox" checked></label><button class="cta primary" type="submit">Создать и добавить</button>`;
const login = () =>
  `<div class="stack login"><span class="logo">${icon("weight")}</span><h2>Daily Fitness</h2><p class="muted">Планируй тренировки на неделю</p></div><label class="stack tight">Электронная почта<input id="email" required type="email" placeholder="name@example.com" autocomplete="username"></label><label class="stack tight">Пароль<input id="password" required type="password" autocomplete="current-password"></label><div class="stack"><p class="error" id="login-error" role="alert" hidden>Неверная почта или пароль. Проверь данные и попробуй ещё раз.</p><button class="cta primary" type="submit">Войти</button></div><small class="center">Демо · не вводи настоящие данные</small>`;
const screens = {
  week: [
    "План на неделю",
    week,
    "Переключи неделю, чтобы увидеть пустой план. Открой первую тренировку.",
    "DayHeader · WorkoutCard · Button",
  ],
  workout: [
    "Тренировка",
    () =>
      topBar("Неделя", "week") +
      '<div><h2>Грудь и трицепс</h2><p class="muted">Понедельник, 28 сентября · 5 упражнений</p></div><div class="stack">' +
      exercises.map(exercise).join("") +
      "</div>" +
      button("Добавить упражнение", "picker", "primary", true),
    "Сравни подходы со штангой и без веса. Нажми на карточку для редактирования.",
    "TopBar · ExerciseCard · Button",
  ],
  sets: [
    "Подходы",
    () => sets(true),
    "Введи дробный вес через запятую. Добавь строку или удали подход.",
    "TopBar · SetRow · Button",
  ],
  bodyweight: [
    "Без веса",
    () => sets(false),
    "Вариант редактора при выключенном учёте веса. Остаётся только число повторений.",
    "TopBar · SetRow · Button",
  ],
  picker: [
    "Выбор упражнения",
    picker,
    "Найди жим, переключи группу мышц или попробуй запрос без совпадений.",
    "TopBar · Chip · ExerciseListItem",
  ],
  custom: [
    "Своё упражнение",
    custom,
    "Попробуй снять выбор группы и выключить учёт рабочего веса.",
    "TopBar · Chip · Button",
  ],
  login: [
    "Вход",
    login,
    "Введи demo@example.com и любой вымышленный пароль. Проверь ошибку входа через меню состояний.",
    "Button · Поля ввода",
  ],
};

const examples = [
  [
    "Button",
    "primary · outline · add · slot · text",
    button("Добавить упражнение", "picker", "primary", true) +
      button("Создать своё упражнение", "custom", "outline") +
      button("Добавить подход", "sets", "add", true) +
      button("Добавить тренировку", "week", "slot", true) +
      button("Выбрать упражнение", "picker", "text") +
      '<button type="button" class="cta text" disabled>Сбросить фильтры</button>' +
      '<button class="cta primary" disabled>Сохранение…</button>',
  ],
  [
    "TopBar",
    "back · close · back-icon",
    topBar("Неделя", "week") +
      topBar("Закрыть", "workout", "Добавить упражнение", "close") +
      topBar("Назад", "picker", "Новое упражнение"),
  ],
  [
    "DayHeader",
    "Обычный день · сегодня · без действия",
    day("Пн", "28 сен") +
      day("Чт", "1 окт", true) +
      day("Пт", "2 окт", false, false),
  ],
  ["WorkoutCard", "Обычная · сегодня", workout(0) + workout(2, true)],
  [
    "ExerciseCard",
    "С весом · без веса",
    exercise(exercises[0], 0) +
      exercise(exercises[2], 2) +
      exercise(
        [
          "Тяга горизонтального блока узким хватом с медленным возвратом",
          "",
          "",
        ],
        9,
      ),
  ],
  [
    "ExerciseListItem",
    "Личное · из каталога",
    entries.slice(0, 2).map(item).join("") +
      item(["Жим штанги лёжа", "", false, true]),
  ],
  [
    "SetRow",
    "Обычный · дробный вес · без веса",
    '<div id="rows" class="stack"></div><button class="cta add" data-reset>Восстановить пример</button>',
  ],
  ["Chip", "Нажми, чтобы выбрать или снять фильтр", chips(groups, "Спина")],
  [
    "Поля ввода",
    "Обычное · недоступное · ошибка",
    '<label class="stack tight">Название<input placeholder="Название упражнения"></label><label class="stack tight">Группа<input disabled value="Грудь"></label><label class="stack tight">Вес, кг<input aria-invalid="true" aria-describedby="hint" value="-1" inputmode="decimal"></label><small class="error" id="hint">Введи вес от 0 кг. Для дробной части используй запятую, например 61,25.</small>',
  ],
];
const components = () =>
  '<h1>Компоненты</h1><div class="grid">' +
  examples
    .map(
      ([name, desc, html]) =>
        `<section><h2>${name}</h2><p>${desc}</p><div class="ui stack example">${html}</div></section>`,
    )
    .join("") +
  '</div><a class="source" href="components.html">Открыть исходные компоненты ↗</a>';
function stateMenu(key) {
  const states = {
    week: {
      ready: "План",
      loading: "Загрузка",
      empty: "Пустая неделя",
      error: "Ошибка",
    },
    picker: {
      ready: "Каталог",
      loading: "Загрузка",
      empty: "Пусто",
      error: "Ошибка",
    },
    login: { ready: "Вход", error: "Неверные данные" },
    sets: { ready: "Редактирование", saving: "Сохранение", error: "Ошибка" },
  };
  const options = states[key === "bodyweight" ? "sets" : key];
  if (!options) return "";
  return `<label class="mode">Состояние <select id="state">${Object.entries(
    options,
  )
    .map(([id, title]) => `<option value="${id}">${title}</option>`)
    .join("")}</select></label>`;
}
let width = 390;
let selectedExercise = null;
let previousScreen = null;
const returnTargets = new Map();
const normalize = (text) => text.trim().toLowerCase().replaceAll("ё", "е");
function validationMessage(input) {
  const value = input.value.trim();
  if (input.type === "email")
    return !value || input.validity.typeMismatch
      ? "Введи почту в формате name@example.com."
      : "";
  if (input.type === "password") return input.value ? "" : "Введи пароль.";
  if (input.id === "exercise-name")
    return value ? "" : "Введи название упражнения.";
  if (input.inputMode === "decimal")
    return /^\d{1,4}([.,]\d{1,2})?$/.test(value)
      ? ""
      : "Вес от 0 до 9999,99 кг. Например, 61,25.";
  if (!/^\d+$/.test(value) || Number(value) < 1)
    return "Повторения — целое число от 1.";
  return Number(value) > 2147483647
    ? "Слишком много повторений. Проверь число."
    : "";
}
function render() {
  const hash = location.hash.slice(1);
  const key = Object.hasOwn(screens, hash) ? hash : "week";
  const tab = ["components", "tokens"].includes(hash) ? hash : "week";
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const [title, view, notes, parts] = screens[key];
  const isForm = ["login", "custom", "sets", "bodyweight"].includes(key);
  catalog.innerHTML =
    tab === "components"
      ? components()
      : tab === "tokens"
        ? window.tokenGallery()
        : `<div class="layout"><aside><h2 class="aside-title">Экраны</h2><div class="links">${Object.entries(
            screens,
          )
            .map(
              ([id, [label]], i) =>
                `<a href="#${id}" ${key === id ? 'aria-current="page"' : ""}><span>0${i + 1}</span>${String(label)}</a>`,
            )
            .join(
              "",
            )}</div><a class="source" href="mvp-screens.html">Исходные экраны ↗</a></aside>
<div class="stage">${stateMenu(key)}<div class="ui stack section phone" style="width:${width}px" tabindex="0" role="region" aria-label="Прототип">${isForm ? `<form class="stack section" novalidate>${view()}</form>` : view()}</div></div>
<section class="info"><div class="eyebrow">Прототип • MVP</div><h2>${title}</h2><p>${notes}</p>
<div class="eyebrow">Ширина, px</div><div class="widths">${[320, 390, 430].map((w) => `<button data-width="${w}" aria-pressed="${w === width}">${w}</button>`).join("")}</div>
<div class="eyebrow">Элементы</div><p>${parts}</p><p class="note">Переходы ведут к примерам. Ввод сбрасывается при смене экрана. Связи с API нет.</p></section></div>`;
  const phone = catalog.querySelector(".phone");
  const route = phone ? key : tab;
  const heading = phone?.querySelector("h2");
  if (heading) {
    if (key === "sets" || key === "bodyweight") {
      if (selectedExercise?.destination === key) {
        heading.textContent = selectedExercise.title;
        phone.querySelector(".sets p").textContent = selectedExercise.meta;
      }
    }
    const rootHeading = document.createElement("h1");
    rootHeading.className = heading.className;
    rootHeading.textContent = heading.textContent;
    heading.replaceWith(rootHeading);
  }
  selectedExercise = null;
  window.scrollTo(0, 0);
  document
    .querySelector(".links [aria-current]")
    ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  const state = document.querySelector("#state");
  const checkbox = phone?.querySelector("[type=checkbox]");
  const form = phone?.querySelector("form");
  let attempted = false;
  function validate(input) {
    const message = validationMessage(input);
    const id = input.id + "-error";
    let hint = document.getElementById(id);
    if (!message) {
      hint?.remove();
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
      return true;
    }
    if (!hint) {
      hint = document.createElement("small");
      hint.id = id;
      hint.className = "field-error";
      (input.closest(".set") ?? input.closest("label")).append(hint);
    }
    hint.textContent = message;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", id);
    return false;
  }
  function validateFields() {
    return [...form.querySelectorAll("input[required]")].filter(
      (input) => !validate(input),
    );
  }
  if (form) {
    form.oninput = (event) => {
      if (attempted && event.target.required) validate(event.target);
      if (key === "login" && state.value === "error") {
        state.value = "ready";
        updateState();
      }
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      attempted = true;
      const [invalid] = validateFields();
      if (invalid) {
        invalid.focus();
        return;
      }
      if (key === "login") {
        if (state.value === "error") {
          form.querySelector("#email").focus();
          return;
        }
        location.hash = "week";
        return;
      }
      if (checkbox) {
        const destination = checkbox.checked ? "sets" : "bodyweight";
        selectedExercise = {
          destination,
          title: form.querySelector("#exercise-name").value.trim(),
          meta: [...form.querySelectorAll(".filter[aria-pressed=true]")]
            .map((x) => x.textContent)
            .join(" · "),
        };
        location.hash = destination;
        return;
      }
      if (state.value === "saving") return;
      if (state.value === "error") {
        state.value = "ready";
        updateState();
        const message = form.querySelector("#save-message");
        message.className = "status";
        message.hidden = false;
        message.textContent = "Демо · повторная попытка успешна";
        return;
      }
      location.hash = "workout";
    };
  }
  function filter() {
    const results = document.querySelector("#results");
    if (!results) return;
    const mode = state.value;
    const count = document.querySelector("#count");
    const clear = document.querySelector("[data-clear]");

    if (mode !== "ready") {
      count.textContent = "";
      clear.hidden = true;
      results.innerHTML = {
        loading: '<p role="status">Загружаем упражнения…</p>',
        empty:
          '<p role="status">В каталоге пока нет упражнений. Создай первое.</p>',
        error:
          '<div class="stack"><p class="error" role="alert">Не удалось загрузить упражнения</p><button class="cta add" data-retry>Повторить</button></div>',
      }[mode];
      return;
    }
    const query = normalize(document.querySelector("[type=search]").value);
    const group = document.querySelector(
      ".filter[aria-pressed=true]",
    ).textContent;
    const list = entries.filter(
      ([title, meta]) =>
        normalize(title).includes(query) &&
        (group === "Все" || meta.startsWith(group)),
    );
    clear.hidden = !query && group === "Все";
    count.textContent = list.length
      ? "Найдено: " + list.length
      : "Ничего не найдено. Измени запрос или выбери другую группу.";
    results.innerHTML = [true, false]
      .map((own) => {
        const rows = list.filter((entry) => !!entry[3] === own);
        return rows.length
          ? "<h2>" +
              (own ? "Мои упражнения" : "Каталог") +
              "</h2>" +
              rows.map(item).join("")
          : "";
      })
      .join("");
  }
  const saveButton = phone?.querySelector("[data-save]");
  function updateState() {
    if (!state) return;
    const mode = state.value;
    if (key === "login") {
      form.querySelector("#login-error").hidden = mode !== "error";
      return;
    }
    if (key === "picker") {
      filter();
      return;
    }
    if (key === "week") {
      const period = phone.querySelector(".period");
      period.hidden = mode === "loading" || mode === "error";
      const days = phone.querySelector("#days");
      if (mode === "loading")
        days.innerHTML = '<p role="status">Загружаем план…</p>';
      else if (mode === "error")
        days.innerHTML =
          '<p class="error" role="alert">Не удалось загрузить план</p><button class="cta add" data-retry>Повторить</button>';
      else showWeek(mode === "empty");
      weekState = mode;
      return;
    }
    const message = phone.querySelector("#save-message");
    message.hidden = mode !== "error";
    message.className = "error";
    message.textContent = message.hidden
      ? ""
      : "Не удалось сохранить подходы. Введённые значения остались в форме.";
    saveButton.disabled = mode === "saving";
    saveButton.textContent = {
      ready: "Сохранить",
      saving: "Сохранение…",
      error: "Повторить сохранение",
    }[mode];
  }
  catalog.oninput = key === "picker" ? filter : null;
  if (phone && key === "week") state.value = weekState;
  if (state) state.onchange = updateState;
  updateState();
  const rows = document.querySelector("#rows");
  let values =
    tab === "components"
      ? [["60", "10"], ["61,25", "8"], ["12"]]
      : key === "bodyweight"
        ? [["12"], ["12"], ["10"]]
        : [
            ["60", "10"],
            ["70", "8"],
            ["80", "6"],
            ["80", "6"],
          ];
  function draw() {
    if (!rows) return;
    const add = catalog.querySelector("[data-add]");
    if (add) {
      const empty = values.length === 0;
      add.innerHTML =
        icon("plus") + (empty ? "Добавить первый подход" : "Добавить подход");
      catalog.querySelector(".legend").hidden = empty;
      catalog.querySelector("#set-tip").textContent = empty
        ? "Пока нет подходов"
        : "Новый подход копирует значения последнего";
    }
    rows.innerHTML = values.map((v, i) => row(i + 1, v.length === 2)).join("");
    Array.from(rows.children).forEach((el, i) =>
      el.querySelectorAll("input").forEach((input, j) => {
        input.value = values[i][j];
        input.oninput = () => {
          values[i][j] = input.value;
        };
      }),
    );
    if (attempted) validateFields();
  }
  draw();
  const focusHeading =
    phone?.querySelector("h1") ?? catalog.querySelector("h1");
  if (previousScreen && focusHeading) {
    const from = returnTargets.get(route);
    const target =
      from?.destination === previousScreen
        ? [...phone.querySelectorAll("a")].find(
            (a) =>
              a.hash === "#" + previousScreen &&
              a.closest("[data-date]")?.dataset.date === from.date &&
              a.textContent === from.text &&
              a.ariaLabel === from.label,
          )
        : null;
    focusHeading.tabIndex = -1;
    (target ?? focusHeading).focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest" });
  }
  previousScreen = route;
  catalog.onclick = (e) => {
    const link = e.target.closest("a");
    if (link) {
      selectedExercise = null;
      if (phone?.contains(link)) {
        const destination = link.hash.slice(1);
        if (
          !link.hasAttribute("data-back") &&
          !link.closest(".row")?.querySelector(".compact-heading")
        ) {
          returnTargets.set(key, {
            destination,
            date: link.closest("[data-date]")?.dataset.date,
            text: link.textContent,
            label: link.ariaLabel,
          });
        }
        if (link.matches(".item,.exercise-card")) {
          selectedExercise = {
            destination,
            title: link.querySelector("b,strong").textContent,
            meta:
              link
                .querySelector("small")
                ?.textContent.split(" · ")
                .slice(0, 2)
                .join(" · ") ?? "",
          };
        }
      }
      return;
    }
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.group) {
      for (const option of catalog.querySelectorAll("[data-group]"))
        option.setAttribute("aria-pressed", String(option === b));
      for (const section of catalog.querySelectorAll("[data-scale]"))
        section.hidden = section.dataset.scale !== b.dataset.group;
    }
    if (b.hasAttribute("data-clear")) {
      const search = catalog.querySelector("input[type=search]");
      search.value = "";
      catalog.querySelector(".filter").click();
      search.focus();
    }
    if (b.hasAttribute("data-retry")) {
      state.value = "ready";
      updateState();
      phone.querySelector("input[type=search], [data-week]").focus();
      return;
    }
    if (b.dataset.width) {
      width = Number(b.dataset.width);
      phone.style.width = width + "px";
      document
        .querySelectorAll("[data-width]")
        .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    }
    if (b.dataset.week) {
      offset += Number(b.dataset.week);
      state.value = "ready";
      updateState();
    }
    if (b.matches(".filter")) {
      const on = b.getAttribute("aria-pressed") === "true";
      b.parentElement
        .querySelectorAll("button")
        .forEach((x) => x.setAttribute("aria-pressed", "false"));
      b.setAttribute(
        "aria-pressed",
        String(!on || !!document.querySelector("#results")),
      );
      filter();
    }
    if (b.hasAttribute("data-reset")) {
      values = [["60", "10"], ["61,25", "8"], ["12"]];
      draw();
    }
    if (b.hasAttribute("data-add")) {
      values.push([
        ...(values.at(-1) ?? (key === "bodyweight" ? [""] : ["", ""])),
      ]);
      draw();
      rows.lastElementChild.querySelector("input").focus();
    }
    if (b.hasAttribute("data-remove")) {
      const index = Array.from(rows.children).indexOf(b.parentElement);
      values.splice(index, 1);
      draw();
      (
        rows.children[index]?.querySelector("button") ??
        catalog.querySelector("[data-add],[data-reset]")
      ).focus();
    }
  };
}
window.addEventListener("hashchange", render);
render();
