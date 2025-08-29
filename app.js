// --- Kanban Note Board ---
// LocalStorage KEY
const LS_KEY = "kanban.notes";

// Note status types
const statusTypes = ["todo", "doing", "done"];

// State
let notes = loadNotes();
let editingNote = null;
let editingStatus = null;

// ---- DOM refs ----
const columns = {
  todo: document.getElementById("todo-list"),
  doing: document.getElementById("doing-list"),
  done: document.getElementById("done-list"),
};
const addBtns = document.querySelectorAll(".add-note");
const modalBg = document.getElementById("modal-bg");
const modal = document.getElementById("modal");
const titleInput = document.getElementById("note-title");
const contentInput = document.getElementById("note-content");
const saveBtn = document.getElementById("save-note");
const cancelBtn = document.getElementById("cancel-note");
const helpBtn = document.getElementById("help-btn");
const guidePopup = document.getElementById("guide-popup");
const closeGuide = document.getElementById("close-guide");

// ---- Render Board ----
function renderBoard() {
  statusTypes.forEach(status => {
    columns[status].innerHTML = "";
    notes
      .map((note, idx) => ({ ...note, idx }))
      .filter(note => note.status === status)
      .forEach(note => columns[status].appendChild(noteCard(note)));
  });
}
function noteCard(note) {
  const card = document.createElement("div");
  card.className = "note-card";
  card.draggable = true;
  card.ondragstart = e => {
    e.dataTransfer.setData("text/plain", note.idx);
    setTimeout(() => card.classList.add("dragging"), 1);
  };
  card.ondragend = () => card.classList.remove("dragging");

  // Title
  const tit = document.createElement("div");
  tit.className = "note-title";
  tit.textContent = note.title || "(ไม่มีหัวข้อ)";
  card.appendChild(tit);

  // Content
  const ct = document.createElement("div");
  ct.className = "note-content";
  ct.textContent = note.content || "(ไม่มีรายละเอียด)";
  card.appendChild(ct);

  // Actions
  const actions = document.createElement("div");
  actions.className = "note-actions";
  // Edit
  const editBtn = document.createElement("button");
  editBtn.title = "แก้ไข";
  editBtn.innerHTML = "✏️";
  editBtn.onclick = e => {
    openModal(note.idx);
    e.stopPropagation();
  };
  actions.appendChild(editBtn);
  // Delete
  const delBtn = document.createElement("button");
  delBtn.title = "ลบ";
  delBtn.innerHTML = "🗑️";
  delBtn.onclick = e => {
    if (confirm("ลบโน้ตนี้?")) {
      notes.splice(note.idx, 1);
      saveNotes();
      renderBoard();
    }
    e.stopPropagation();
  };
  actions.appendChild(delBtn);

  card.appendChild(actions);

  // Click to edit
  card.onclick = () => openModal(note.idx);

  return card;
}

// ---- Drag & Drop columns ----
Object.entries(columns).forEach(([status, col]) => {
  col.ondragover = e => {
    e.preventDefault();
    col.classList.add("drag-over");
  };
  col.ondragleave = () => col.classList.remove("drag-over");
  col.ondrop = e => {
    e.preventDefault();
    col.classList.remove("drag-over");
    const idx = +e.dataTransfer.getData("text/plain");
    notes[idx].status = status;
    saveNotes();
    renderBoard();
  };
});

// ---- Add Note ----
addBtns.forEach(btn => {
  btn.onclick = () => {
    editingNote = null;
    editingStatus = btn.getAttribute("data-status");
    titleInput.value = "";
    contentInput.value = "";
    modalBg.classList.remove("hidden");
    titleInput.focus();
  };
});

// ---- Modal ----
function openModal(idx) {
  editingNote = idx;
  editingStatus = notes[idx].status;
  titleInput.value = notes[idx].title;
  contentInput.value = notes[idx].content;
  modalBg.classList.remove("hidden");
  titleInput.focus();
}
function closeModal() {
  editingNote = null;
  editingStatus = null;
  titleInput.value = "";
  contentInput.value = "";
  modalBg.classList.add("hidden");
}
saveBtn.onclick = () => {
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  if (!title && !content) return;
  if (editingNote != null) {
    notes[editingNote].title = title;
    notes[editingNote].content = content;
  } else {
    notes.unshift({
      title,
      content,
      status: editingStatus,
      created: Date.now(),
    });
  }
  saveNotes();
  renderBoard();
  closeModal();
};
cancelBtn.onclick = closeModal;
modalBg.onclick = e => {
  if (e.target === modalBg) closeModal();
};
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});

// ---- คู่มือการใช้งาน ----
helpBtn.onclick = () => {
  guidePopup.classList.remove("hidden");
};
closeGuide.onclick = () => {
  guidePopup.classList.add("hidden");
};
guidePopup.onclick = e => {
  if (e.target === guidePopup) guidePopup.classList.add("hidden");
};

// ---- Storage ----
function saveNotes() {
  localStorage.setItem(LS_KEY, JSON.stringify(notes));
}
function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || "[]");
  } catch {
    return [];
  }
}

// ---- First render ----
renderBoard();