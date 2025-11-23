// API
const API_BASE = "http://localhost:5000/api/notes";
const TOKEN = localStorage.getItem("giardino_token");

// Fabric setup
const canvas = new fabric.Canvas("fabricCanvas", {
  backgroundColor: "transparent",
  preserveObjectStacking: true,
});

canvas.setDimensions({ width: 794, height: 1123 });

// DOM elements
const fontSelect = document.getElementById("fontSelect");
const fontSizeSelect = document.getElementById("fontSizeSelect");
const colorPicker = document.getElementById("colorPicker");

const newNoteBtn = document.getElementById("newNoteBtn");
const saveNoteBtn = document.getElementById("saveNoteBtn");
const addTextBtn = document.getElementById("addTextBtn");
const addImageBtn = document.getElementById("addImageBtn");
const undoBtn = document.getElementById("undoBtn");
const redoBtn = document.getElementById("redoBtn");
const clearBtn = document.getElementById("clearBtn");
const imageInput = document.getElementById("imageInput");
const stickerPalette = document.getElementById("stickerPalette");

const noteTitleInput = document.getElementById("noteTitle");
const notesList = document.getElementById("notesList");
const searchInput = document.getElementById("searchInput");

let stateStack = [];
let stateIndex = -1;
let currentNote = null;
let notes = [];

// ---------------- History ----------------
function pushState() {
  const json = canvas.toJSON();
  stateStack = stateStack.slice(0, stateIndex + 1);
  stateStack.push(JSON.stringify(json));
  stateIndex++;
}

function undo() {
  if (stateIndex <= 0) return;
  stateIndex--;
  loadState();
}

function redo() {
  if (stateIndex >= stateStack.length - 1) return;
  stateIndex++;
  loadState();
}

function loadState() {
  const json = JSON.parse(stateStack[stateIndex]);
  canvas.loadFromJSON(json, () => canvas.renderAll());
}

// ---------------- Add Text ----------------
addTextBtn.onclick = () => {
  const font = fontSelect.value;
  const size = parseInt(fontSizeSelect.value);
  const color = colorPicker.value;

  const tb = new fabric.Textbox("Write here…", {
    left: 180,
    top: 200,
    width: 500,
    height: 80,
    fontFamily: font,
    fontSize: size,
    fill: color,
    editable: true,
    selectable: true,
  });

  canvas.add(tb);
  canvas.setActiveObject(tb);

  setTimeout(() => {
    tb.enterEditing();
    tb.hiddenTextarea?.focus();
  }, 70);

  pushState();
};

// ---------------- Add Image ----------------
addImageBtn.onclick = () => imageInput.click();
imageInput.onchange = e => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = f => {
    fabric.Image.fromURL(f.target.result, img => {
      img.scaleToWidth(300);
      img.set({ left: 200, top: 300 });
      canvas.add(img);
      pushState();
    });
  };
  reader.readAsDataURL(file);
};

// ---------------- Stickers ----------------
stickerPalette.querySelectorAll(".sticker").forEach(st => {
  st.onclick = () => {
    fabric.Image.fromURL(st.src, img => {
      img.scaleToWidth(120);
      img.set({ left: 200, top: 200 });
      canvas.add(img);
      pushState();
    });
  };
});

// ---------------- Clear page ----------------
clearBtn.onclick = () => {
  if (!confirm("Clear everything?")) return;
  canvas.clear();
  pushState();
};

// ---------------- Save Note ----------------
async function saveCurrentNote() {
  const data = {
    title: noteTitleInput.value || "Untitled",
    content: canvas.toJSON(),
    thumbnail: canvas.toDataURL({ multiplier: 0.25 })
  };

  let url = API_BASE;
  let method = "POST";

  if (currentNote?._id) {
    url = `${API_BASE}/${currentNote._id}`;
    method = "PUT";
  }

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + TOKEN
    },
    body: JSON.stringify(data)
  });

  currentNote = await res.json();
  loadNotes();
  alert("Saved!");
}

saveNoteBtn.onclick = saveCurrentNote;

// ---------------- Load Notes ----------------
async function loadNotes() {
  const res = await fetch(API_BASE, {
    headers: { "Authorization": "Bearer " + TOKEN }
  });

  notes = await res.json();
  renderNotesList();
}

function renderNotesList() {
  notesList.innerHTML = "";
  notes.forEach(n => {
    const row = document.createElement("div");
    row.className = "note-row";
    row.innerHTML = `<b>${n.title}</b>`;
    row.onclick = () => openNote(n);
    notesList.appendChild(row);
  });
}

function openNote(n) {
  currentNote = n;
  noteTitleInput.value = n.title;
  canvas.loadFromJSON(n.content, () => canvas.renderAll());
  pushState();
}

// ---------------- Init ----------------
loadNotes();
pushState();
undoBtn.onclick = undo;
redoBtn.onclick = redo;
searchInput.oninput = () => renderNotesList();
/* ---------------------- PASTE IMAGE SUPPORT ---------------------- */
document.addEventListener("paste", function (e) {
  if (!e.clipboardData) return;

  const items = e.clipboardData.items;

  for (let i = 0; i < items.length; i++) {
    if (items[i].type.indexOf("image") !== -1) {
      const file = items[i].getAsFile();
      const reader = new FileReader();

      reader.onload = function (event) {
        fabric.Image.fromURL(event.target.result, function (img) {
          img.scaleToWidth(400);
          img.set({
            left: 200,
            top: 200
          });
          canvas.add(img);
          canvas.setActiveObject(img);
          pushState();
        });
      };

      reader.readAsDataURL(file);
      return;
    }
  }
});
