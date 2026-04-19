import { formatDate, normalizeText, parseTags } from "./utils.js";

export function createNote({ title, category, content, tags, favorite }) {
  const safeTitle = title.trim();
  const safeCategory = category.trim();
  const safeContent = content.trim();

  if (!safeTitle || !safeCategory || !safeContent) {
    throw new Error("Titre, categorie et contenu sont obligatoires.");
  }

  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    title: safeTitle,
    category: safeCategory,
    content: safeContent,
    tags: parseTags(tags),
    favorite: Boolean(favorite),
    createdAt: now,
    updatedAt: now
  };
}

export function addNote(notes, note) {
  return [note, ...notes];
}

export function deleteNote(notes, noteId) {
  return notes.filter((note) => note.id !== noteId);
}

export function getVisibleNotes(notes, filters) {
  const normalizedQuery = normalizeText(filters.query);

  const filteredNotes = notes.filter((note) => {
    const matchesCategory =
      filters.category === "all" ||
      (filters.category === "favorites" && note.favorite) ||
      normalizeText(note.category) === normalizeText(filters.category);

    if (!matchesCategory) {
      return false;
    }

    const haystack = [
      note.title,
      note.category,
      note.content,
      ...(note.tags || [])
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  return filteredNotes.sort((firstNote, secondNote) => {
    if (filters.sortBy === "oldest") {
      return new Date(firstNote.createdAt) - new Date(secondNote.createdAt);
    }

    if (filters.sortBy === "alphabetical") {
      return firstNote.title.localeCompare(secondNote.title, "fr");
    }

    return new Date(secondNote.createdAt) - new Date(firstNote.createdAt);
  });
}

export function summarizeNotes(notes) {
  const categoriesMap = new Map();
  let favoritesCount = 0;

  notes.forEach((note) => {
    const categoryName = note.category.trim();
    categoriesMap.set(categoryName, (categoriesMap.get(categoryName) || 0) + 1);

    if (note.favorite) {
      favoritesCount += 1;
    }
  });

  const categories = Array.from(categoriesMap.entries())
    .sort((firstEntry, secondEntry) => secondEntry[1] - firstEntry[1])
    .map(([name, count]) => ({ name, count }));

  return {
    totalNotes: notes.length,
    totalCategories: categories.length,
    favoritesCount,
    categories,
    latestNoteDate: notes.length > 0 ? formatDate(notes[0].createdAt) : null
  };
}
