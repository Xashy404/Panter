import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { NotesStore } from "./notes-store.mjs";

const elements = {
  body: document.querySelector("#note-body"),
  characterCount: document.querySelector("#character-count"),
  closeDrawer: document.querySelector("#close-drawer"),
  drawer: document.querySelector("#notes-drawer"),
  drawerBackdrop: document.querySelector("#drawer-backdrop"),
  format: document.querySelector("#note-format"),
  newNote: document.querySelector("#new-note"),
  notesList: document.querySelector("#notes-list"),
  openDrawer: document.querySelector("#open-drawer"),
  save: document.querySelector("#save-note"),
  saveStatus: document.querySelector("#save-status"),
  storageInfo: document.querySelector("#storage-info"),
  title: document.querySelector("#note-title"),
  wordCount: document.querySelector("#word-count"),
};

const store = new NotesStore({
  filesystem: Filesystem,
  directory: Directory,
  encoding: Encoding.UTF8,
});

let activeNote = null;
let savedNotes = [];
let autosaveTimer = 0;
let saveQueue = Promise.resolve();
let revision = 0;
let dirty = false;

function makeNoteId() {
  return (
    globalThis.crypto?.randomUUID?.().replaceAll("-", "") ??
    `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
  );
}

function setStatus(message, state = "idle") {
  elements.saveStatus.textContent = message;
  elements.saveStatus.dataset.state = state;
}

function refreshCounts() {
  const content = elements.body.value;
  const trimmed = content.trim();
  const words = trimmed ? trimmed.split(/\s+/u).length : 0;
  elements.wordCount.textContent = `${words} kelime`;
  elements.characterCount.textContent = `${Array.from(content).length} karakter`;
}

function currentDraft() {
  if (!activeNote) {
    activeNote = {
      body: "",
      fileName: "",
      format: elements.format.value,
      id: makeNoteId(),
      title: "",
    };
  }
  return {
    ...activeNote,
    body: elements.body.value,
    format: elements.format.value,
    title: elements.title.value,
  };
}

function renderNoteList() {
  elements.notesList.replaceChildren();
  if (savedNotes.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-notes";
    empty.textContent = "Henüz kayıtlı not yok. Yeni bir not oluşturarak başlayın.";
    elements.notesList.append(empty);
    return;
  }

  for (const note of savedNotes) {
    const button = document.createElement("button");
    button.className = "note-item";
    button.type = "button";
    button.setAttribute("aria-current", String(activeNote?.fileName === note.fileName));

    const title = document.createElement("span");
    title.className = "note-item-title";
    title.textContent = note.title || "Adsız not";
    const detail = document.createElement("span");
    detail.className = "note-item-meta";
    detail.textContent = `${note.format.toUpperCase()} · ${note.body.length} karakter`;
    button.append(title, detail);
    button.addEventListener("click", () => void openNote(note));
    elements.notesList.append(button);
  }
}

function renderStorageStatus(result) {
  if (result.usedFallback) {
    elements.storageInfo.textContent =
      `Kayıt yeri: uygulama içi Data/Panter. Documents/Panter kullanılamadı: ${result.primaryError}`;
  } else {
    elements.storageInfo.textContent = "Kayıt yeri: Documents/Panter.";
  }
}

async function refreshNotes() {
  const result = await store.listNotes();
  savedNotes = result.value;
  renderStorageStatus(result);
  renderNoteList();
}

function closeDrawer() {
  elements.drawer.dataset.open = "false";
  elements.drawer.setAttribute("aria-hidden", "true");
  elements.openDrawer.setAttribute("aria-expanded", "false");
  elements.drawerBackdrop.hidden = true;
}

async function openDrawer() {
  elements.drawer.dataset.open = "true";
  elements.drawer.setAttribute("aria-hidden", "false");
  elements.openDrawer.setAttribute("aria-expanded", "true");
  elements.drawerBackdrop.hidden = false;
  try {
    if (dirty && !(await saveCurrentNote())) {
      return;
    }
    await refreshNotes();
  } catch (error) {
    elements.storageInfo.textContent = `Notlar okunamadı: ${error.message ?? error}`;
  }
  elements.closeDrawer.focus();
}

function showNote(note) {
  activeNote = { ...note };
  elements.title.value = note.title;
  elements.body.value = note.body;
  elements.format.value = note.format;
  refreshCounts();
  setStatus("Kaydedildi", "saved");
  renderNoteList();
}

async function openNote(note) {
  try {
    if (dirty && !(await saveCurrentNote())) {
      return;
    }
    const result = await store.listNotes();
    savedNotes = result.value;
    const selected = savedNotes.find((candidate) => candidate.fileName === note.fileName);
    if (!selected) {
      throw new Error("Not artık kayıtlı değil.");
    }
    showNote(selected);
    renderStorageStatus(result);
    closeDrawer();
    elements.body.focus();
  } catch (error) {
    setStatus(`Not açılamadı: ${error.message ?? error}`, "error");
  }
}

function scheduleAutosave() {
  revision += 1;
  dirty = true;
  refreshCounts();
  setStatus("Değişiklikler bekliyor…");
  window.clearTimeout(autosaveTimer);
  autosaveTimer = window.setTimeout(() => {
    void saveCurrentNote();
  }, 650);
}

async function saveCurrentNote() {
  window.clearTimeout(autosaveTimer);
  const snapshot = currentDraft();
  const savedRevision = revision;
  const task = saveQueue
    .catch(() => undefined)
    .then(() => store.saveNote(snapshot));
  saveQueue = task;

  try {
    const result = await task;
    if (activeNote?.id === snapshot.id) {
      activeNote = {
        ...snapshot,
        fileName: result.fileName,
      };
      if (revision !== savedRevision) {
        setStatus("Kaydedilen sürüm eski; yenisi bekliyor…");
      } else if (result.cleanupError) {
        setStatus(`Kaydedildi; eski dosya temizlenemedi: ${result.cleanupError}`, "error");
        dirty = false;
      } else {
        setStatus(result.usedFallback ? "Kaydedildi · uygulama içi yedek" : "Kaydedildi", "saved");
        dirty = false;
      }
      renderStorageStatus(result);
    }
    await refreshNotes();
    return true;
  } catch (error) {
    if (activeNote?.id === snapshot.id) {
      setStatus(`Kayıt başarısız: ${error.message ?? error}`, "error");
    }
    return false;
  }
}

async function createNote() {
  if (activeNote && dirty && !(await saveCurrentNote())) {
    return;
  }
  const note = {
    body: "",
    fileName: "",
    format: "md",
    id: makeNoteId(),
    title: "",
  };
  showNote(note);
  closeDrawer();
  elements.title.focus();
  await saveCurrentNote();
}

elements.title.addEventListener("input", scheduleAutosave);
elements.body.addEventListener("input", scheduleAutosave);
elements.format.addEventListener("change", scheduleAutosave);
elements.save.addEventListener("click", () => void saveCurrentNote());
elements.newNote.addEventListener("click", () => void createNote());
elements.openDrawer.addEventListener("click", () => void openDrawer());
elements.closeDrawer.addEventListener("click", closeDrawer);
elements.drawerBackdrop.addEventListener("click", closeDrawer);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeDrawer();
  }
});

async function initialize() {
  try {
    const result = await store.listNotes();
    savedNotes = result.value;
    renderStorageStatus(result);
    if (savedNotes.length > 0) {
      showNote(savedNotes[0]);
    } else {
      showNote({
        body: "",
        fileName: "",
        format: "md",
        id: makeNoteId(),
        title: "",
      });
      setStatus("Yeni not yazmaya başlayın");
    }
    renderNoteList();
  } catch (error) {
    showNote({
      body: "",
      fileName: "",
      format: "md",
      id: makeNoteId(),
      title: "",
    });
    setStatus(`Depolama açılamadı: ${error.message ?? error}`, "error");
    elements.storageInfo.textContent = "Depolama konumu kullanılamıyor.";
    renderNoteList();
  } finally {
    elements.title.disabled = false;
    elements.body.disabled = false;
    elements.format.disabled = false;
    elements.save.disabled = false;
    elements.newNote.disabled = false;
    elements.openDrawer.disabled = false;
  }
}

void initialize();
