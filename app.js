const STORAGE_KEY = "daily-ranked-v1";

const state = {
  completed: loadData(),
  viewDate: new Date()
};


const $ = (id) => document.getElementById(id);


function localDateKey(date = new Date()) {

  const y = date.getFullYear();

  const m = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const d = String(
    date.getDate()
  ).padStart(2, "0");

  return `${y}-${m}-${d}`;
}


function parseKey(key) {

  const [y, m, d] =
    key.split("-").map(Number);

  return new Date(y, m - 1, d);
}


function loadData() {

  try {

    return JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    ) || {};

  } catch {

    return {};

  }

}


function saveData() {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(state.completed)
  );

}


function isDone(date) {

  return !!state.completed[
    localDateKey(date)
  ];

}


function formatDate(date) {

  return new Intl.DateTimeFormat(
    "en-US",
    {
      day: "2-digit",
      month: "long",
      year: "numeric"
    }
  )
  .format(date)
  .toUpperCase();

}


function monthTitle(date) {

  return new Intl.DateTimeFormat(
    "en-US",
    {
      month: "long",
      year: "numeric"
    }
  )
  .format(date)
  .toUpperCase();

}


function calculateCurrentStreak() {

  const cursor = new Date();

  cursor.setHours(
    0,
    0,
    0,
    0
  );


  if (!isDone(cursor)) {

    cursor.setDate(
      cursor.getDate() - 1
    );

  }


  let streak = 0;


  while (isDone(cursor)) {

    streak++;

    cursor.setDate(
      cursor.getDate() - 1
    );

  }


  return streak;

}


function calculateBestStreak() {

  const keys = Object.keys(
    state.completed
  )
  .filter(
    k => state.completed[k]
  )
  .sort();


  let best = 0;
  let run = 0;
  let previous = null;


  for (const key of keys) {

    const current =
      parseKey(key);


    if (previous) {

      const diff =
        Math.round(
          (current - previous)
          / 86400000
        );


      run =
        diff === 1
          ? run + 1
          : 1;

    } else {

      run = 1;

    }


    best = Math.max(
      best,
      run
    );

    previous = current;

  }


  return best;

}


function toggleToday() {

  const today = new Date();

  const key =
    localDateKey(today);


  if (state.completed[key]) {

    delete state.completed[key];

  } else {

    state.completed[key] = true;

  }


  saveData();

  render();

}


function renderHero() {

  const today = new Date();

  const done =
    isDone(today);


  $("todayLabel").textContent =
    formatDate(today);


  $("gameCount").textContent =
    done ? "3" : "0";


  $("progressLabel").textContent =
    done
      ? "DAILY TARGET COMPLETE"
      : "RANKED GAMES REQUIRED";


  $("currentStreak").textContent =
    calculateCurrentStreak();


  $("bestStreak").textContent =
    calculateBestStreak();


  $("statusDot")
    .classList
    .toggle(
      "done",
      done
    );


  $("completeButton")
    .classList
    .toggle(
      "done",
      done
    );


  $("buttonText").textContent =
    done
      ? "MARK INCOMPLETE"
      : "MARK COMPLETE";

}


function renderCalendar() {

  const date =
    state.viewDate;


  const year =
    date.getFullYear();


  const month =
    date.getMonth();


  const firstDay =
    new Date(
      year,
      month,
      1
    );


  const daysInMonth =
    new Date(
      year,
      month + 1,
      0
    ).getDate();


  $("monthTitle").textContent =
    monthTitle(date);


  const calendar =
    $("calendar");


  calendar.innerHTML = "";


  // Monday = 0

  const offset =
    (firstDay.getDay() + 6) % 7;


  for (
    let i = 0;
    i < offset;
    i++
  ) {

    const empty =
      document.createElement(
        "div"
      );

    empty.className =
      "day empty";

    calendar.appendChild(
      empty
    );

  }


  const today =
    new Date();

  today.setHours(
    0,
    0,
    0,
    0
  );


  for (
    let dayNumber = 1;
    dayNumber <= daysInMonth;
    dayNumber++
  ) {

    const day =
      new Date(
        year,
        month,
        dayNumber
      );


    day.setHours(
      0,
      0,
      0,
      0
    );


    const button =
      document.createElement(
        "button"
      );


    button.className =
      "day";


    button.textContent =
      dayNumber;


    if (isDone(day)) {

      button.classList.add(
        "done"
      );

    }


    if (
      day.getTime()
      === today.getTime()
    ) {

      button.classList.add(
        "today"
      );

    }


    if (day > today) {

      button.classList.add(
        "future"
      );

    }


    button.addEventListener(
      "click",
      () => {

        if (day > today) {
          return;
        }


        const key =
          localDateKey(day);


        if (
          state.completed[key]
        ) {

          delete state.completed[key];

        } else {

          state.completed[key] =
            true;

        }


        saveData();

        render();

      }
    );


    calendar.appendChild(
      button
    );

  }

}


function render() {

  renderHero();

  renderCalendar();

}


$("completeButton")
  .addEventListener(
    "click",
    toggleToday
  );


$("prevMonth")
  .addEventListener(
    "click",
    () => {

      state.viewDate =
        new Date(
          state.viewDate.getFullYear(),
          state.viewDate.getMonth() - 1,
          1
        );

      renderCalendar();

    }
  );


$("nextMonth")
  .addEventListener(
    "click",
    () => {

      const next =
        new Date(
          state.viewDate.getFullYear(),
          state.viewDate.getMonth() + 1,
          1
        );


      const now =
        new Date();


      if (
        next.getFullYear()
          > now.getFullYear()
        ||
        (
          next.getFullYear()
            === now.getFullYear()
          &&
          next.getMonth()
            > now.getMonth()
        )
      ) {

        return;

      }


      state.viewDate =
        next;

      renderCalendar();

    }
  );


$("settingsButton")
  .addEventListener(
    "click",
    () =>
      $("settingsModal")
        .hidden = false
  );


$("closeSettings")
  .addEventListener(
    "click",
    () =>
      $("settingsModal")
        .hidden = true
  );


$("settingsModal")
  .addEventListener(
    "click",
    (e) => {

      if (
        e.target
        === $("settingsModal")
      ) {

        $("settingsModal")
          .hidden = true;

      }

    }
  );


$("exportButton")
  .addEventListener(
    "click",
    () => {

      const blob =
        new Blob(
          [
            JSON.stringify(
              {
                app: "daily-ranked",
                version: 1,
                completed:
                  state.completed
              },
              null,
              2
            )
          ],
          {
            type:
              "application/json"
          }
        );


      const url =
        URL.createObjectURL(
          blob
        );


      const a =
        document.createElement(
          "a"
        );


      a.href = url;

      a.download =
        "daily-ranked-backup.json";


      a.click();


      URL.revokeObjectURL(
        url
      );

    }
  );


$("resetButton")
  .addEventListener(
    "click",
    () => {

      if (
        !confirm(
          "Удалить весь прогресс?"
        )
      ) {

        return;

      }


      state.completed = {};

      saveData();

      $("settingsModal")
        .hidden = true;

      render();

    }
  );


if (
  "serviceWorker"
  in navigator
) {

  window.addEventListener(
    "load",
    () => {

      navigator.serviceWorker
        .register(
          "./service-worker.js"
        )
        .catch(
          () => {}
        );

    }
  );

}


render();
