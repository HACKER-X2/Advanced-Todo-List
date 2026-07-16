// Task class used by TaskManager and UI
class Task {
    constructor(id, name, status = 'pending', createdAt = new Date()) {
        this.id = id;
        this.name = name;
        this.status = status;
        this.createdAt = (createdAt instanceof Date) ? createdAt : new Date(createdAt);
    }

    toggleStatus() {
        this.status = this.status === 'pending' ? 'completed' : 'pending';
        return this.status;
    }

    updateName(newName) {
        if (!newName || !newName.toString().trim()) return false;
        this.name = newName.toString().trim();
        return true;
    }

    getFormattedDate() {
        return this.createdAt.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    toObject() {
        return {
            id: this.id,
            name: this.name,
            status: this.status,
            createdAt: this.createdAt.toISOString()
        };
    }

    static fromObject(obj) {
        return new Task(obj.id, obj.name, obj.status, new Date(obj.createdAt));
    }
}

// Expose to CommonJS if available
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Task;
}
