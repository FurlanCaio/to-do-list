const resultado = document.getElementById("resultado");
const input = document.getElementById("meuInput");
const btnEnviar = document.getElementById("enviar");
const btnTodas = document.getElementById("mostrarTodas");
const btnConcluidas = document.getElementById("mostrarConcluidas");
const btnNaoConcluidas = document.getElementById("mostrarNaoConcluidas");

let listaCompleta = []; // guarda todas as tarefas

// Carregar tarefas ao iniciar
window.addEventListener("DOMContentLoaded", carregarTarefas);
btnEnviar.addEventListener("click", adicionarTarefa);

// filtros
btnTodas.addEventListener("click", () => renderLista(listaCompleta));
btnConcluidas.addEventListener("click", () => renderLista(listaCompleta.filter(t => t.done)));
btnNaoConcluidas.addEventListener("click", () => renderLista(listaCompleta.filter(t => !t.done)));

// ---- funções ----

function carregarTarefas() {
  fetch("/tasks")
    .then(res => res.json())
    .then(lista => {
      listaCompleta = lista; // guarda todas
      renderLista(listaCompleta);
    })
    .catch(console.error);
}

function adicionarTarefa() {
  const tarefa = input.value.trim();
  if (!tarefa) return;

  fetch("/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: tarefa })
  })
    .then(res => res.json())
    .then(task => {
      listaCompleta.push(task);
      renderLista(listaCompleta);
      input.value = "";
    })
    .catch(console.error);
}

function renderLista(lista) {
  resultado.innerHTML = "";
  lista.forEach(task => renderTask(task));
}

function renderTask(task) {
  const li = document.createElement("li");
  li.dataset.id = task.id;

  li.innerHTML = `
    <input type="checkbox" ${task.done ? "checked" : ""}>
    <label>${task.title}</label>
    <button class="del">x</button>
  `;

  // marcar/desmarcar tarefa
  li.querySelector("input").addEventListener("change", (e) => {
    fetch(`/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: e.target.checked })
    })
      .then(res => res.json())
      .then(updated => {
        // atualizar listaCompleta para manter consistência
        const index = listaCompleta.findIndex(t => t.id === task.id);
        listaCompleta[index] = updated;
      })
      .catch(console.error);
  });

  // deletar tarefa
  li.querySelector(".del").addEventListener("click", () => {
    fetch(`/tasks/${task.id}`, { method: "DELETE" })
      .then(() => {
        listaCompleta = listaCompleta.filter(t => t.id !== task.id);
        li.remove();
      })
      .catch(console.error);
  });

  resultado.appendChild(li);
}
