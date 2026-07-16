/**
 * Task Manager Module - Uses closures to encapsulate task data
 * Manages all tasks and their state
 */
const TaskManager = (() => {
    // Private variables using closures
    let tasks = [];
    let totalTasks = 0;
    let completedTasks = 0;
    let pendingTasks = 0;
    let storageKey = 'advancedTodoTasks';
    
    /**
     * Load tasks from localStorage
     * @private
     */
    const loadFromStorage = () => {
        try {
            const storedTasks = localStorage.getItem(storageKey);
            if (storedTasks) {
                const parsedTasks = JSON.parse(storedTasks);
                tasks = parsedTasks.map(taskObj => Task.fromObject(taskObj));
                updateCounters();
                console.log(`Loaded ${tasks.length} tasks from storage`);
            }
        } catch (error) {
            console.error('Error loading tasks from storage:', error);
            // Initialize with empty array if storage is corrupted
            tasks = [];
            updateCounters();
        }
    };
    
    /**
     * Save tasks to localStorage
     * @private
     */
    const saveToStorage = () => {
        try {
            const tasksToSave = tasks.map(task => task.toObject());
            localStorage.setItem(storageKey, JSON.stringify(tasksToSave));
            console.log(`Saved ${tasks.length} tasks to storage`);
        } catch (error) {
            console.error('Error saving tasks to storage:', error);
        }
    };
    
    /**
     * Update task counters
     * @private
     */
    const updateCounters = () => {
        totalTasks = tasks.length;
        completedTasks = tasks.filter(task => task.status === 'completed').length;
        pendingTasks = totalTasks - completedTasks;
    };
    
    /**
     * Validate task name
     * @private
     * @param {string} name - Task name to validate
     * @returns {Object} Validation result
     */
    const validateTaskName = (name) => {
        if (!name || !name.trim()) {
            return { valid: false, error: 'Task name cannot be empty' };
        }
        
        if (name.length > 500) {
            return { valid: false, error: 'Task name is too long (max 500 characters)' };
        }
        
        return { valid: true };
    };
    
    /**
     * Initialize Task Manager
     */
    const init = () => {
        loadFromStorage();
        console.log('Task Manager initialized');
    };
    
    // Public API
    return {
        /**
         * Get all tasks with optional filtering
         * @param {string} filter - Filter type: 'all', 'completed', 'pending'
         * @returns {Array} Filtered tasks
         */
        getTasks(filter = 'all') {
            let filteredTasks;
            
            switch(filter) {
                case 'completed':
                    filteredTasks = tasks.filter(task => task.status === 'completed');
                    break;
                case 'pending':
                    filteredTasks = tasks.filter(task => task.status === 'pending');
                    break;
                default:
                    filteredTasks = [...tasks];
            }
            
            return filteredTasks;
        },
        
        /**
         * Add a new task
         * @param {string} name - Task name
         * @returns {Task} The created task
         * @throws {Error} If validation fails
         */
        addTask(name) {
            const validation = validateTaskName(name);
            if (!validation.valid) {
                throw new Error(validation.error);
            }
            
            const newTask = new Task(
                Date.now() + Math.random(), // Unique ID
                name.trim()
            );
            
            tasks.push(newTask);
            saveToStorage();
            updateCounters();
            
            console.log(`Task added: ${newTask.name}`);
            return newTask;
        },
        
        /**
         * Delete a task by ID
         * @param {number} id - Task ID
         * @returns {boolean} Success status
         */
        deleteTask(id) {
            const initialLength = tasks.length;
            tasks = tasks.filter(task => task.id !== id);
            
            if (tasks.length === initialLength) {
                throw new Error(`Task with ID ${id} not found`);
            }
            
            saveToStorage();
            updateCounters();
            console.log(`Task deleted: ${id}`);
            return true;
        },
        
        /**
         * Toggle task status
         * @param {number} id - Task ID
         * @returns {string} New status
         */
        toggleTaskStatus(id) {
            const task = tasks.find(task => task.id === id);
            if (!task) {
                throw new Error(`Task with ID ${id} not found`);
            }
            
            const newStatus = task.toggleStatus();
            saveToStorage();
            updateCounters();
            
            console.log(`Task status toggled: ${task.name} -> ${newStatus}`);
            return newStatus;
        },
        
        /**
         * Update task name
         * @param {number} id - Task ID
         * @param {string} newName - New task name
         * @returns {boolean} Success status
         */
        updateTask(id, newName) {
            const task = tasks.find(task => task.id === id);
            if (!task) {
                throw new Error(`Task with ID ${id} not found`);
            }
            
            const validation = validateTaskName(newName);
            if (!validation.valid) {
                throw new Error(validation.error);
            }
            
            const success = task.updateName(newName);
            if (success) {
                saveToStorage();
                console.log(`Task updated: ${id} -> ${newName}`);
            }
            
            return success;
        },
        
        /**
         * Clear all tasks
         * @returns {number} Number of tasks cleared
         */
        clearAllTasks() {
            const count = tasks.length;
            tasks = [];
            saveToStorage();
            updateCounters();
            
            console.log(`All tasks cleared (${count} tasks)`);
            return count;
        },
        
        /**
         * Sort tasks
         * @param {Array} tasksArray - Array of tasks to sort
         * @param {string} sortBy - Sort criteria
         * @returns {Array} Sorted tasks
         */
        sortTasks(tasksArray, sortBy = 'dateAdded') {
            const sortedTasks = [...tasksArray];
            
            switch(sortBy) {
                case 'dateAddedOldest':
                    sortedTasks.sort((a, b) => a.createdAt - b.createdAt);
                    break;
                case 'name':
                    sortedTasks.sort((a, b) => a.name.localeCompare(b.name));
                    break;
                case 'nameDesc':
                    sortedTasks.sort((a, b) => b.name.localeCompare(a.name));
                    break;
                case 'dateAdded':
                default:
                    sortedTasks.sort((a, b) => b.createdAt - a.createdAt);
                    break;
            }
            
            return sortedTasks;
        },
        
        /**
         * Reorder tasks by swapping positions
         * @param {number} fromIndex - Original index
         * @param {number} toIndex - New index
         */
        reorderTasks(fromIndex, toIndex) {
            if (fromIndex === toIndex || 
                fromIndex < 0 || toIndex < 0 || 
                fromIndex >= tasks.length || toIndex >= tasks.length) {
                return false;
            }
            
            const taskToMove = tasks[fromIndex];
            tasks.splice(fromIndex, 1);
            tasks.splice(toIndex, 0, taskToMove);
            saveToStorage();
            
            console.log(`Task reordered: from ${fromIndex} to ${toIndex}`);
            return true;
        },
        
        /**
         * Get task statistics
         * @returns {Object} Task statistics
         */
        getStats() {
            updateCounters();
            return {
                total: totalTasks,
                completed: completedTasks,
                pending: pendingTasks,
                completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
            };
        },
        
        /**
         * Search tasks by name
         * @param {string} query - Search query
         * @returns {Array} Matching tasks
         */
        searchTasks(query) {
            if (!query || !query.trim()) {
                return [...tasks];
            }
            
            const searchTerm = query.toLowerCase().trim();
            return tasks.filter(task => 
                task.name.toLowerCase().includes(searchTerm)
            );
        },
        
        /**
         * Export tasks as JSON
         * @returns {string} JSON string
         */
        exportTasks() {
            return JSON.stringify(tasks.map(task => task.toObject()), null, 2);
        },
        
        /**
         * Import tasks from JSON
         * @param {string} jsonString - JSON string
         * @returns {boolean} Success status
         */
        importTasks(jsonString) {
            try {
                const importedTasks = JSON.parse(jsonString);
                if (!Array.isArray(importedTasks)) {
                    throw new Error('Invalid format: expected array of tasks');
                }
                
                tasks = importedTasks.map(taskObj => Task.fromObject(taskObj));
                saveToStorage();
                updateCounters();
                console.log(`Imported ${tasks.length} tasks`);
                return true;
            } catch (error) {
                console.error('Error importing tasks:', error);
                throw new Error(`Import failed: ${error.message}`);
            }
        },
        
        // Initialize on load
        init: init()
    };
})();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TaskManager;
}