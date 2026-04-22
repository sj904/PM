/**
 * 任务管理类
 * 负责任务的增删改查、筛选和展示
 */
class TaskManager {
    constructor() {
        this.tasks = storage.getItem('tasks') || [];
        this.migrateOldData();
    }

    /**
     * 迁移旧数据（添加新字段）
     */
    migrateOldData() {
        let needsSave = false;
        this.tasks.forEach(task => {
            if (task.module === undefined) {
                task.module = '';
                needsSave = true;
            }
            if (task.version === undefined) {
                task.version = '';
                needsSave = true;
            }
            if (task.environment === undefined) {
                task.environment = '';
                needsSave = true;
            }
            if (task.tags === undefined) {
                task.tags = [];
                needsSave = true;
            }
            if (task.urgent === undefined) {
                task.urgent = 'no';
                needsSave = true;
            }
            if (task.importance === undefined) {
                task.importance = 'medium';
                needsSave = true;
            }
            if (task.requirementType === undefined) {
                task.requirementType = 'other';
                needsSave = true;
            }
        });
        if (needsSave) {
            this.save();
        }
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
            module: task.module || '',
            version: task.version || '',
            environment: task.environment || '',
            tags: task.tags || [],
            deadline: task.deadline || null,
            assignee: task.assignee || '',
            urgent: task.urgent || 'no',
            importance: task.importance || 'medium',
            requirementType: task.requirementType || 'other',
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

        if (filters.status && filters.status !== 'all') {
            filtered = filtered.filter(task => task.status === filters.status);
        }

        if (filters.urgent && filters.urgent !== 'all') {
            filtered = filtered.filter(task => task.urgent === filters.urgent);
        }

        if (filters.importance && filters.importance !== 'all') {
            filtered = filtered.filter(task => task.importance === filters.importance);
        }

        if (filters.requirementType && filters.requirementType !== 'all') {
            filtered = filtered.filter(task => task.requirementType === filters.requirementType);
        }

        if (filters.module && filters.module !== 'all') {
            filtered = filtered.filter(task => task.module === filters.module);
        }

        if (filters.environment && filters.environment !== 'all') {
            filtered = filtered.filter(task => task.environment === filters.environment);
        }

        if (filters.assignee && filters.assignee !== 'all') {
            filtered = filtered.filter(task => task.assignee === filters.assignee);
        }

        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filtered = filtered.filter(task => 
                task.title.toLowerCase().includes(searchTerm) ||
                task.description.toLowerCase().includes(searchTerm) ||
                task.version.toLowerCase().includes(searchTerm) ||
                task.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }

        return filtered;
    }

    /**
     * 获取所有模块选项
     */
    getAllModules() {
        const modules = ['', '前端', '后端', '数据库', 'UI/UX', '移动端', '测试', '运维', '其他'];
        const existingModules = [...new Set(this.tasks.map(task => task.module).filter(m => m && !modules.includes(m)))];
        return [...modules, ...existingModules];
    }

    /**
     * 获取所有环境选项
     */
    getAllEnvironments() {
        const environments = ['', '开发', '测试', '预发布', '生产', '其他'];
        const existingEnvs = [...new Set(this.tasks.map(task => task.environment).filter(e => e && !environments.includes(e)))];
        return [...environments, ...existingEnvs];
    }

    /**
     * 获取所有负责人选项
     */
    getAllAssignees() {
        const assignees = [...new Set(this.tasks.map(task => task.assignee).filter(a => a))];
        return assignees;
    }

    /**
     * 渲染任务列表（表格形式）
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

        taskList.innerHTML = this.renderTaskTable(tasks);
    }

    /**
     * 渲染任务表格
     * @param {Array} tasks - 任务列表
     */
    renderTaskTable(tasks) {
        const statusLabels = {
            'todo': '待办',
            'in_progress': '进行中',
            'review': '审核中',
            'done': '已完成'
        };

        const requirementTypeLabels = {
            'feature': '新功能',
            'bug': '缺陷',
            'optimize': '优化',
            'refactor': '重构',
            'debt': '技术债务',
            'other': '其他'
        };

        const importanceLabels = {
            'high': '高',
            'medium': '中',
            'low': '低'
        };

        const modules = this.getAllModules().filter(m => m);
        const environments = this.getAllEnvironments().filter(e => e);
        const assignees = this.getAllAssignees();

        return `
            <div class="overflow-x-auto">
                <table class="w-full border-collapse">
                    <thead>
                        <tr class="bg-gray-50 border-b border-gray-200">
                            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[200px]">
                                <div class="flex items-center space-x-2">
                                    <span>任务标题</span>
                                </div>
                            </th>
                            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[100px]">
                                <div class="flex items-center space-x-2">
                                    <span>需求类型</span>
                                    <select class="column-filter text-xs border border-gray-300 rounded px-2 py-1 bg-white" data-column="requirementType">
                                        <option value="all">全部</option>
                                        <option value="feature">新功能</option>
                                        <option value="bug">缺陷</option>
                                        <option value="optimize">优化</option>
                                        <option value="refactor">重构</option>
                                        <option value="debt">技术债务</option>
                                        <option value="other">其他</option>
                                    </select>
                                </div>
                            </th>
                            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[90px]">
                                <div class="flex items-center space-x-2">
                                    <span>是否紧急</span>
                                    <select class="column-filter text-xs border border-gray-300 rounded px-2 py-1 bg-white" data-column="urgent">
                                        <option value="all">全部</option>
                                        <option value="yes">是</option>
                                        <option value="no">否</option>
                                    </select>
                                </div>
                            </th>
                            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[90px]">
                                <div class="flex items-center space-x-2">
                                    <span>重要程度</span>
                                    <select class="column-filter text-xs border border-gray-300 rounded px-2 py-1 bg-white" data-column="importance">
                                        <option value="all">全部</option>
                                        <option value="high">高</option>
                                        <option value="medium">中</option>
                                        <option value="low">低</option>
                                    </select>
                                </div>
                            </th>
                            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[100px]">
                                <div class="flex items-center space-x-2">
                                    <span>状态</span>
                                    <select class="column-filter text-xs border border-gray-300 rounded px-2 py-1 bg-white" data-column="status">
                                        <option value="all">全部</option>
                                        <option value="todo">待办</option>
                                        <option value="in_progress">进行中</option>
                                        <option value="review">审核中</option>
                                        <option value="done">已完成</option>
                                    </select>
                                </div>
                            </th>
                            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[80px]">
                                <div class="flex items-center space-x-2">
                                    <span>模块</span>
                                    <select class="column-filter text-xs border border-gray-300 rounded px-2 py-1 bg-white" data-column="module">
                                        <option value="all">全部</option>
                                        ${modules.map(m => `<option value="${m}">${m}</option>`).join('')}
                                    </select>
                                </div>
                            </th>
                            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[80px]">
                                <div class="flex items-center space-x-2">
                                    <span>版本</span>
                                </div>
                            </th>
                            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[80px]">
                                <div class="flex items-center space-x-2">
                                    <span>环境</span>
                                    <select class="column-filter text-xs border border-gray-300 rounded px-2 py-1 bg-white" data-column="environment">
                                        <option value="all">全部</option>
                                        ${environments.map(e => `<option value="${e}">${e}</option>`).join('')}
                                    </select>
                                </div>
                            </th>
                            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[100px]">
                                <div class="flex items-center space-x-2">
                                    <span>截止日期</span>
                                </div>
                            </th>
                            <th class="px-4 py-3 text-left text-sm font-semibold text-gray-700 min-w-[90px]">
                                <div class="flex items-center space-x-2">
                                    <span>负责人</span>
                                    <select class="column-filter text-xs border border-gray-300 rounded px-2 py-1 bg-white" data-column="assignee">
                                        <option value="all">全部</option>
                                        ${assignees.map(a => `<option value="${a}">${a}</option>`).join('')}
                                    </select>
                                </div>
                            </th>
                            <th class="px-4 py-3 text-center text-sm font-semibold text-gray-700 min-w-[120px]">
                                操作
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tasks.map(task => {
                            const deadlineText = task.deadline ? 
                                new Date(task.deadline).toLocaleDateString('zh-CN') : '-';
                            const isOverdue = task.deadline && 
                                new Date(task.deadline) < new Date() && 
                                task.status !== 'done';

                            return `
                                <tr class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                    <td class="px-4 py-3">
                                        <div class="max-w-[250px]">
                                            <div class="font-medium text-gray-800 truncate" title="${task.title}">
                                                ${task.title}
                                            </div>
                                            ${task.description ? `
                                                <div class="text-xs text-gray-500 truncate mt-1" title="${task.description}">
                                                    ${task.description}
                                                </div>
                                            ` : ''}
                                        </div>
                                    </td>
                                    <td class="px-4 py-3">
                                        <span class="tag tag-type-${task.requirementType}">
                                            ${requirementTypeLabels[task.requirementType] || '其他'}
                                        </span>
                                    </td>
                                    <td class="px-4 py-3">
                                        <span class="tag ${task.urgent === 'yes' ? 'tag-urgent-yes' : 'tag-urgent-no'}">
                                            ${task.urgent === 'yes' ? '是' : '否'}
                                        </span>
                                    </td>
                                    <td class="px-4 py-3">
                                        <span class="tag tag-importance-${task.importance}">
                                            ${importanceLabels[task.importance] || '中'}
                                        </span>
                                    </td>
                                    <td class="px-4 py-3">
                                        <span class="tag tag-status-${task.status}">
                                            ${statusLabels[task.status]}
                                        </span>
                                    </td>
                                    <td class="px-4 py-3 text-sm text-gray-700">
                                        ${task.module || '-'}
                                    </td>
                                    <td class="px-4 py-3 text-sm text-gray-700">
                                        ${task.version || '-'}
                                    </td>
                                    <td class="px-4 py-3 text-sm text-gray-700">
                                        ${task.environment || '-'}
                                    </td>
                                    <td class="px-4 py-3 text-sm ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-700'}">
                                        ${deadlineText}
                                    </td>
                                    <td class="px-4 py-3 text-sm text-gray-700">
                                        ${task.assignee || '-'}
                                    </td>
                                    <td class="px-4 py-3">
                                        <div class="flex items-center justify-center space-x-2">
                                            <button class="task-edit-btn text-blue-500 hover:text-blue-700 p-1 text-sm" data-id="${task.id}" title="编辑">
                                                ✏️ 编辑
                                            </button>
                                            <button class="task-delete-btn text-red-500 hover:text-red-700 p-1 text-sm" data-id="${task.id}" title="删除">
                                                🗑️ 删除
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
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

        const modules = this.getAllModules();
        const environments = this.getAllEnvironments();

        const modalContent = `
            <div class="modal-header">
                <h2 class="text-lg font-semibold text-gray-800">${isEdit ? '编辑任务' : '新建任务'}</h2>
                <button class="modal-close-btn text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>
            <div class="modal-body">
                <form id="taskForm">
                    <div class="form-group">
                        <label class="form-label">任务标题 <span class="text-red-500">*</span></label>
                        <input type="text" name="title" class="form-input" placeholder="请输入任务标题" value="${task ? task.title : ''}" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">任务描述</label>
                        <textarea name="description" class="form-input form-textarea" placeholder="请输入任务描述">${task ? task.description : ''}</textarea>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                            <label class="form-label">需求类型 <span class="text-red-500">*</span></label>
                            <select name="requirementType" class="form-input form-select" required>
                                <option value="">请选择需求类型</option>
                                <option value="feature" ${task && task.requirementType === 'feature' ? 'selected' : ''}>新功能</option>
                                <option value="bug" ${task && task.requirementType === 'bug' ? 'selected' : ''}>缺陷</option>
                                <option value="optimize" ${task && task.requirementType === 'optimize' ? 'selected' : ''}>优化</option>
                                <option value="refactor" ${task && task.requirementType === 'refactor' ? 'selected' : ''}>重构</option>
                                <option value="debt" ${task && task.requirementType === 'debt' ? 'selected' : ''}>技术债务</option>
                                <option value="other" ${task && task.requirementType === 'other' ? 'selected' : ''}>其他</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">状态 <span class="text-red-500">*</span></label>
                            <select name="status" class="form-input form-select" required>
                                <option value="todo" ${task && task.status === 'todo' ? 'selected' : ''}>待办</option>
                                <option value="in_progress" ${task && task.status === 'in_progress' ? 'selected' : ''}>进行中</option>
                                <option value="review" ${task && task.status === 'review' ? 'selected' : ''}>审核中</option>
                                <option value="done" ${task && task.status === 'done' ? 'selected' : ''}>已完成</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                            <label class="form-label">是否紧急 <span class="text-red-500">*</span></label>
                            <select name="urgent" class="form-input form-select" required>
                                <option value="">请选择</option>
                                <option value="yes" ${task && task.urgent === 'yes' ? 'selected' : ''}>是</option>
                                <option value="no" ${!task || task.urgent === 'no' ? 'selected' : ''}>否</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">重要程度 <span class="text-red-500">*</span></label>
                            <select name="importance" class="form-input form-select" required>
                                <option value="">请选择</option>
                                <option value="high" ${task && task.importance === 'high' ? 'selected' : ''}>高</option>
                                <option value="medium" ${!task || task.importance === 'medium' ? 'selected' : ''}>中</option>
                                <option value="low" ${task && task.importance === 'low' ? 'selected' : ''}>低</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                            <label class="form-label">模块</label>
                            <select name="module" class="form-input form-select">
                                <option value="">请选择模块</option>
                                ${modules.map(m => `<option value="${m}" ${task && task.module === m ? 'selected' : ''}>${m || '无'}</option>`).join('')}
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">版本</label>
                            <input type="text" name="version" class="form-input" placeholder="例如: v1.0" value="${task ? task.version : ''}">
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4">
                        <div class="form-group">
                            <label class="form-label">环境</label>
                            <select name="environment" class="form-input form-select">
                                <option value="">请选择环境</option>
                                ${environments.map(e => `<option value="${e}" ${task && task.environment === e ? 'selected' : ''}>${e || '无'}</option>`).join('')}
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">负责人 <span class="text-red-500">*</span></label>
                            <input type="text" name="assignee" class="form-input" placeholder="请输入负责人" value="${task ? task.assignee : ''}" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">截止日期 <span class="text-red-500">*</span></label>
                        <input type="date" name="deadline" class="form-input" value="${task && task.deadline ? task.deadline.split('T')[0] : ''}" required>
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
