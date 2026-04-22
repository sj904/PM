/**
 * 看板管理类
 * 负责看板列的管理和任务拖拽功能
 */
class KanbanManager {
    constructor() {
        this.columns = storage.getItem('kanbanColumns') || [];
        this.draggedTask = null;
    }

    /**
     * 获取所有看板列
     */
    getAllColumns() {
        return this.columns;
    }

    /**
     * 获取单个看板列
     * @param {string} id - 列ID
     */
    getColumn(id) {
        return this.columns.find(column => column.id === id);
    }

    /**
     * 添加看板列
     * @param {string} name - 列名
     */
    addColumn(name) {
        const newColumn = {
            id: storage.generateId(),
            name: name,
            tasks: []
        };
        
        this.columns.push(newColumn);
        this.save();
        return newColumn;
    }

    /**
     * 更新看板列
     * @param {string} id - 列ID
     * @param {Object} updates - 更新内容
     */
    updateColumn(id, updates) {
        const index = this.columns.findIndex(column => column.id === id);
        if (index !== -1) {
            this.columns[index] = {
                ...this.columns[index],
                ...updates
            };
            this.save();
            return this.columns[index];
        }
        return null;
    }

    /**
     * 删除看板列
     * @param {string} id - 列ID
     */
    deleteColumn(id) {
        const index = this.columns.findIndex(column => column.id === id);
        if (index !== -1) {
            this.columns.splice(index, 1);
            this.save();
            return true;
        }
        return false;
    }

    /**
     * 添加任务到看板列
     * @param {string} columnId - 列ID
     * @param {Object} task - 任务对象
     */
    addTaskToColumn(columnId, task) {
        const column = this.getColumn(columnId);
        if (column) {
            column.tasks.unshift(task);
            this.save();
            return true;
        }
        return false;
    }

    /**
     * 从看板列移除任务
     * @param {string} columnId - 列ID
     * @param {string} taskId - 任务ID
     */
    removeTaskFromColumn(columnId, taskId) {
        const column = this.getColumn(columnId);
        if (column) {
            const taskIndex = column.tasks.findIndex(task => task.id === taskId);
            if (taskIndex !== -1) {
                column.tasks.splice(taskIndex, 1);
                this.save();
                return true;
            }
        }
        return false;
    }

    /**
     * 移动任务到另一个列
     * @param {string} fromColumnId - 源列ID
     * @param {string} toColumnId - 目标列ID
     * @param {string} taskId - 任务ID
     * @param {number} targetIndex - 目标位置索引
     */
    moveTask(fromColumnId, toColumnId, taskId, targetIndex = 0) {
        const fromColumn = this.getColumn(fromColumnId);
        const toColumn = this.getColumn(toColumnId);
        
        if (!fromColumn || !toColumn) return false;
        
        // 从源列移除任务
        const taskIndex = fromColumn.tasks.findIndex(task => task.id === taskId);
        if (taskIndex === -1) return false;
        
        const task = fromColumn.tasks.splice(taskIndex, 1)[0];
        
        // 添加到目标列
        if (toColumnId === fromColumnId) {
            // 同一列内移动
            const newIndex = targetIndex > taskIndex ? targetIndex - 1 : targetIndex;
            fromColumn.tasks.splice(newIndex, 0, task);
        } else {
            // 不同列之间移动
            toColumn.tasks.splice(targetIndex, 0, task);
        }
        
        this.save();
        return true;
    }

    /**
     * 保存看板数据到本地存储
     */
    save() {
        storage.setItem('kanbanColumns', this.columns);
    }

    /**
     * 渲染看板
     */
    render() {
        const kanbanBoard = document.getElementById('kanbanBoard');
        
        if (this.columns.length === 0) {
            kanbanBoard.innerHTML = `
                <div class="empty-state w-full">
                    <div class="empty-state-icon">📊</div>
                    <h3 class="text-lg font-medium mb-2">暂无看板列</h3>
                    <p class="text-gray-500">点击右上角的"新建看板列"按钮创建您的第一个看板列</p>
                </div>
            `;
            return;
        }

        kanbanBoard.innerHTML = this.columns.map(column => this.renderColumn(column)).join('');
        
        // 绑定拖拽事件
        this.bindDragEvents();
    }

    /**
     * 渲染单个看板列
     * @param {Object} column - 看板列对象
     */
    renderColumn(column) {
        const priorityLabels = {
            'low': '低',
            'medium': '中',
            'high': '高',
            'urgent': '紧急'
        };

        return `
            <div class="kanban-column" data-column-id="${column.id}">
                <div class="kanban-column-header">
                    <div class="flex items-center space-x-2">
                        <span class="text-sm font-semibold text-gray-700">${column.name}</span>
                        <span class="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">${column.tasks.length}</span>
                    </div>
                    <div class="flex items-center space-x-1">
                        <button class="kanban-edit-btn text-gray-500 hover:text-blue-500 p-1 text-sm" data-column-id="${column.id}" title="编辑">
                            ✏️
                        </button>
                        <button class="kanban-delete-btn text-gray-500 hover:text-red-500 p-1 text-sm" data-column-id="${column.id}" title="删除">
                            🗑️
                        </button>
                    </div>
                </div>
                
                <div class="kanban-tasks" data-column-id="${column.id}">
                    ${column.tasks.length === 0 ? 
                        `<div class="text-center text-gray-400 text-sm py-4">拖拽任务到此处</div>` :
                        column.tasks.map(task => `
                            <div class="kanban-task-card" draggable="true" data-task-id="${task.id}" data-column-id="${column.id}">
                                <div class="font-medium text-sm text-gray-800 mb-2">${task.title}</div>
                                <div class="flex items-center justify-between text-xs">
                                    <span class="tag tag-priority-${task.priority}">${priorityLabels[task.priority]}</span>
                                    ${task.deadline ? 
                                        `<span class="text-gray-500">${new Date(task.deadline).toLocaleDateString('zh-CN')}</span>` : 
                                        ''
                                    }
                                </div>
                                ${task.tags && task.tags.length > 0 ? 
                                    `<div class="flex items-center space-x-1 mt-2">
                                        ${task.tags.map(tag => `<span class="bg-gray-100 px-1.5 py-0.5 rounded text-gray-600 text-xs">${tag}</span>`).join('')}
                                    </div>` : 
                                    ''
                                }
                            </div>
                        `).join('')
                    }
                </div>
                
                <button class="kanban-add-task-btn w-full mt-3 text-sm text-gray-500 hover:text-blue-500 hover:bg-blue-50 py-2 rounded transition-colors" data-column-id="${column.id}">
                    ➕ 添加任务
                </button>
            </div>
        `;
    }

    /**
     * 绑定拖拽事件
     */
    bindDragEvents() {
        const taskCards = document.querySelectorAll('.kanban-task-card');
        const taskLists = document.querySelectorAll('.kanban-tasks');

        // 任务卡片拖拽事件
        taskCards.forEach(card => {
            card.addEventListener('dragstart', (e) => {
                this.draggedTask = {
                    taskId: card.dataset.taskId,
                    fromColumnId: card.dataset.columnId
                };
                card.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            });

            card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
                this.draggedTask = null;
            });
        });

        // 任务列表拖拽事件
        taskLists.forEach(list => {
            list.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                list.classList.add('drag-over');
            });

            list.addEventListener('dragleave', () => {
                list.classList.remove('drag-over');
            });

            list.addEventListener('drop', (e) => {
                e.preventDefault();
                list.classList.remove('drag-over');

                if (!this.draggedTask) return;

                const toColumnId = list.dataset.columnId;
                const { taskId, fromColumnId } = this.draggedTask;

                // 计算放置位置
                const cards = [...list.querySelectorAll('.kanban-task-card:not(.dragging)')];
                const targetIndex = cards.findIndex(card => {
                    const rect = card.getBoundingClientRect();
                    return e.clientY < rect.top + rect.height / 2;
                });

                const finalIndex = targetIndex === -1 ? cards.length : targetIndex;

                // 移动任务
                this.moveTask(fromColumnId, toColumnId, taskId, finalIndex);

                // 重新渲染
                this.render();
            });
        });
    }

    /**
     * 显示新建/编辑看板列模态框
     * @param {string} columnId - 列ID（编辑时使用）
     */
    showColumnModal(columnId = null) {
        const isEdit = columnId !== null;
        const column = isEdit ? this.getColumn(columnId) : null;

        const modalContent = `
            <div class="modal-header">
                <h2 class="text-lg font-semibold text-gray-800">${isEdit ? '编辑看板列' : '新建看板列'}</h2>
                <button class="modal-close-btn text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>
            <div class="modal-body">
                <form id="columnForm">
                    <div class="form-group">
                        <label class="form-label">列名称 *</label>
                        <input type="text" name="name" class="form-input" placeholder="输入列名称" value="${column ? column.name : ''}" required>
                    </div>
                    <input type="hidden" name="columnId" value="${columnId || ''}">
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-cancel-btn">取消</button>
                <button class="btn btn-primary column-save-btn">保存</button>
            </div>
        `;

        this.showModal(modalContent);
    }

    /**
     * 显示添加任务到看板列模态框
     * @param {string} columnId - 列ID
     */
    showAddTaskModal(columnId) {
        // 从任务列表中获取所有任务（排除已在看板中的任务）
        const allTasks = taskManager.getAllTasks();
        const kanbanTaskIds = new Set();
        
        this.columns.forEach(column => {
            column.tasks.forEach(task => kanbanTaskIds.add(task.id));
        });

        const availableTasks = allTasks.filter(task => !kanbanTaskIds.has(task.id));

        const modalContent = `
            <div class="modal-header">
                <h2 class="text-lg font-semibold text-gray-800">添加任务到看板</h2>
                <button class="modal-close-btn text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>
            <div class="modal-body">
                ${availableTasks.length === 0 ? 
                    `<div class="text-center py-8">
                        <p class="text-gray-500 mb-4">暂无可用任务，请先创建任务</p>
                        <button class="btn btn-primary" id="createNewTaskBtn">创建新任务</button>
                    </div>` :
                    `<div class="space-y-2 max-h-96 overflow-y-auto">
                        ${availableTasks.map(task => `
                            <div class="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors task-select-item" data-task-id="${task.id}">
                                <div class="flex-1">
                                    <div class="font-medium text-sm">${task.title}</div>
                                    <div class="text-xs text-gray-500">${task.description || '无描述'}</div>
                                </div>
                                <span class="tag tag-priority-${task.priority} ml-2">${task.priority}</span>
                            </div>
                        `).join('')}
                    </div>`
                }
                <input type="hidden" name="columnId" value="${columnId}">
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-cancel-btn">取消</button>
            </div>
        `;

        this.showModal(modalContent);
    }

    /**
     * 显示模态框
     * @param {string} content - 模态框内容
     */
    showModal(content) {
        const modalContainer = document.getElementById('modalContainer');
        const modalContent = modalContainer.querySelector('.relative');
        
        modalContent.innerHTML = content;
        modalContainer.classList.remove('hidden');
    }

    /**
     * 关闭模态框
     */
    closeModal() {
        const modalContainer = document.getElementById('modalContainer');
        modalContainer.classList.add('hidden');
    }
}

// 实例化看板管理对象
const kanbanManager = new KanbanManager();
