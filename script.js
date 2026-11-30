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
const previousButton = document.querySelector('.previous');
const nextButton = document.querySelector('.next');
const entriesView = document.querySelector('.entries-view');
const entriesItem = document.querySelector('.entries-button').parentElement;
const search = document.querySelector('.search');
const entryList = document.querySelector('.entry-list');
const entryNote = document.querySelector('.entry-note');

const today = new Date();
const dateKey = getDateKey(today);
let calendarMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedDate = dateKey;
let changed = false;
let saveTimer;
dateSelect.add(new Option('Today', dateKey));
date.textContent = today.toLocaleDateString('en-US', {dateStyle: 'full'});

function getDateKey(date) {
  return date.getFullYear() + '-' +
  String(date.getMonth() + 1).padStart(2, '0') + '-' +
  String(date.getDate()).padStart(2, '0');
}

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
  showView('journal');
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
  const dates = Object.keys(entries);
  if (selectedDate !== dateKey && !entries[selectedDate]) dates.push(selectedDate);
  for (const key of dates.sort().reverse()) {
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

  function showView(view) {
  header.hidden = view !== 'journal';
  entry.hidden = view !== 'journal';
  calendar.hidden = view !== 'calendar';
  entriesView.hidden = view !== 'entries';
  todayItem.classList.toggle('active', view === 'journal' && selectedDate === dateKey);
  calendarItem.classList.toggle('active', view === 'calendar');
  entriesItem.classList.toggle('active', view === 'entries');
  todayItem.ariaCurrent = todayItem.classList.contains('active') ? 'page' : null;
  calendarItem.ariaCurrent = view === 'calendar' ? 'page' : null;
  entriesItem.ariaCurrent = view === 'entries' ? 'page' : null;
}

function showCalendar() {
  clearTimeout(saveTimer);
  if (changed && !saveEntry()) return;
  showView('calendar');
   renderCalendar();
}
function renderCalendar() { 
  monthHeading.textContent = calendarMonth.toLocaleDateString('en-US', {month: 'long', year: 'numeric'});
  days.replaceChildren();
  try {
    const entries = readEntries();
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const first = new Date(year, month, 1).getDay();
    const count = new Date(year, month + 1, 0).getDate();
    for (let index = 0; index < first + count; index++) {
      const cell = document.createElement(index < first ? 'span' : 'button');
      if (index >= first) {
        const day = index - first + 1;
        const dayDate = new Date(year, month, day);
        const key = getDateKey(dayDate);
        const label = dayDate.toLocaleDateString('en-US', {dateStyle: 'long'});
        cell.type = 'button'
        cell.setAttribute('aria-label', label + (entries[key] ? ', saved entry' : ''));
        cell.textContent = day;
        cell.classList.toggle('saved', Boolean(entries[key]));
        cell.classList.toggle('today-date', key === dateKey);
        if (key === dateKey) cell.setAttribute('aria-current', 'date');
        cell.addEventListener('click', () => {
          if (!changeDate(key)) calendarNote.textContent = saveStatus.textContent;
        });
      }
      days.append(cell);
    }
    calendarNote.textContent = 'Mint marks a saved entry. A border marks today.';
  } catch(error) {
    console.error(error);
    calendarNote.textContent = 'Saved dates unavailable';
  }
}

function showEntries() {
  clearTimeout(saveTimer);
  if (changed && !saveEntry()) return;
  showView('entries');
  renderEntries();
}

function renderEntries() {
  entryList.replaceChildren();
  entryNote.textContent = '';
  try {
    const entries = readEntries();
    const query = search.value.trim().toLowerCase();
    const dates = Object.keys(entries).sort().reverse();

    for (const key of dates) {
      const entry = entries[key];
      if (!entry.title.toLowerCase().includes(query) && !entry.body.toLowerCase().includes(query)) continue;
      const row = document.createElement('button');
      row.type = 'button';

      const dateLabel = document.createElement('span');
      dateLabel.className = 'entry-date';
      dateLabel.textContent = new Date(key + 'T00:00:00').toLocaleDateString('en-US', {dateStyle: 'long'});

      const name = document.createElement('strong');
      name.textContent = entry.title.trim() || 'Untitled entry';
      row.append(dateLabel, name);
      if (entry.body) {
        const preview = document.createElement('span');
        preview.className = 'entry-preview';
        preview.textContent = entry.body;
        row.append(preview);
      }
      row.setAttribute('aria-label', dateLabel.textContent + ': ' + name.textContent);
row.addEventListener('click', () => {
  if (!changeDate(key)) entryNote.textContent = saveStatus.textContent;
});
      entryList.append(row);
    }

    if (!dates.length) entryNote.textContent = 'No journal entries yet.';
    else if (!entryList.children.length) entryNote.textContent = 'No matching entries.';
  } catch {
    entryNote.textContent = 'Saved entries unavailable.';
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
  if (!changeDate(dateKey)) showView('journal');
});
calendarItem.firstElementChild.addEventListener('click', showCalendar);
entriesItem.firstElementChild.addEventListener('click', showEntries);
search.addEventListener('input', renderEntries);
previousButton.addEventListener('click', () => {
  calendarMonth.setMonth(calendarMonth.getMonth() - 1);
  renderCalendar();
});
nextButton.addEventListener('click', () => {
  calendarMonth.setMonth(calendarMonth.getMonth() + 1);
  renderCalendar();
});
loadEntry();
