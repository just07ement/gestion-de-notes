import { escapeHtml, formatDate } from "./utils.js";

export function cacheElements() {
  return {
    form: document.querySelector("[data-note-form]"),
    formFeedback: document.querySelector("[data-form-feedback]"),
    notesGrid: document.querySelector("[data-notes-grid]"),
    searchInput: document.querySelector("[data-search-input]"),
    sortSelect: document.querySelector("[data-sort-select]"),
    categoryList: document.querySelector("[data-category-list]"),
    notesHeading: document.querySelector("[data-notes-heading]"),
    summaryTitle: document.querySelector("[data-summary-title]"),
    summaryText: document.querySelector("[data-summary-text]"),
    notesCount: document.querySelector('[data-stat="notes-count"]'),
    categoriesCount: document.querySelector('[data-stat="categories-count"]'),
    favoritesCount: document.querySelector('[data-stat="favorites-count"]')
  };
}

export function bindForm(form, onSubmit) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);

    onSubmit({
      title: formData.get("title") || "",
      category: formData.get("category") || "",
      content: formData.get("content") || "",
      tags: formData.get("tags") || "",
      favorite: formData.get("favorite") === "on"
    });
  });
}

export function bindDeleteActions(notesGrid, onDelete) {
  notesGrid.addEventListener("click", (event) => {
    const deleteButton = event.target.closest("[data-delete-id]");

    if (deleteButton) {
      onDelete(deleteButton.dataset.deleteId);
    }
  });
}

export function bindSearch(searchInput, onSearch) {
  searchInput.addEventListener("input", (event) => {
    onSearch(event.target.value.trim());
  });
}

export function bindSort(sortSelect, onSort) {
  sortSelect.addEventListener("change", (event) => {
    onSort(event.target.value);
  });
}

export function bindCategoryFilters(categoryList, onFilter) {
  categoryList.addEventListener("click", (event) => {
    const menuItem = event.target.closest("[data-category-filter]");

    if (menuItem) {
      onFilter(menuItem.dataset.categoryFilter);
    }
  });
}

export function renderAll({ elements, notes, summary, filters }) {
  renderNotes(elements.notesGrid, notes);
  renderCategories(elements.categoryList, summary, filters.category);
  renderSummary(elements, summary, filters.category, notes.length);
}

function renderNotes(notesGrid, notes) {
  if (notes.length === 0) {
    notesGrid.innerHTML = `
      <article class="empty-state">
        <h3>Aucune note trouvee</h3>
        <p>Ajoute une note ou modifie les filtres pour voir un resultat.</p>
      </article>
    `;
    return;
  }

  notesGrid.innerHTML = notes
    .map((note, index) => {
      const tagsMarkup = note.tags.length
        ? `
          <div class="note-tags">
            ${note.tags.map((tag) => `<span class="tag">#${escapeHtml(tag)}</span>`).join("")}
          </div>
        `
        : "";

      return `
        <article class="note-card ${index === 0 ? "featured" : ""}">
          <div class="note-card-header">
            <div class="note-meta">
              <span class="badge">${escapeHtml(note.category)}</span>
              <time datetime="${escapeHtml(note.createdAt)}">${formatDate(note.createdAt)}</time>
            </div>
            <div class="note-card-actions">
              <button
                type="button"
                class="icon-button"
                data-delete-id="${escapeHtml(note.id)}"
                aria-label="Supprimer la note ${escapeHtml(note.title)}"
              >
                Supprimer
              </button>
            </div>
          </div>
          <h3>${escapeHtml(note.title)}${note.favorite ? " ★" : ""}</h3>
          <p>${escapeHtml(note.content)}</p>
          ${tagsMarkup}
        </article>
      `;
    })
    .join("");
}

function renderCategories(categoryList, summary, activeCategory) {
  const categoryItems = summary.categories
    .map(
      (category) => `
        <li class="menu-item ${activeCategory === category.name ? "active" : ""}" data-category-filter="${escapeHtml(category.name)}">
          ${escapeHtml(category.name)} <span>${category.count}</span>
        </li>
      `
    )
    .join("");

  categoryList.innerHTML = `
    <li class="menu-item ${activeCategory === "all" ? "active" : ""}" data-category-filter="all">
      Toutes les notes <span>${summary.totalNotes}</span>
    </li>
    <li class="menu-item ${activeCategory === "favorites" ? "active" : ""}" data-category-filter="favorites">
      Favoris <span>${summary.favoritesCount}</span>
    </li>
    ${categoryItems}
  `;
}

function renderSummary(elements, summary, activeCategory, visibleCount) {
  elements.notesCount.textContent = String(summary.totalNotes);
  elements.categoriesCount.textContent = String(summary.totalCategories);
  elements.favoritesCount.textContent = String(summary.favoritesCount);

  elements.notesHeading.textContent =
    activeCategory === "all"
      ? `Dernieres notes (${visibleCount})`
      : `Notes filtrees (${visibleCount})`;

  if (summary.totalNotes === 0) {
    elements.summaryTitle.textContent = "Aucune note pour le moment";
    elements.summaryText.textContent = "Cree ta premiere note pour commencer a organiser tes idees.";
    return;
  }

  elements.summaryTitle.textContent = `${summary.totalNotes} note${summary.totalNotes > 1 ? "s" : ""} enregistree${summary.totalNotes > 1 ? "s" : ""}`;
  elements.summaryText.textContent = summary.latestNoteDate
    ? `Dernier ajout le ${summary.latestNoteDate}. ${summary.favoritesCount} note${summary.favoritesCount > 1 ? "s" : ""} favorite${summary.favoritesCount > 1 ? "s" : ""}.`
    : "Commence par creer une note.";
}
