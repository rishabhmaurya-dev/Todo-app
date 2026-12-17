const STORAGE_KEY = "todo_tasks_v1";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskSummary = document.getElementById("task-summary");
const emptyState = document.getElementById("empty-state");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");
const todayDate = document.getElementById("today-date");

let tasks = loadTasks();
let currentFilter = "all";
let editingId = null;

// Display today's date
todayDate.textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
});

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

function updateSummary() {
  const remaining = tasks.filter((task) => !task.completed).length;
  taskSummary.textContent =
    remaining === 1 ? "1 task remaining" : `${remaining} tasks remaining`;
  clearCompletedBtn.style.visibility = tasks.some((t) => t.completed)
    ? "visible"
    : "hidden";
}

function renderTasks() {
  const filtered = getFilteredTasks();
  taskList.innerHTML = "";

  filtered.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item${task.completed ? " completed" : ""}`;
    li.dataset.id = task.id;

    if (editingId === task.id) {
      const input = document.createElement("input");
      input.type = "text";
      input.className = "edit-input";
      input.value = task.text;
      input.maxLength = 140;

      const actions = document.createElement("div");
      actions.className = "task-actions";

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "action-btn";
      saveBtn.textContent = "Save";
      saveBtn.addEventListener("click", () => saveEdit(task.id, input.value));

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "action-btn";
      cancelBtn.textContent = "Cancel";
      cancelBtn.addEventListener("click", cancelEdit);

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") saveEdit(task.id, input.value);
        if (e.key === "Escape") cancelEdit();
      });

      actions.append(saveBtn, cancelBtn);
      li.append(input, actions);
      taskList.appendChild(li);

      requestAnimationFrame(() => {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      });
      return;
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.ariaLabel = `Mark "${task.text}" as complete`;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text;
    span.addEventListener("dblclick", () => startEdit(task.id));

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "action-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEdit(task.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "action-btn delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    actions.append(editBtn, deleteBtn);
    li.append(checkbox, span, actions);
    taskList.appendChild(li);
  });

  emptyState.hidden = filtered.length > 0;
  updateSummary();
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  tasks.unshift({
    id: createId(),
    text: trimmed,
    completed: false,
  });
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task,
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  if (editingId === id) editingId = null;
  saveTasks();
  renderTasks();
}

function startEdit(id) {
  editingId = id;
  renderTasks();
}

function saveEdit(id, newText) {
  const trimmed = newText.trim();
  if (!trimmed) {
    deleteTask(id);
    return;
  }
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, text: trimmed } : task,
  );
  editingId = null;
  saveTasks();
  renderTasks();
}

function cancelEdit() {
  editingId = null;
  renderTasks();
}

// Event Listeners
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(taskInput.value);
  taskInput.value = "";
  taskInput.focus();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    editingId = null;
    renderTasks();
  });
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

// Initial render
renderTasks();
