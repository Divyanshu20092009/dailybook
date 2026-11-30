const date = document.querySelector('.date');
const writing = document.querySelector('.writing');
const wordCount = document.querySelector('.word-count');
const title = document.querySelector('.title');
const saveStatus = document.querySelector('.save-status');
const saveButton = document.querySelector('.save');
const dateSelect = document.querySelector('.dates');
const heading = document.querySelector('h1');
const todayItem = document.querySelector('nav li');
const calendarItem = document.querySelector('.calendar-button').parentElement;
const header = document.querySelector('header');
const entry = document.querySelector('.entry');
const calendar = document.querySelector('.calendar');
const monthHeading = document.querySelector('.month');
const days = document.querySelector('.days');
const calendarNote = document.querySelector('.calendar-note');

const today = new Date();
const dateKey = today.getFullYear() + '-' +
  String(today.getMonth() + 1).padStart(2, '0') + '-' +
  String(today.getDate()).padStart(2, '0');
let selectedDate = dateKey;
let changed = false;
let saveTimer;
dateSelect.add(new Option('Today', dateKey));
date.textContent = today.toLocaleDateString('en-US', {dateStyle: 'full'});

function readEntries() {
  const data = localStorage.getItem('daybook-entries');
  const entries = data === null ? {} : JSON.parse(data);
  if (!entries || typeof entries !== 'object' || Array.isArray(entries)) {
    throw new Error('Invalid saved data');
  }
  for (const entry of Object.values(entries)) {
    if (!entry || typeof entry.title !== 'string' || typeof entry.body !== 'string') {
      throw new Error('Invalid saved entry');
    }
  }
  return entries;
}

function loadEntry(key = selectedDate) {
  try {
    const entries = readEntries();
    const entry = entries[key];
    title.value = entry ? entry.title : '';
    writing.value = entry ? entry.body : '';
    selectedDate = key;
    changed = false;
    updateWordCount();
    showDate();
    saveStatus.textContent = entry ? 'Saved locally' : 'Not saved yet';
    updateDates(entries);
    return true;
  } catch {
    dateSelect.value = selectedDate;
    saveStatus.textContent = 'Saved data unavailable';
    return false;
  }
}

function showDate() {
  date.textContent = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {dateStyle: 'full'});
  heading.textContent = selectedDate === dateKey ? "Today's Journal" : 'Journal Entry';
  showView(false);
}

function updateWordCount() {
  const text = writing.value.trim();
  const count = text ? text.split(/\s+/).length : 0;
  wordCount.textContent = count + (count === 1 ? ' word' : ' words');
}

function saveEntry() {
  clearTimeout(saveTimer);
  try {
    const entries = readEntries();
    const isNew = !entries[selectedDate];
    entries[selectedDate] = {title: title.value, body: writing.value};
    localStorage.setItem('daybook-entries', JSON.stringify(entries));
    changed = false;
    saveStatus.textContent = 'Saved locally';
    if (isNew) updateDates(entries);
    return true;
  } catch {
    saveStatus.textContent = 'Could not save';
    return false;
  }
}

function updateDates(entries) {
  dateSelect.replaceChildren(new Option('Today', dateKey));
  for (const key of Object.keys(entries).sort().reverse()) {
    if (key !== dateKey) {
      const label = new Date(key + 'T00:00:00').toLocaleDateString('en-US', {dateStyle: 'long'});
      dateSelect.add(new Option(label, key));
    }
  }
  dateSelect.value = selectedDate;
}

function scheduleSave() {
  changed = true;
  saveStatus.textContent = 'Unsaved changes';
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveEntry, 900);
}

function changeDate(key) {
  clearTimeout(saveTimer);
  if (changed && !saveEntry()) {
    dateSelect.value = selectedDate;
    return false;
  }
  return loadEntry(key);
}

function showView(isCalendar) {
  header.hidden = isCalendar;
  entry.hidden = isCalendar;
  calendar.hidden = !isCalendar;
  todayItem.classList.toggle('active', !isCalendar && selectedDate === dateKey);
  calendarItem.classList.toggle('active', isCalendar);
  todayItem.ariaCurrent = todayItem.classList.contains('active') ? 'page' : null;
  calendarItem.ariaCurrent = isCalendar ? 'page' : null;
}

function showCalendar() {
  clearTimeout(saveTimer);
  if (changed && !saveEntry()) return;
  showView(true);
  monthHeading.textContent = today.toLocaleDateString('en-US', {month: 'long', year: 'numeric'});
  days.replaceChildren();
  try {
    const entries = readEntries();
    const year = today.getFullYear();
    const month = today.getMonth();
    const first = new Date(year, month, 1).getDay();
    const count = new Date(year, month + 1, 0).getDate();
    for (let index = 0; index < first + count; index++) {
      const cell = document.createElement('span');
      if (index >= first) {
        const day = index - first + 1;
        const key = dateKey.slice(0, 8) + String(day).padStart(2, '0');
        cell.textContent = day;
        cell.classList.toggle('saved', Boolean(entries[key]));
        cell.classList.toggle('today-date', key === dateKey);
        if (key === dateKey) cell.setAttribute('aria-current', 'date');
      }
      days.append(cell);
    }
    calendarNote.textContent = 'Mint marks a saved entry. A border marks today.';
  } catch {
    calendarNote.textContent = 'Saved dates unavailable';
  }
}

title.addEventListener('input', scheduleSave);
writing.addEventListener('input', () => {
  updateWordCount();
  scheduleSave();
});
saveButton.addEventListener('click', saveEntry);
dateSelect.addEventListener('change', () => changeDate(dateSelect.value));
todayItem.firstElementChild.addEventListener('click', () => {
  if (!changeDate(dateKey)) showView(false);
});
calendarItem.firstElementChild.addEventListener('click', showCalendar);
loadEntry();
