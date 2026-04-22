/**
 * 看板管理类
 * 自动按任务状态分类汇总，支持拖拽更新状态
 */
class KanbanManager {
    constructor() {
        this.draggedTask = null;
        this.statusConfig = [
            { status: 'todo', name: '待办', color: '#6b7280' },
            { status: 'in_progress', name: '进行中', color: '#3b82f6' },
            { status: 'review', name: '审核中', color: '#f59e0b' },
            { status: 'done', name: '已完成', color: '#10b981' }
        ];
    }

    /**
     * 根据状态获取任务列表
     * @param {string} status - 任务状态
     */
    getTasksByStatus(status) {
        const allTasks = taskManager.getAllTasks();
        return allTasks.filter(task => task.status === status);
    }

    /**
     * 获取所有看板列数据
     */
    getColumns() {
        return this.statusConfig.map(config => ({
            ...config,
            tasks: this.getTasksByStatus(config.status)
        }));
    }

    /**
     * 渲染看板
     */
    render() {
        const kanbanBoard = document.getElementById('kanbanBoard');
        const columns = this.getColumns();

        kanbanBoard.innerHTML = columns.map(column => this.renderColumn(column)).join('');
        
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

        const statusClass = {
            'todo': 'todo',
            'in_progress': 'in_progress',
            'review': 'review',
            'done': 'done'
        };

        return `
            <div class="kanban-column" data-column-status="${column.status}">
                <div class="kanban-column-header">
                    <div class="flex items-center space-x-2">
                        <span class="w-3 h-3 rounded-full" style="background-color: ${column.color}"></span>
                        <span class="text-sm font-semibold text-gray-700">${column.name}</span>
                        <span class="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">${column.tasks.length}</span>
                    </div>
                </div>
                
                <div class="kanban-tasks" data-column-status="${column.status}">
                    ${column.tasks.length === 0 ? 
                        `<div class="text-center text-gray-400 text-sm py-4">拖拽任务到此处</div>` :
                        column.tasks.map(task => `
                            <div class="kanban-task-card" draggable="true" data-task-id="${task.id}" data-original-status="${task.status}">
                                <div class="font-medium text-sm text-gray-800 mb-2">${task.title}</div>
                                ${task.description ? `
                                    <div class="text-xs text-gray-500 mb-2 line-clamp-2">${task.description}</div>
                                ` : ''}
                                <div class="flex items-center justify-between text-xs mb-2">
                                    <span class="tag tag-priority-${task.priority}">${priorityLabels[task.priority]}</span>
                                    ${task.deadline ? 
                                        `<span class="text-gray-500">${new Date(task.deadline).toLocaleDateString('zh-CN')}</span>` : 
                                        ''
                                    }
                                </div>
                                <div class="flex flex-wrap gap-1">
                                    ${task.module ? `<span class="tag bg-blue-50 text-blue-600 text-xs">${task.module}</span>` : ''}
                                    ${task.version ? `<span class="tag bg-purple-50 text-purple-600 text-xs">${task.version}</span>` : ''}
                                    ${task.environment ? `<span class="tag bg-green-50 text-green-600 text-xs">${task.environment}</span>` : ''}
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
                    originalStatus: card.dataset.originalStatus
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

                const toStatus = list.dataset.columnStatus;
                const { taskId, originalStatus } = this.draggedTask;

                // 如果目标状态和原状态不同，更新任务状态
                if (toStatus !== originalStatus) {
                    taskManager.updateTask(taskId, { status: toStatus });
                }

                // 重新渲染
                this.render();
            });
        });
    }

    /**
     * 显示模态框（保留接口兼容性）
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
