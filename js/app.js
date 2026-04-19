import { addNote, createNote, deleteNote, getVisibleNotes, summarizeNotes } from "./modules/notes.js";
import { loadNotes, saveNotes } from "./modules/storage.js";
import {
  bindCategoryFilters,
  bindDeleteActions,
  bindForm,
  bindSearch,
  bindSort,
  cacheElements,
  renderAll
} from "./modules/ui.js";

const state = {
  notes: loadNotes(),
  filters: {
    query: "",
    sortBy: "recent",
    category: "all"
  }
};

const elements = cacheElements();

function refreshUI() {
  const visibleNotes = getVisibleNotes(state.notes, state.filters);
  const summary = summarizeNotes(state.notes);

  renderAll({
    elements,
    notes: visibleNotes,
    summary,
    filters: state.filters
  });
}

function setFeedback(message, type = "") {
  elements.formFeedback.textContent = message;
  elements.formFeedback.className = `form-feedback full-width${type ? ` ${type}` : ""}`;
}

function persistAndRefresh(message) {
  saveNotes(state.notes);
  refreshUI();
  setFeedback(message, "success");
}

bindForm(elements.form, (formData) => {
  try {
    const note = createNote(formData);
    state.notes = addNote(state.notes, note);
    elements.form.reset();
    persistAndRefresh("Note enregistree avec succes.");
  } catch (error) {
    setFeedback(error.message, "error");
  }
});

bindDeleteActions(elements.notesGrid, (noteId) => {
  state.notes = deleteNote(state.notes, noteId);
  persistAndRefresh("Note supprimee.");
});

bindSearch(elements.searchInput, (query) => {
  state.filters.query = query;
  refreshUI();
});

bindSort(elements.sortSelect, (sortBy) => {
  state.filters.sortBy = sortBy;
  refreshUI();
});

bindCategoryFilters(elements.categoryList, (category) => {
  state.filters.category = category;
  refreshUI();
});

elements.form.addEventListener("reset", () => {
  setFeedback("");
});

refreshUI();
