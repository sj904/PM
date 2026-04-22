/**
 * 任务管理类
 * 负责任务的增删改查、筛选和展示
 */
class TaskManager {
    constructor() {
        this.tasks = storage.getItem('tasks') || [];
    }

    /**
     * 获取所有任务
     */
    getAllTasks() {
        return this.tasks;
    }

    /**
     * 获取单个任务
     * @param {string} id - 任务ID
     */
    getTask(id) {
        return this.tasks.find(task => task.id === id);
    }

    /**
     * 添加任务
     * @param {Object} task - 任务对象
     */
    addTask(task) {
        const newTask = {
            id: storage.generateId(),
            title: task.title,
            description: task.description || '',
            status: task.status || 'todo',
            priority: task.priority || 'medium',
            tags: task.tags || [],
            deadline: task.deadline || null,
            assignee: task.assignee || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.tasks.unshift(newTask);
        this.save();
        return newTask;
    }

    /**
     * 更新任务
     * @param {string} id - 任务ID
     * @param {Object} updates - 更新内容
     */
    updateTask(id, updates) {
        const index = this.tasks.findIndex(task => task.id === id);
        if (index !== -1) {
            this.tasks[index] = {
                ...this.tasks[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            this.save();
            return this.tasks[index];
        }
        return null;
    }

    /**
     * 删除任务
     * @param {string} id - 任务ID
     */
    deleteTask(id) {
        const index = this.tasks.findIndex(task => task.id === id);
        if (index !== -1) {
            this.tasks.splice(index, 1);
            this.save();
            return true;
        }
        return false;
    }

    /**
     * 保存任务到本地存储
     */
    save() {
        storage.setItem('tasks', this.tasks);
    }

    /**
     * 筛选任务
     * @param {Object} filters - 筛选条件
     */
    filterTasks(filters) {
        let filtered = [...this.tasks];

        // 按状态筛选
        if (filters.status && filters.status !== 'all') {
            filtered = filtered.filter(task => task.status === filters.status);
        }

        // 按优先级筛选
        if (filters.priority && filters.priority !== 'all') {
            filtered = filtered.filter(task => task.priority === filters.priority);
        }

        // 按关键词搜索
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filtered = filtered.filter(task => 
                task.title.toLowerCase().includes(searchTerm) ||
                task.description.toLowerCase().includes(searchTerm) ||
                task.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }

        return filtered;
    }

    /**
     * 渲染任务列表
     * @param {Array} tasks - 任务列表
     */
    render(tasks) {
        const taskList = document.getElementById('taskList');
        
        if (tasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📋</div>
                    <h3 class="text-lg font-medium mb-2">暂无任务</h3>
                    <p class="text-gray-500">点击右上角的"新建任务"按钮创建您的第一个任务</p>
                </div>
            `;
            return;
        }

        taskList.innerHTML = tasks.map(task => this.renderTaskCard(task)).join('');
    }

    /**
     * 渲染单个任务卡片
     * @param {Object} task - 任务对象
     */
    renderTaskCard(task) {
        const statusLabels = {
            'todo': '待办',
            'in_progress': '进行中',
            'review': '审核中',
            'done': '已完成'
        };

        const priorityLabels = {
            'low': '低',
            'medium': '中',
            'high': '高',
            'urgent': '紧急'
        };

        const deadlineText = task.deadline ? 
            new Date(task.deadline).toLocaleDateString('zh-CN') : '未设置';
        
        const isOverdue = task.deadline && 
            new Date(task.deadline) < new Date() && 
            task.status !== 'done';

        return `
            <div class="task-card" data-id="${task.id}">
                <div class="flex items-start justify-between mb-3">
                    <div class="flex-1">
                        <h3 class="font-semibold text-gray-800 mb-2">${task.title}</h3>
                        <p class="text-sm text-gray-600 mb-3">${task.description || '暂无描述'}</p>
                    </div>
                    <div class="flex items-center space-x-2 ml-4">
                        <button class="task-edit-btn text-gray-500 hover:text-blue-500 p-1" data-id="${task.id}" title="编辑">
                            ✏️
                        </button>
                        <button class="task-delete-btn text-gray-500 hover:text-red-500 p-1" data-id="${task.id}" title="删除">
                            🗑️
                        </button>
                    </div>
                </div>
                
                <div class="flex items-center space-x-4 text-sm">
                    <span class="tag tag-status-${task.status}">${statusLabels[task.status]}</span>
                    <span class="tag tag-priority-${task.priority}">优先级: ${priorityLabels[task.priority]}</span>
                </div>
                
                <div class="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                    <div class="flex items-center space-x-4">
                        <span>截止日期: <span class="${isOverdue ? 'text-red-500 font-medium' : ''}">${deadlineText}</span></span>
                        ${task.assignee ? `<span>负责人: ${task.assignee}</span>` : ''}
                    </div>
                    ${task.tags && task.tags.length > 0 ? 
                        `<div class="flex items-center space-x-1">
                            ${task.tags.map(tag => `<span class="bg-gray-100 px-2 py-0.5 rounded text-gray-600">${tag}</span>`).join('')}
                        </div>` : 
                        ''
                    }
                </div>
            </div>
        `;
    }

    /**
     * 显示新建/编辑任务模态框
     * @param {string} taskId - 任务ID（编辑时使用）
     */
    showTaskModal(taskId = null) {
        const isEdit = taskId !== null;
        const task = isEdit ? this.getTask(taskId) : null;

        const modalContent = `
            <div class="modal-header">
                <h2 class="text-lg font-semibold text-gray-800">${isEdit ? '编辑任务' : '新建任务'}</h2>
                <button class="modal-close-btn text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>
            <div class="modal-body">
                <form id="taskForm">
                    <div class="form-group">
                        <label class="form-label">任务标题 *</label>
                        <input type="text" name="title" class="form-input" placeholder="输入任务标题" value="${task ? task.title : ''}" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">任务描述</label>
                        <textarea name="description" class="form-input form-textarea" placeholder="输入任务描述">${task ? task.description : ''}</textarea>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                            <label class="form-label">状态</label>
                            <select name="status" class="form-input form-select">
                                <option value="todo" ${task && task.status === 'todo' ? 'selected' : ''}>待办</option>
                                <option value="in_progress" ${task && task.status === 'in_progress' ? 'selected' : ''}>进行中</option>
                                <option value="review" ${task && task.status === 'review' ? 'selected' : ''}>审核中</option>
                                <option value="done" ${task && task.status === 'done' ? 'selected' : ''}>已完成</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">优先级</label>
                            <select name="priority" class="form-input form-select">
                                <option value="low" ${task && task.priority === 'low' ? 'selected' : ''}>低</option>
                                <option value="medium" ${task && task.priority === 'medium' ? 'selected' : ''}>中</option>
                                <option value="high" ${task && task.priority === 'high' ? 'selected' : ''}>高</option>
                                <option value="urgent" ${task && task.priority === 'urgent' ? 'selected' : ''}>紧急</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                            <label class="form-label">截止日期</label>
                            <input type="date" name="deadline" class="form-input" value="${task && task.deadline ? task.deadline.split('T')[0] : ''}">
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">负责人</label>
                            <input type="text" name="assignee" class="form-input" placeholder="输入负责人" value="${task ? task.assignee : ''}">
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">标签（用逗号分隔）</label>
                        <input type="text" name="tags" class="form-input" placeholder="例如: 前端, 紧急, 重要" value="${task && task.tags ? task.tags.join(', ') : ''}">
                    </div>
                    
                    <input type="hidden" name="taskId" value="${taskId || ''}">
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-cancel-btn">取消</button>
                <button class="btn btn-primary task-save-btn">保存</button>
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

// 实例化任务管理对象
const taskManager = new TaskManager();
