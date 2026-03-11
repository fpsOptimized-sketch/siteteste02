/* script.js */

const API_KEY = "AIzaSyAQKC19-mxEF90Q8NAni3kSJWFn0_FxGKI";

// Estado da Aplicação
let notes = JSON.parse(localStorage.getItem('noteai_notes')) || [];
let currentNoteId = null;

// Elementos do DOM
const notesList = document.getElementById('notes-list');
const noteTitle = document.getElementById('note-title');
const mainEditor = document.getElementById('main-editor');
const charCount = document.getElementById('char-count');
const wordCount = document.getElementById('word-count');
const statusMsg = document.getElementById('status-msg');
const themeToggle = document.getElementById('theme-toggle');
const aiModal = document.getElementById('ai-modal');

// --- Inicialização ---
function init() {

renderNotesList();

if (notes.length > 0) {
loadNote(notes[0].id);
} else {
createNewNote();
}

updateCounts();

}

// --- Gerenciamento de Notas ---

function createNewNote() {

const newNote = {
id: Date.now().toString(),
title: "Nota sem título",
content: "",
updatedAt: new Date().toISOString()
};

notes.unshift(newNote);

saveToLocalStorage();
renderNotesList();
loadNote(newNote.id);

}

function loadNote(id) {

const note = notes.find(n => n.id === id);
if (!note) return;

currentNoteId = id;

noteTitle.value = note.title;
mainEditor.value = note.content;

document.querySelectorAll('.note-item').forEach(item => {
item.classList.toggle('active', item.dataset.id === id);
});

updateCounts();
showStatus("Nota carregada");

}

function saveCurrentNote() {

const index = notes.findIndex(n => n.id === currentNoteId);

if (index !== -1) {

notes[index].title = noteTitle.value || "Nota sem título";
notes[index].content = mainEditor.value;
notes[index].updatedAt = new Date().toISOString();

saveToLocalStorage();
renderNotesList();

showStatus("Salvo com sucesso!");

}

}

function deleteNote(id, e) {

e.stopPropagation();

notes = notes.filter(n => n.id !== id);

saveToLocalStorage();
renderNotesList();

if (currentNoteId === id) {

if (notes.length > 0) {
loadNote(notes[0].id);
} else {
createNewNote();
}

}

}

function saveToLocalStorage() {

localStorage.setItem('noteai_notes', JSON.stringify(notes));

}

function renderNotesList() {

notesList.innerHTML = notes.map(note => `
<div class="note-item ${note.id === currentNoteId ? 'active' : ''}" data-id="${note.id}" onclick="loadNote('${note.id}')">

<h4>${note.title}</h4>

<p>${note.content.substring(0, 60) || 'Sem conteúdo...'}</p>

<span class="date">${new Date(note.updatedAt).toLocaleDateString()}</span>

<i class="fas fa-trash delete-note" onclick="deleteNote('${note.id}', event)"></i>

</div>
`).join('');

}

// --- Inteligência Artificial ---

async function correctWithAI() {

const text = mainEditor.value.trim();

if (!text) {
alert("Escreva algo antes de corrigir!");
return;
}

if (!API_KEY) {
alert("Insira sua API KEY do Gemini no script.js");
return;
}

// abrir modal

aiModal.classList.add('active');

document.getElementById('original-text-view').innerText = text;
document.getElementById('ai-corrected-view').innerText = "";

document.getElementById('ai-loading').classList.remove('hidden');

try {

const response = await fetch(
`https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent`,
{
method: "POST",
headers: {
"Content-Type": "application/json"
},
body: JSON.stringify({
contents: [
{
parts: [
{
text: `Corrija ortografia, pontuação e gramática deste texto mantendo o significado original. Retorne apenas o texto corrigido:

${text}`
}
]
}
]
})
}
);

// verificar erro HTTP

if (!response.ok) {
throw new Error("Erro HTTP: " + response.status);
}

const data = await response.json();

let correctedText = "Erro ao processar resposta da IA.";

if (
data.candidates &&
data.candidates.length > 0 &&
data.candidates[0].content &&
data.candidates[0].content.parts &&
data.candidates[0].content.parts.length > 0
) {

correctedText = data.candidates[0].content.parts[0].text;

}

document.getElementById('ai-corrected-view').innerText = correctedText;

} catch (error) {

console.error("Erro na API:", error);

document.getElementById('ai-corrected-view').innerText =
"Erro ao processar. Verifique sua API Key.";

}

document.getElementById('ai-loading').classList.add('hidden');

}

// --- Utilitários ---

function updateCounts() {

const text = mainEditor.value;

charCount.innerText = `${text.length} caracteres`;

wordCount.innerText =
`${text.trim() ? text.trim().split(/\s+/).length : 0} palavras`;

}

function showStatus(msg) {

statusMsg.innerText = msg;

setTimeout(() => {
statusMsg.innerText = "";
}, 3000);

}

function downloadTXT() {

const blob = new Blob([mainEditor.value], { type: 'text/plain' });

const url = URL.createObjectURL(blob);

const a = document.createElement('a');

a.href = url;

a.download = `${noteTitle.value || 'nota'}.txt`;

a.click();

}

// --- Eventos ---

themeToggle.addEventListener('click', () => {

document.body.classList.toggle('dark-mode');

const icon = themeToggle.querySelector('i');

icon.classList.toggle('fa-moon');
icon.classList.toggle('fa-sun');

});

document.getElementById('new-note-btn')
.addEventListener('click', createNewNote);

document.getElementById('save-note-btn')
.addEventListener('click', saveCurrentNote);

document.getElementById('ai-correct-btn')
.addEventListener('click', correctWithAI);

document.getElementById('download-txt')
.addEventListener('click', downloadTXT);

document.querySelector('.close-modal')
.addEventListener('click', () => aiModal.classList.remove('active'));

document.getElementById('copy-ai-btn')
.addEventListener('click', () => {

const text = document.getElementById('ai-corrected-view').innerText;

navigator.clipboard.writeText(text);

showStatus("Copiado!");

});

document.getElementById('replace-text-btn')
.addEventListener('click', () => {

mainEditor.value =
document.getElementById('ai-corrected-view').innerText;

aiModal.classList.remove('active');

updateCounts();
saveCurrentNote();

});

mainEditor.addEventListener('input', updateCounts);

// atalhos

window.addEventListener('keydown', (e) => {

if (e.ctrlKey && e.key === 's') {

e.preventDefault();
saveCurrentNote();

}

if (e.ctrlKey && e.key === 'n') {

e.preventDefault();
createNewNote();

}

});

// iniciar

init();