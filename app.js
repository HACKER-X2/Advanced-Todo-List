// UI and app logic that uses TaskManager and Task
(function() {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const filterSelect = document.getElementById('filterSelect');
    const sortSelect = document.getElementById('sortSelect');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const errorMessage = document.getElementById('errorMessage');
    const loadingSpinner = document.getElementById('loadingSpinner');

    function renderTasks() {
        taskList.innerHTML = '';

        const filterValue = filterSelect ? filterSelect.value : 'all';
        const sortValue = sortSelect ? sortSelect.value : 'dateAdded';

        let tasks = TaskManager.getTasks(filterValue);
        tasks = TaskManager.sortTasks(tasks, sortValue);

        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = `task-item ${task.status === 'completed' ? 'completed' : ''}`;
            li.setAttribute('data-id', task.id);
            li.setAttribute('draggable', 'true');

            li.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.status === 'completed' ? 'checked' : ''}>
                <span class="task-text">${escapeHtml(task.name)}</span>
                <span class="task-date"><i class="far fa-calendar"></i> ${task.getFormattedDate()}</span>
                <div class="task-actions">
                    <button class="delete-btn" data-id="${task.id}">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;

            taskList.appendChild(li);
        });

        // Update counters from TaskManager
        const stats = TaskManager.getStats();
        document.getElementById('totalTasks').textContent = stats.total;
        document.getElementById('completedTasks').textContent = stats.completed;
        document.getElementById('pendingTasks').textContent = stats.pending;

        // Show/hide empty state
        const emptyState = document.getElementById('emptyState');
        if (stats.total === 0) {
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
        }
    }

    function addTaskHandler() {
        const name = taskInput.value;
        if (!name || !name.trim()) {
            showError('Please enter a task before adding!');
            taskInput.focus();
            return;
        }

        hideError();

        try {
            TaskManager.addTask(name.trim());
            taskInput.value = '';
            renderTasks();
            simulateServerSave();
        } catch (err) {
            showError(err.message || 'Could not add task');
            console.error(err);
        }
    }

    function deleteTaskHandler(id) {
        try {
            TaskManager.deleteTask(id);
            renderTasks();
            simulateServerSave();
        } catch (err) {
            showError(err.message || 'Could not delete task');
            console.error(err);
        }
    }

    function toggleTaskStatusHandler(id) {
        try {
            TaskManager.toggleTaskStatus(id);
            renderTasks();
            simulateServerSave();
        } catch (err) {
            showError(err.message || 'Could not toggle task status');
            console.error(err);
        }
    }

    function clearAllTasksHandler() {
        const all = TaskManager.getTasks('all');
        if (all.length === 0) return;
        if (!confirm('Are you sure you want to delete all tasks?')) return;
        TaskManager.clearAllTasks();
        renderTasks();
        simulateServerSave();
    }

    function simulateServerSave() {
        if (!loadingSpinner) return;
        loadingSpinner.classList.add('active');
        setTimeout(() => {
            loadingSpinner.classList.remove('active');
            const orig = addTaskBtn.innerHTML;
            addTaskBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
            addTaskBtn.style.backgroundColor = 'var(--success-color)';
            setTimeout(() => {
                addTaskBtn.innerHTML = orig;
                addTaskBtn.style.backgroundColor = '';
            }, 900);
        }, 700);
    }

    // Drag/drop
    let dragged = null;
    function initializeDragAndDrop() {
        taskList.addEventListener('dragstart', e => {
            const item = e.target.closest('.task-item');
            if (!item) return;
            dragged = item;
            setTimeout(() => item.style.opacity = '0.5', 0);
        });

        taskList.addEventListener('dragend', e => {
            const item = e.target.closest('.task-item');
            if (!item) return;
            item.style.opacity = '';
            dragged = null;
            document.querySelectorAll('.task-item').forEach(i => i.classList.remove('drag-over'));
        });

        taskList.addEventListener('dragover', e => {
            e.preventDefault();
            const over = e.target.closest('.task-item');
            if (over && over !== dragged) over.classList.add('drag-over');
        });

        taskList.addEventListener('dragleave', e => {
            const over = e.target.closest('.task-item');
            if (over) over.classList.remove('drag-over');
        });

        taskList.addEventListener('drop', e => {
            e.preventDefault();
            const target = e.target.closest('.task-item');
            if (!target || !dragged || target === dragged) return;

            target.classList.remove('drag-over');

            const draggedId = parseFloat(dragged.getAttribute('data-id'));
            const targetId = parseFloat(target.getAttribute('data-id'));

            const tasks = TaskManager.getTasks('all');
            const fromIndex = tasks.findIndex(t => t.id === draggedId);
            const toIndex = tasks.findIndex(t => t.id === targetId);

            if (fromIndex >= 0 && toIndex >= 0) {
                TaskManager.reorderTasks(fromIndex, toIndex);
                renderTasks();
                simulateServerSave();
            }
        });
    }

    // Event delegation for checkboxes and delete buttons
    taskList.addEventListener('click', e => {
        const item = e.target.closest('.task-item');
        if (!item) return;
        const id = parseFloat(item.getAttribute('data-id'));

        if (e.target.classList.contains('task-checkbox')) {
            toggleTaskStatusHandler(id);
            return;
        }

        if (e.target.classList.contains('delete-btn') || e.target.closest('.delete-btn')) {
            deleteTaskHandler(id);
            return;
        }
    });

    // Helpers
    function showError(msg) {
        if (!errorMessage) return;
        errorMessage.textContent = msg;
        errorMessage.classList.add('active');
    }

    function hideError() {
        if (!errorMessage) return;
        errorMessage.classList.remove('active');
    }

    function escapeHtml(s) {
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // UI event bindings
    if (addTaskBtn) addTaskBtn.addEventListener('click', addTaskHandler);
    if (taskInput) taskInput.addEventListener('keypress', e => { if (e.key === 'Enter') addTaskHandler(); });
    if (filterSelect) filterSelect.addEventListener('change', renderTasks);
    if (sortSelect) sortSelect.addEventListener('change', renderTasks);
    if (clearAllBtn) clearAllBtn.addEventListener('click', clearAllTasksHandler);

    // Init
    document.addEventListener('DOMContentLoaded', () => {
        renderTasks();
        initializeDragAndDrop();
        if (taskInput) taskInput.focus();
    });
})();
