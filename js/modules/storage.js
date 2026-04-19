const STORAGE_KEY = "noteflow.notes.v1";

export function loadNotes() {
  try {
    const rawNotes = localStorage.getItem(STORAGE_KEY);

    if (!rawNotes) {
      return [];
    }

    const parsedNotes = JSON.parse(rawNotes);
    return Array.isArray(parsedNotes) ? parsedNotes : [];
  } catch (error) {
    console.error("Impossible de charger les notes :", error);
    return [];
  }
}

export function saveNotes(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}
