const STORAGE_KEY = "jour32:v1";

const state = loadState();

const els = {
  addButton: document.querySelector("#addButton"),
  clearDoneButton: document.querySelector("#clearDoneButton"),
  completeButton: document.querySelector("#completeButton"),
  countLabel: document.querySelector("#countLabel"),
  drawButton: document.querySelector("#drawButton"),
  drawCard: document.querySelector("#drawCard"),
  duplicateNote: document.querySelector("#duplicateNote"),
  entryForm: document.querySelector("#entryForm"),
  exportButton: document.querySelector("#exportButton"),
  historyCountLabel: document.querySelector("#historyCountLabel"),
  historyList: document.querySelector("#historyList"),
  historyZone: document.querySelector("#historyZone"),
  ideaInput: document.querySelector("#ideaInput"),
  ideaList: document.querySelector("#ideaList"),
  ideaTemplate: document.querySelector("#ideaTemplate"),
  importButton: document.querySelector("#importButton"),
  importFile: document.querySelector("#importFile"),
  monthLabel: document.querySelector("#monthLabel"),
};

els.entryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addIdea();
});

els.ideaInput.addEventListener("input", updateDuplicateState);
els.drawButton.addEventListener("click", drawIdea);
els.completeButton.addEventListener("click", completeDraw);
els.clearDoneButton.addEventListener("click", toggleHistory);
els.exportButton.addEventListener("click", exportBackup);
els.importButton.addEventListener("click", () => els.importFile.click());
els.importFile.addEventListener("change", importBackup);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

render();

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored && Array.isArray(stored.items) && Array.isArray(stored.history)) {
      return {
        items: stored.items,
        history: stored.history,
        activeDraw: stored.activeDraw || null,
        showHistory: Boolean(stored.showHistory),
      };
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }

  return {
    items: [],
    history: [],
    activeDraw: null,
    showHistory: false,
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function addIdea() {
  const text = cleanText(els.ideaInput.value);
  if (!text) return;

  const duplicate = findDuplicate(text);
  if (duplicate?.kind === "exact") {
    updateDuplicateState();
    return;
  }

  state.items.unshift({
    id: createId(),
    text,
    createdAt: new Date().toISOString(),
  });

  els.ideaInput.value = "";
  saveState();
  render();
}

function drawIdea() {
  if (state.activeDraw || state.items.length === 0) return;

  const index = Math.floor(Math.random() * state.items.length);
  const item = state.items[index];
  state.activeDraw = {
    itemId: item.id,
    text: item.text,
    drawnAt: new Date().toISOString(),
  };

  saveState();
  render();
}

function completeDraw() {
  if (!state.activeDraw) return;

  const completed = state.activeDraw;
  state.items = state.items.filter((item) => item.id !== completed.itemId);
  state.history.unshift({
    id: completed.itemId,
    text: completed.text,
    drawnAt: completed.drawnAt,
    completedAt: new Date().toISOString(),
  });
  state.activeDraw = null;

  saveState();
  render();
}

function removeIdea(id) {
  if (state.activeDraw?.itemId === id) return;
  state.items = state.items.filter((item) => item.id !== id);
  saveState();
  render();
}

function toggleHistory() {
  state.showHistory = !state.showHistory;
  saveState();
  render();
}

function exportBackup() {
  const backup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    data: state,
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `32e-jour-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function importBackup(event) {
  const [file] = event.target.files;
  event.target.value = "";
  if (!file) return;

  try {
    const backup = JSON.parse(await file.text());
    const data = backup?.data || backup;
    if (!Array.isArray(data.items) || !Array.isArray(data.history)) {
      throw new Error("Invalid backup");
    }

    state.items = data.items;
    state.history = data.history;
    state.activeDraw = data.activeDraw || null;
    state.showHistory = Boolean(data.showHistory);
    saveState();
    render();
  } catch {
    els.duplicateNote.textContent = "Sauvegarde illisible.";
    els.duplicateNote.classList.add("strong");
  }
}

function render() {
  els.monthLabel.textContent = new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(new Date());

  els.countLabel.textContent = pluralize(state.items.length, "chose");
  els.historyCountLabel.textContent = String(state.history.length);
  els.drawButton.disabled = Boolean(state.activeDraw) || state.items.length === 0;
  els.completeButton.classList.toggle("hidden", !state.activeDraw);
  els.historyZone.classList.toggle("hidden", !state.showHistory || state.history.length === 0);
  els.clearDoneButton.setAttribute(
    "aria-label",
    state.showHistory ? "Masquer l'historique" : "Afficher l'historique",
  );

  renderDraw();
  renderItems();
  renderHistory();
  updateDuplicateState();
}

function renderDraw() {
  els.drawCard.replaceChildren();

  if (!state.activeDraw) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = state.items.length ? "Prêt pour le tirage." : "Aucun tirage en cours.";
    els.drawCard.append(empty);
    return;
  }

  const text = document.createElement("p");
  text.className = "drawn-text";
  text.textContent = state.activeDraw.text;
  els.drawCard.append(text);
}

function renderItems() {
  els.ideaList.replaceChildren();

  if (state.items.length === 0) {
    const item = document.createElement("li");
    item.className = "idea-item";
    const text = document.createElement("p");
    text.className = "idea-text";
    text.textContent = "Le bocal est vide.";
    item.append(text);
    els.ideaList.append(item);
    return;
  }

  for (const idea of state.items) {
    const row = els.ideaTemplate.content.firstElementChild.cloneNode(true);
    row.querySelector(".idea-text").textContent = idea.text;

    const button = row.querySelector(".remove-action");
    const isDrawn = state.activeDraw?.itemId === idea.id;
    button.disabled = isDrawn;
    button.textContent = isDrawn ? "En cours" : "Retirer";
    button.addEventListener("click", () => removeIdea(idea.id));

    els.ideaList.append(row);
  }
}

function renderHistory() {
  els.historyList.replaceChildren();

  for (const idea of state.history) {
    const row = els.ideaTemplate.content.firstElementChild.cloneNode(true);
    row.querySelector(".idea-text").textContent = idea.text;
    row.querySelector(".remove-action").remove();
    els.historyList.append(row);
  }
}

function updateDuplicateState() {
  const text = cleanText(els.ideaInput.value);
  const duplicate = text ? findDuplicate(text) : null;

  els.duplicateNote.classList.toggle("strong", duplicate?.kind === "exact");
  els.addButton.disabled = !text || duplicate?.kind === "exact";

  if (!text) {
    els.duplicateNote.textContent = "";
    return;
  }

  if (duplicate?.kind === "exact") {
    els.duplicateNote.textContent = "Déjà dans le bocal.";
    return;
  }

  if (duplicate?.kind === "similar") {
    els.duplicateNote.textContent = `Ressemble à : ${duplicate.item.text}`;
    return;
  }

  els.duplicateNote.textContent = "";
}

function findDuplicate(text) {
  const normalized = normalizeText(text);
  let closest = null;

  for (const item of state.items) {
    const other = normalizeText(item.text);
    if (normalized === other) return { kind: "exact", item };

    const containsMatch =
      normalized.length >= 12 &&
      other.length >= 12 &&
      (normalized.includes(other) || other.includes(normalized));

    const similarity = textSimilarity(normalized, other);
    if (containsMatch || similarity >= 0.86) {
      closest = { kind: "similar", item };
    }
  }

  return closest;
}

function cleanText(value) {
  return value.replace(/\s+/g, " ").trim();
}

function normalizeText(value) {
  return cleanText(value)
    .toLocaleLowerCase("fr-FR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function textSimilarity(a, b) {
  if (!a || !b) return 0;
  const distance = levenshtein(a, b);
  return 1 - distance / Math.max(a.length, b.length);
}

function levenshtein(a, b) {
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  const current = Array.from({ length: b.length + 1 }, () => 0);

  for (let i = 1; i <= a.length; i += 1) {
    current[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + cost,
      );
    }
    previous.splice(0, previous.length, ...current);
  }

  return previous[b.length];
}

function pluralize(count, word) {
  return `${count} ${word}${count > 1 ? "s" : ""}`;
}

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  const random = Math.random().toString(36).slice(2);
  return `${Date.now().toString(36)}-${random}`;
}
