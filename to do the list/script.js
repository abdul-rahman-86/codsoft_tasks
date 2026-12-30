
// Taskflow keeps tasks in this browser using Local Storage.
const STORAGE_KEY = "taskflow_tasks_v1";
const THEME_KEY = "taskflow_dark";

// Helper function to select HTML elements by ID.
const getElement = (id) => document.getElementById(id);

let tasks = [];
let activeFilter = "all";
let taskBeingEdited = null;

// Available task categories.
const categories = [
  { name: "Personal", color: "#8b7cf6" },
  { name: "Work", color: "#4d9de0" },
  { name: "Study", color: "#e4a23b" },
  { name: "Health", color: "#26a77c" },
  { name: "Other", color: "#e47791" }
];

// Get today's date in local timezone.
function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Escape special HTML characters in user-entered text.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

// Load saved tasks from Local Storage.
function loadTasks() {
  try {
    const savedTasks = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    tasks = Array.isArray(savedTasks) ? savedTasks : [];
  } catch (error) {
    tasks = [];
  }
}

// Save tasks in Local Storage.
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Convert date into readable format.
function formatDate(dateString) {
  if (!dateString) return "";

  return new Date(`${dateString}T00:00:00`).toLocaleDateString(
    undefined,
    {
      day: "numeric",
      month: "short",
      year: "numeric"
    }
  );
}

// Update total, completed and pending task counts.
function updateSummary() {
  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks = tasks.length - completedTasks;

  const completionRate = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  getElement("totalCount").textContent = tasks.length;
  getElement("completedCount").textContent = completedTasks;
  getElement("pendingCount").textContent = pendingTasks;

  getElement("progressText").textContent =
    `${completionRate}%`;

  getElement("progressFill").style.width =
    `${completionRate}%`;
}

// Search and filter tasks.
function getVisibleTasks() {
  const searchText = getElement("searchInput")
    .value.trim().toLowerCase();

  const today = getTodayDate();

  return tasks
    .filter((task) => {
      const searchableText = [
        task.title,
        task.description || "",
        task.category
      ].join(" ").toLowerCase();

      const matchesSearch =
        searchableText.includes(searchText);

      let matchesFilter = true;

      if (activeFilter === "pending") {
        matchesFilter = !task.completed;
      }

      if (activeFilter === "completed") {
        matchesFilter = task.completed;
      }

      if (activeFilter === "today") {
        matchesFilter =
          task.dueDate === today && !task.completed;
      }

      return matchesSearch && matchesFilter;
    })

    // Show pending tasks first and sort by due date.
    .sort((first, second) => {
      return Number(first.completed) - Number(second.completed)
        || (first.dueDate || "9999").localeCompare(
          second.dueDate || "9999"
        )
        || second.createdAt - first.createdAt;
    });
}

// Create the HTML for one task.
function createTaskMarkup(task) {
  const isOverdue = task.dueDate
    && task.dueDate < getTodayDate()
    && !task.completed;

  const dueDateMarkup = task.dueDate
    ? `<span class="due-date ${isOverdue ? "overdue" : ""}">
         ${isOverdue ? "Overdue · " : "Due "}
         ${formatDate(task.dueDate)}
       </span>`
    : "";

  return `
    <article class="task-row ${task.completed ? "completed" : ""}">

      <input
        class="task-checkbox"
        type="checkbox"
        data-action="toggle"
        data-id="${task.id}"
        aria-label="Mark ${escapeHTML(task.title)} as completed"
        ${task.completed ? "checked" : ""}
      >

      <div class="task-details">

        <div class="task-title">
          ${escapeHTML(task.title)}
        </div>

        ${task.description
          ? `<div class="task-description">
               ${escapeHTML(task.description)}
             </div>`
          : ""}

        <div class="task-meta">

          <span class="tag">
            ${escapeHTML(task.category)}
          </span>

          <span class="tag ${task.priority}">
            ${task.priority[0].toUpperCase()
              + task.priority.slice(1)} priority
          </span>

          ${dueDateMarkup}

        </div>
      </div>

      <div class="task-actions">

        <button
          class="small-button"
          type="button"
          data-action="edit"
          data-id="${task.id}"
          aria-label="Edit task"
          title="Edit">✎</button>

        <button
          class="small-button"
          type="button"
          data-action="delete"
          data-id="${task.id}"
          aria-label="Delete task"
          title="Delete">×</button>

      </div>
    </article>
  `;
}

// Show a message when no tasks are available.
function showEmptyMessage() {
  const isSearching =
    getElement("searchInput").value.trim() !== "";

  const hasFilter = activeFilter !== "all";

  const heading = isSearching || hasFilter
    ? "No matching tasks"
    : "Your list is clear!";

  const message = isSearching || hasFilter
    ? "Try another search or filter."
    : "Add a task to make today productive.";

  return `
    <div class="empty-state">
      <div class="empty-icon">
        ${isSearching || hasFilter ? "⌕" : "✦"}
      </div>

      <strong>${heading}</strong>
      <p>${message}</p>
    </div>
  `;
}

// Display tasks on the page.
function renderTasks() {
  const visibleTasks = getVisibleTasks();

  getElement("visibleCount").textContent =
    `${visibleTasks.length} ${
      visibleTasks.length === 1 ? "task" : "tasks"
    }`;

  getElement("taskList").innerHTML = visibleTasks.length
    ? visibleTasks.map(createTaskMarkup).join("")
    : showEmptyMessage();

  document.querySelectorAll(".filter-button").forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.filter === activeFilter
    );
  });
}

// Display category-wise pending task counts.
function renderCategories() {
  getElement("categoryList").innerHTML =
    categories.map((category) => {

      const pendingCount = tasks.filter((task) =>
        task.category === category.name && !task.completed
      ).length;

      return `
        <div class="category-row">

          <span class="category-name">
            <i
              class="category-dot"
              style="background: ${category.color}">
            </i>

            ${category.name}
          </span>

          <span class="category-count">
            ${pendingCount} pending
          </span>

        </div>
      `;
    }).join("");
}

// Refresh the complete application.
function renderApp() {
  updateSummary();
  renderTasks();
  renderCategories();
}

// Open the add/edit task form.
function openTaskForm(task = null) {
  taskBeingEdited = task ? task.id : null;

  getElement("modalTitle").textContent =
    task ? "Edit task" : "Add a task";

  getElement("taskTitle").value = task?.title || "";
  getElement("taskDescription").value =
    task?.description || "";

  getElement("taskCategory").value =
    task?.category || "Personal";

  getElement("taskPriority").value =
    task?.priority || "medium";

  getElement("taskDueDate").value =
    task?.dueDate || "";

  getElement("formError").textContent = "";

  getElement("taskModal").classList.add("show");
  getElement("taskTitle").focus();
}

// Close the task form.
function closeTaskForm() {
  getElement("taskModal").classList.remove("show");
  getElement("taskForm").reset();
  getElement("formError").textContent = "";

  taskBeingEdited = null;
}

// Collect values from the form.
function getFormValues() {
  return {
    title: getElement("taskTitle").value.trim(),

    description:
      getElement("taskDescription").value.trim(),

    category:
      getElement("taskCategory").value,

    priority:
      getElement("taskPriority").value,

    dueDate:
      getElement("taskDueDate").value
  };
}

// Add a new task or update an existing task.
function saveTaskFromForm(event) {
  event.preventDefault();

  const taskDetails = getFormValues();
  const errorMessage = getElement("formError");

  if (!taskDetails.title) {
    errorMessage.textContent =
      "Please enter a task name.";

    return;
  }

  // Prevent duplicate pending tasks.
  const alreadyExists = tasks.some((task) =>
    task.title.toLowerCase() ===
      taskDetails.title.toLowerCase()
    && task.id !== taskBeingEdited
    && !task.completed
  );

  if (alreadyExists) {
    errorMessage.textContent =
      "This pending task already exists.";

    return;
  }

  if (taskBeingEdited) {

    // Update existing task.
    tasks = tasks.map((task) =>
      task.id === taskBeingEdited
        ? { ...task, ...taskDetails }
        : task
    );

  } else {

    // Create a new task.
    tasks.push({
      id: `${Date.now().toString(36)}${
        Math.random().toString(36).slice(2, 7)
      }`,

      ...taskDetails,

      completed: false,
      createdAt: Date.now()
    });
  }

  saveTasks();
  renderApp();
  closeTaskForm();
}

// Handle complete, edit and delete actions.
function handleTaskAction(event) {
  const control = event.target.closest("[data-action]");

  if (!control) return;

  const taskId = control.dataset.id;
  const action = control.dataset.action;

  const selectedTask = tasks.find(
    (task) => task.id === taskId
  );

  if (!selectedTask) return;

  // Complete or uncomplete a task.
  if (action === "toggle") {
    selectedTask.completed = control.checked;

    saveTasks();
    renderApp();
  }

  // Edit a task.
  if (action === "edit") {
    openTaskForm(selectedTask);
  }

  // Delete a task.
  if (action === "delete") {
    const shouldDelete = confirm(
      `Delete "${selectedTask.title}"?`
    );

    if (!shouldDelete) return;

    tasks = tasks.filter(
      (task) => task.id !== taskId
    );

    saveTasks();
    renderApp();
  }
}

// Switch between light and dark mode.
function changeTheme() {
  document.body.classList.toggle("dark-mode");

  const darkModeIsOn =
    document.body.classList.contains("dark-mode");

  localStorage.setItem(
    THEME_KEY,
    darkModeIsOn ? "1" : "0"
  );

  getElement("themeButton").textContent =
    darkModeIsOn ? "☀" : "☾";
}

// Load the previously selected theme.
function loadTheme() {
  const darkModeIsOn =
    localStorage.getItem(THEME_KEY) === "1";

  document.body.classList.toggle(
    "dark-mode",
    darkModeIsOn
  );

  getElement("themeButton").textContent =
    darkModeIsOn ? "☀" : "☾";
}

// Connect buttons and other controls.
function addEventListeners() {
  getElement("addTaskButton").addEventListener(
    "click",
    () => openTaskForm()
  );

  getElement("closeModalButton").addEventListener(
    "click",
    closeTaskForm
  );

  getElement("cancelButton").addEventListener(
    "click",
    closeTaskForm
  );

  getElement("taskForm").addEventListener(
    "submit",
    saveTaskFromForm
  );

  getElement("taskList").addEventListener(
    "click",
    handleTaskAction
  );

  getElement("searchInput").addEventListener(
    "input",
    renderTasks
  );

  getElement("themeButton").addEventListener(
    "click",
    changeTheme
  );

  // Handle task filters.
  getElement("filterButtons").addEventListener(
    "click",
    (event) => {
      const filterButton =
        event.target.closest("[data-filter]");

      if (!filterButton) return;

      activeFilter = filterButton.dataset.filter;

      renderTasks();
    }
  );

  // Close the form when clicking outside it.
  getElement("taskModal").addEventListener(
    "click",
    (event) => {
      if (event.target === getElement("taskModal")) {
        closeTaskForm();
      }
    }
  );
}

// Start the application.
function startApp() {
  getElement("todayDate").textContent =
    new Date().toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    });

  loadTasks();
  loadTheme();
  addEventListeners();
  renderApp();
}

startApp();
