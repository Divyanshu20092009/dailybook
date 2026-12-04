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
const statsView = document.querySelector('.stats-view');
const statsItem = document.querySelector('.stats-button').parentElement;
const stats = document.querySelector('.stats');
const statsNote = document.querySelector('.stats-note');
const entryTotal = document.querySelector('.total-entries');
const wordTotal = document.querySelector('.total-words');
const currentStreak = document.querySelector('.current-streak');
const longestStreak = document.querySelector('.longest-streak');
const backupView = document.querySelector('.backups-view');
const backupItem = document.querySelector('.backups-button').parentElement;
const exportButton = document.querySelector('.export-backup');
const importButton = document.querySelector('.import-backup');
const backupFile = document.querySelector('.backup-file');
const backupNote = document.querySelector('.backup-note');
const settingsview = document.querySelector('.settings-view');
const settingsItem = document.querySelector('.settings-button').parentElement;
const themeSelect = document.querySelector('.theme');
const settingsNote = document.querySelector('.setting-note');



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


 function validateEntries(entries) {
  if (!entries || typeof entries !== 'object' || Array.isArray(entries)) {
    throw new Error('Invalid saved data');
  }
  for (const [key, entry] of Object.entries(entries)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || getDateKey(new Date(key + 'T00:00:00')) !== key) {
  throw new Error('Invalid journal date');
}
    if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
        typeof entry.title !== 'string' || typeof entry.body !== 'string') {
      throw new Error('Invalid saved entry');
    }
  }
  return entries;
}

function readEntries() {
  const data = localStorage.getItem('daybook-entries');
  return validateEntries(data === null ? {} : JSON.parse(data));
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

function countWords(text) {
  text = text.trim();
  return text ? text.split(/\s+/).length : 0;
}

function updateWordCount() {
  const count = countWords(writing.value);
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

function finishEditing() {
  clearTimeout(saveTimer);
  return !changed || saveEntry();
}

function changeDate(key) {
  if (!finishEditing()) {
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
  statsView.hidden = view !== 'stats';
  backupView.hidden = view !== 'backups';
  settingsview.hidden = view !== 'settings';
  if (backupView.hidden) backupFile.value = '';
  todayItem.classList.toggle('active', view === 'journal' && selectedDate === dateKey);
  calendarItem.classList.toggle('active', view === 'calendar');
  entriesItem.classList.toggle('active', view === 'entries');
  statsItem.ariaCurrent = view === 'stats' ? 'page' : null;
  backupItem.ariaCurrent = view === 'backups' ? 'page' : null;
  settingsItem.ariaCurrent = view === 'settings' ? 'page' : null;
  todayItem.ariaCurrent = todayItem.classList.contains('active') ? 'page' : null;
  calendarItem.ariaCurrent = view === 'calendar' ? 'page' : null;
  entriesItem.ariaCurrent = view === 'entries' ? 'page' : null;
  statsItem.classList.toggle('active', view === 'stats');
  backupItem.classList.toggle('active', view === 'backups');
  settingsItem.classList.toggle('active', view === 'settings');
}

function showCalendar() {
  if (!finishEditing()) return;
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
  if (!finishEditing()) return;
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

function showStats() {
  if (!finishEditing()) return;
  showView('stats');
  renderStats();
}

function renderStats() {
  stats.hidden = true;
  statsNote.textContent = '';
  try {
    const entries = readEntries();
    const dates = Object.keys(entries).sort();
    let words = 0;
    let streak = 0;
    let longest = 0;
    let lastDate = '';
    for (const key of dates) {
      const entry = entries[key];
      const day = new Date(key + 'T00:00:00');
      words += countWords(entry.body);
      if (key > dateKey || !(entry.title.trim() || entry.body.trim())) continue;
      day.setDate(day.getDate() - 1 );
      streak = lastDate === getDateKey(day) ? streak + 1 : 1;
      longest = Math.max(longest, streak);
      lastDate = key;
    }
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const current = lastDate === dateKey || lastDate === getDateKey(yesterday) ? streak : 0;
    entryTotal.textContent = dates.length.toLocaleString();
    wordTotal.textContent = words.toLocaleString();
    currentStreak.textContent = current + (current === 1 ? ' day' : ' days');
    longestStreak.textContent = longest + (longest === 1 ? ' day' : ' days');
    stats.hidden = false;
  } catch (error) {
    console.error(error);
    statsNote.textContent = 'saved statistics unavailable'; 
  }
}

function showBackups() {
  if (!finishEditing()) return;
  backupNote.textContent = '';
  showView('backups');
}

function exportBackup() {
  const link = document.createElement('a');
  try {
    const entries = readEntries();
    const blob = new Blob([JSON.stringify(entries, null, 2)], {type: 'application/json'});
    link.href = URL.createObjectURL(blob);
    link.download = 'daybook-backup-' + dateKey + '.json';
    document.body.append(link);
    link.click();
    backupNote.textContent = 'Backup download started.';
  } catch {
    backupNote.textContent = 'Could not export saved journals.';
  } finally {
    link.remove();
    if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
}

async function importBackup() {
  const file = backupFile.files[0];
  if (!file || backupFile.disabled) return;
  backupFile.disabled = true;
  importButton.disabled = true;
  backupNote.textContent = 'Reading backup...';
  let error = 'Could not read backup.';
  try {
    const text = await file.text();
    if (backupView.hidden || backupFile.files[0] !== file) return;
    error = 'Invalid backup file.';
    const imported = validateEntries(JSON.parse(text));
    if (!finishEditing()) {
      backupNote.textContent = 'Could not save current journal. Backup was not imported.';
      return;
    }
    error = 'Saved journals unavailable.';
    const entries = readEntries();
    let added = 0;
    let skipped = 0;
    for (const key of Object.keys(imported)) {
      if (Object.hasOwn(entries, key)) skipped++;
      else {
        entries[key] = imported[key];
        added++;
      }
    }
    if (added) {
      error = 'Could not import backup. Existing journals were not changed.';
      localStorage.setItem('daybook-entries', JSON.stringify(entries));
      updateDates(entries);
    }
    if (!added && !skipped) backupNote.textContent = 'The backup contains no journal entries.';
    else backupNote.textContent = 'Imported ' + added + (added === 1 ? ' entry.' : ' entries.') +
      ' Skipped ' + skipped + (skipped === 1 ? ' existing date.' : ' existing dates.');
  } catch {
    if (!backupView.hidden && backupFile.files[0] === file) backupNote.textContent = error;
  } finally {
    backupFile.value = '';
    backupFile.disabled = false;
    importButton.disabled = false;
  }
}

function applyTheme(theme) {
  theme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  themeSelect.value = theme;
}

function loadTheme() {
  try {
    applyTheme(localStorage.getItem('daybook-theme'));
  } catch {
    applyTheme('dark');
    settingsNote.textContent = 'Theme preference unavailable. Using Dark for this session';
  }
}


function showSettings() {
  if (!finishEditing()) return;
  showView('settings')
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
statsItem.firstElementChild.addEventListener('click', showStats);
backupItem.firstElementChild.addEventListener('click', showBackups);
settingsItem.firstElementChild.addEventListener('click', showSettings);
themeSelect.addEventListener('change',() => {
  applyTheme(themeSelect.value);
  try {
    localStorage.setItem('daybook-theme', themeSelect.value);
    settingsNote.textContent = 'theme saved';
  } catch {
    settingsNote.textContent = 'Theme applied for this session, but the preference could not be saved.';
  }
});


exportButton.addEventListener('click', exportBackup);
importButton.addEventListener('click', () => backupFile.click());
backupFile.addEventListener('change', importBackup);
search.addEventListener('input', renderEntries);
previousButton.addEventListener('click', () => {
  calendarMonth.setMonth(calendarMonth.getMonth() - 1);
  renderCalendar();
});
nextButton.addEventListener('click', () => {
  calendarMonth.setMonth(calendarMonth.getMonth() + 1);
  renderCalendar();
});
loadTheme();
loadEntry();