const express = require("express");
const path = require("path");
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let tasks = []; // array em memória

// Retorna todas as tarefas
app.get("/tasks", (req, res) => {
  res.json(tasks);
});

// Cria uma nova tarefa
app.post("/tasks", (req, res) => {
  const { title } = req.body;
  const newTask = { id: Date.now(), title, done: false };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

// Atualiza uma tarefa (title ou done)
app.put("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const { title, done } = req.body;

  const task = tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ error: "Tarefa não encontrada" });

  if (title !== undefined) task.title = title;
  if (done !== undefined) task.done = done;

  res.json(task);
});

// Deleta uma tarefa pelo id
app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  tasks = tasks.filter(t => t.id !== id);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
