/**
 * 主应用类
 * 协调各个模块的交互和事件处理
 */
class App {
    constructor() {
        this.currentView = 'tasks';
        this.init();
    }

    /**
     * 初始化应用
     */
    init() {
        this.bindNavigationEvents();
        this.bindTaskEvents();
        this.bindKanbanEvents();
        this.bindPrototypeEvents();
        this.bindKnowledgeEvents();
        this.bindModalEvents();
        this.bindImportExportEvents();
        
        // 初始渲染任务列表
        this.renderTasks();
    }

    // ========== 视图切换 ==========

    /**
     * 绑定导航事件
     */
    bindNavigationEvents() {
        const navButtons = document.querySelectorAll('.nav-btn');
        
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                this.switchView(view);
            });
        });
    }

    /**
     * 切换视图
     * @param {string} viewName - 视图名称
     */
    switchView(viewName) {
        // 隐藏所有视图
        const views = document.querySelectorAll('.view');
        views.forEach(view => view.classList.add('hidden'));

        // 显示目标视图
        const targetView = document.getElementById(`${viewName}View`);
        if (targetView) {
            targetView.classList.remove('hidden');
        }

        // 更新导航按钮状态
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            if (btn.dataset.view === viewName) {
                btn.classList.add('bg-blue-500', 'text-white');
                btn.classList.remove('text-gray-600');
            } else {
                btn.classList.remove('bg-blue-500', 'text-white');
                btn.classList.add('text-gray-600');
            }
        });

        this.currentView = viewName;

        // 渲染对应视图的数据
        switch (viewName) {
            case 'tasks':
                this.renderTasks();
                break;
            case 'kanban':
                this.renderKanban();
                break;
            case 'prototypes':
                this.renderPrototypes();
                break;
            case 'knowledge':
                this.renderKnowledge();
                break;
        }
    }

    // ========== 任务管理 ==========

    /**
     * 绑定任务相关事件
     */
    bindTaskEvents() {
        // 新建任务按钮
        const addTaskBtn = document.getElementById('addTaskBtn');
        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', () => {
                taskManager.showTaskModal();
            });
        }

        // 任务筛选
        const statusFilter = document.getElementById('taskStatusFilter');
        const priorityFilter = document.getElementById('taskPriorityFilter');
        const searchInput = document.getElementById('taskSearch');

        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.renderTasks());
        }
        if (priorityFilter) {
            priorityFilter.addEventListener('change', () => this.renderTasks());
        }
        if (searchInput) {
            searchInput.addEventListener('input', () => this.renderTasks());
        }

        // 任务列表事件委托
        const taskList = document.getElementById('taskList');
        if (taskList) {
            taskList.addEventListener('click', (e) => {
                // 编辑任务
                const editBtn = e.target.closest('.task-edit-btn');
                if (editBtn) {
                    const taskId = editBtn.dataset.id;
                    taskManager.showTaskModal(taskId);
                }

                // 删除任务
                const deleteBtn = e.target.closest('.task-delete-btn');
                if (deleteBtn) {
                    const taskId = deleteBtn.dataset.id;
                    if (confirm('确定要删除这个任务吗？')) {
                        taskManager.deleteTask(taskId);
                        this.renderTasks();
                    }
                }
            });
        }
    }

    /**
     * 渲染任务列表
     */
    renderTasks() {
        const statusFilter = document.getElementById('taskStatusFilter');
        const priorityFilter = document.getElementById('taskPriorityFilter');
        const searchInput = document.getElementById('taskSearch');

        const filters = {
            status: statusFilter?.value || 'all',
            priority: priorityFilter?.value || 'all',
            search: searchInput?.value || ''
        };

        const filteredTasks = taskManager.filterTasks(filters);
        taskManager.render(filteredTasks);
    }

    /**
     * 保存任务
     */
    saveTask() {
        const form = document.getElementById('taskForm');
        if (!form) return;

        const formData = new FormData(form);
        const taskId = formData.get('taskId');
        
        const tagsInput = formData.get('tags');
        const tags = tagsInput ? tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag) : [];

        const taskData = {
            title: formData.get('title'),
            description: formData.get('description'),
            status: formData.get('status'),
            priority: formData.get('priority'),
            deadline: formData.get('deadline') || null,
            assignee: formData.get('assignee'),
            tags: tags
        };

        if (taskId) {
            // 编辑任务
            taskManager.updateTask(taskId, taskData);
        } else {
            // 新建任务
            taskManager.addTask(taskData);
        }

        taskManager.closeModal();
        this.renderTasks();
    }

    // ========== 看板管理 ==========

    /**
     * 绑定看板相关事件
     */
    bindKanbanEvents() {
        // 新建看板列按钮
        const addColumnBtn = document.getElementById('addKanbanColumnBtn');
        if (addColumnBtn) {
            addColumnBtn.addEventListener('click', () => {
                kanbanManager.showColumnModal();
            });
        }

        // 看板事件委托
        const kanbanBoard = document.getElementById('kanbanBoard');
        if (kanbanBoard) {
            kanbanBoard.addEventListener('click', (e) => {
                // 编辑看板列
                const editBtn = e.target.closest('.kanban-edit-btn');
                if (editBtn) {
                    const columnId = editBtn.dataset.columnId;
                    kanbanManager.showColumnModal(columnId);
                }

                // 删除看板列
                const deleteBtn = e.target.closest('.kanban-delete-btn');
                if (deleteBtn) {
                    const columnId = deleteBtn.dataset.columnId;
                    if (confirm('确定要删除这个看板列吗？列中的任务也会被删除。')) {
                        kanbanManager.deleteColumn(columnId);
                        this.renderKanban();
                    }
                }

                // 添加任务到看板
                const addTaskBtn = e.target.closest('.kanban-add-task-btn');
                if (addTaskBtn) {
                    const columnId = addTaskBtn.dataset.columnId;
                    kanbanManager.showAddTaskModal(columnId);
                }
            });
        }
    }

    /**
     * 渲染看板
     */
    renderKanban() {
        kanbanManager.render();
    }

    /**
     * 保存看板列
     */
    saveColumn() {
        const form = document.getElementById('columnForm');
        if (!form) return;

        const formData = new FormData(form);
        const columnId = formData.get('columnId');
        const name = formData.get('name');

        if (columnId) {
            kanbanManager.updateColumn(columnId, { name });
        } else {
            kanbanManager.addColumn(name);
        }

        kanbanManager.closeModal();
        this.renderKanban();
    }

    // ========== 原型管理 ==========

    /**
     * 绑定原型相关事件
     */
    bindPrototypeEvents() {
        // 新建原型按钮
        const addPrototypeBtn = document.getElementById('addPrototypeBtn');
        if (addPrototypeBtn) {
            addPrototypeBtn.addEventListener('click', () => {
                prototypeManager.showPrototypeModal();
            });
        }

        // 原型列表事件委托
        const prototypeList = document.getElementById('prototypeList');
        if (prototypeList) {
            prototypeList.addEventListener('click', (e) => {
                // 查看原型详情
                const viewBtn = e.target.closest('.prototype-view-btn');
                if (viewBtn) {
                    const prototypeId = viewBtn.dataset.id;
                    prototypeManager.showPrototypeDetailModal(prototypeId);
                }

                // 编辑原型
                const editBtn = e.target.closest('.prototype-edit-btn');
                if (editBtn) {
                    const prototypeId = editBtn.dataset.id;
                    prototypeManager.showPrototypeModal(prototypeId);
                }

                // 删除原型
                const deleteBtn = e.target.closest('.prototype-delete-btn');
                if (deleteBtn) {
                    const prototypeId = deleteBtn.dataset.id;
                    if (confirm('确定要删除这个原型吗？')) {
                        prototypeManager.deletePrototype(prototypeId);
                        this.renderPrototypes();
                    }
                }
            });
        }
    }

    /**
     * 渲染原型列表
     */
    renderPrototypes() {
        prototypeManager.render();
    }

    /**
     * 保存原型
     */
    savePrototype() {
        const form = document.getElementById('prototypeForm');
        if (!form) return;

        const formData = new FormData(form);
        const prototypeId = formData.get('prototypeId');

        const prototypeData = {
            title: formData.get('title'),
            description: formData.get('description'),
            type: formData.get('type')
        };

        if (!prototypeId) {
            // 新建原型时包含版本信息
            prototypeData.version = formData.get('version');
            prototypeData.versionDescription = formData.get('versionDescription');
        }

        if (prototypeId) {
            prototypeManager.updatePrototype(prototypeId, prototypeData);
        } else {
            prototypeManager.addPrototype(prototypeData);
        }

        prototypeManager.closeModal();
        this.renderPrototypes();
    }

    // ========== 知识库 ==========

    /**
     * 绑定知识库相关事件
     */
    bindKnowledgeEvents() {
        // 新建文档按钮
        const addKnowledgeBtn = document.getElementById('addKnowledgeBtn');
        if (addKnowledgeBtn) {
            addKnowledgeBtn.addEventListener('click', () => {
                knowledgeBase.showDocumentModal();
            });
        }

        // 新建分类按钮
        const addCategoryBtn = document.getElementById('addCategoryBtn');
        if (addCategoryBtn) {
            addCategoryBtn.addEventListener('click', () => {
                knowledgeBase.showCategoryModal();
            });
        }

        // 搜索输入框
        const searchInput = document.getElementById('knowledgeSearch');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                knowledgeBase.renderDocuments();
            });
        }

        // 分类列表事件委托
        const categoriesContainer = document.getElementById('knowledgeCategories');
        if (categoriesContainer) {
            categoriesContainer.addEventListener('click', (e) => {
                // 切换分类
                const categoryItem = e.target.closest('.category-item');
                if (categoryItem && !e.target.closest('button')) {
                    const categoryId = categoryItem.dataset.categoryId;
                    knowledgeBase.currentCategoryId = categoryId;
                    knowledgeBase.renderCategories();
                    knowledgeBase.renderDocuments();
                }

                // 编辑分类
                const editBtn = e.target.closest('.category-edit-btn');
                if (editBtn) {
                    const categoryId = editBtn.dataset.categoryId;
                    knowledgeBase.showCategoryModal(categoryId);
                }

                // 删除分类
                const deleteBtn = e.target.closest('.category-delete-btn');
                if (deleteBtn) {
                    const categoryId = deleteBtn.dataset.categoryId;
                    if (confirm('确定要删除这个分类吗？分类下的文档将移到"全部文档"分类。')) {
                        knowledgeBase.deleteCategory(categoryId);
                        if (knowledgeBase.currentCategoryId === categoryId) {
                            knowledgeBase.currentCategoryId = knowledgeBase.categories[0]?.id;
                        }
                        this.renderKnowledge();
                    }
                }
            });
        }

        // 文档列表事件委托
        const documentsContainer = document.getElementById('knowledgeList');
        if (documentsContainer) {
            documentsContainer.addEventListener('click', (e) => {
                // 查看文档详情
                const viewBtn = e.target.closest('.document-view-btn');
                if (viewBtn) {
                    const documentId = viewBtn.dataset.id;
                    knowledgeBase.showDocumentDetailModal(documentId);
                }

                // 编辑文档
                const editBtn = e.target.closest('.document-edit-btn');
                if (editBtn) {
                    const documentId = editBtn.dataset.id;
                    knowledgeBase.showDocumentModal(documentId);
                }

                // 删除文档
                const deleteBtn = e.target.closest('.document-delete-btn');
                if (deleteBtn) {
                    const documentId = deleteBtn.dataset.id;
                    if (confirm('确定要删除这篇文档吗？')) {
                        knowledgeBase.deleteDocument(documentId);
                        knowledgeBase.renderDocuments();
                        knowledgeBase.renderCategories();
                    }
                }
            });
        }
    }

    /**
     * 渲染知识库
     */
    renderKnowledge() {
        knowledgeBase.renderCategories();
        knowledgeBase.renderDocuments();
    }

    /**
     * 保存文档
     */
    saveDocument() {
        const form = document.getElementById('documentForm');
        if (!form) return;

        const formData = new FormData(form);
        const documentId = formData.get('documentId');
        
        const tagsInput = formData.get('tags');
        const tags = tagsInput ? tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag) : [];

        const documentData = {
            title: formData.get('title'),
            content: formData.get('content'),
            categoryId: formData.get('categoryId'),
            tags: tags
        };

        if (documentId) {
            knowledgeBase.updateDocument(documentId, documentData);
        } else {
            knowledgeBase.addDocument(documentData);
        }

        knowledgeBase.closeModal();
        this.renderKnowledge();
    }

    /**
     * 保存分类
     */
    saveCategory() {
        const form = document.getElementById('categoryForm');
        if (!form) return;

        const formData = new FormData(form);
        const categoryId = formData.get('categoryId');
        const color = formData.get('color') || knowledgeBase.getRandomColor();

        const categoryData = {
            name: formData.get('name'),
            color: color
        };

        if (categoryId) {
            knowledgeBase.updateCategory(categoryId, categoryData);
        } else {
            knowledgeBase.addCategory(categoryData);
        }

        knowledgeBase.closeModal();
        this.renderKnowledge();
    }

    // ========== 模态框事件 ==========

    /**
     * 绑定模态框事件
     */
    bindModalEvents() {
        const modalContainer = document.getElementById('modalContainer');

        // 点击遮罩关闭
        modalContainer.addEventListener('click', (e) => {
            if (e.target === modalContainer) {
                this.closeAllModals();
            }
        });

        // 关闭按钮
        modalContainer.addEventListener('click', (e) => {
            const closeBtn = e.target.closest('.modal-close-btn');
            if (closeBtn) {
                this.closeAllModals();
            }

            // 取消按钮
            const cancelBtn = e.target.closest('.modal-cancel-btn');
            if (cancelBtn) {
                this.closeAllModals();
            }

            // 任务保存
            const taskSaveBtn = e.target.closest('.task-save-btn');
            if (taskSaveBtn) {
                this.saveTask();
            }

            // 看板列保存
            const columnSaveBtn = e.target.closest('.column-save-btn');
            if (columnSaveBtn) {
                this.saveColumn();
            }

            // 原型保存
            const prototypeSaveBtn = e.target.closest('.prototype-save-btn');
            if (prototypeSaveBtn) {
                this.savePrototype();
            }

            // 文档保存
            const documentSaveBtn = e.target.closest('.document-save-btn');
            if (documentSaveBtn) {
                this.saveDocument();
            }

            // 分类保存
            const categorySaveBtn = e.target.closest('.category-save-btn');
            if (categorySaveBtn) {
                this.saveCategory();
            }

            // 选择任务添加到看板
            const taskSelectItem = e.target.closest('.task-select-item');
            if (taskSelectItem) {
                const taskId = taskSelectItem.dataset.taskId;
                const columnIdInput = document.querySelector('input[name="columnId"]');
                const columnId = columnIdInput?.value;
                
                if (taskId && columnId) {
                    const task = taskManager.getTask(taskId);
                    if (task) {
                        kanbanManager.addTaskToColumn(columnId, task);
                        kanbanManager.closeModal();
                        this.renderKanban();
                    }
                }
            }

            // 创建新任务（从看板添加任务时）
            const createNewTaskBtn = e.target.closest('#createNewTaskBtn');
            if (createNewTaskBtn) {
                kanbanManager.closeModal();
                taskManager.showTaskModal();
            }

            // 添加版本按钮
            const addVersionBtn = e.target.closest('.add-version-btn');
            if (addVersionBtn) {
                const prototypeId = addVersionBtn.dataset.prototypeId;
                prototypeManager.showAddVersionModal(prototypeId);
            }

            // 版本保存
            const versionSaveBtn = e.target.closest('.version-save-btn');
            if (versionSaveBtn) {
                this.saveVersion();
            }

            // 删除版本
            const versionDeleteBtn = e.target.closest('.version-delete-btn');
            if (versionDeleteBtn) {
                const prototypeId = versionDeleteBtn.dataset.prototypeId;
                const versionId = versionDeleteBtn.dataset.versionId;
                
                if (confirm('确定要删除这个版本吗？')) {
                    prototypeManager.deleteVersion(prototypeId, versionId);
                    // 重新显示原型详情
                    prototypeManager.showPrototypeDetailModal(prototypeId);
                }
            }

            // 从详情页编辑文档
            const documentEditModalBtn = e.target.closest('.document-edit-modal-btn');
            if (documentEditModalBtn) {
                const documentId = documentEditModalBtn.dataset.id;
                knowledgeBase.showDocumentModal(documentId);
            }
        });
    }

    /**
     * 保存版本
     */
    saveVersion() {
        const form = document.getElementById('versionForm');
        if (!form) return;

        const formData = new FormData(form);
        const prototypeId = formData.get('prototypeId');

        const versionData = {
            version: formData.get('version'),
            description: formData.get('description')
        };

        prototypeManager.addVersion(prototypeId, versionData);
        prototypeManager.showPrototypeDetailModal(prototypeId);
    }

    /**
     * 关闭所有模态框
     */
    closeAllModals() {
        taskManager.closeModal();
        kanbanManager.closeModal();
        prototypeManager.closeModal();
        knowledgeBase.closeModal();
    }

    // ========== 导入导出 ==========

    /**
     * 绑定导入导出事件
     */
    bindImportExportEvents() {
        // 导出数据
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportData();
            });
        }

        // 导入数据
        const importBtn = document.getElementById('importBtn');
        if (importBtn) {
            importBtn.addEventListener('click', () => {
                this.showImportModal();
            });
        }
    }

    /**
     * 导出数据
     */
    exportData() {
        const data = storage.exportAllData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `pm_backup_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * 显示导入模态框
     */
    showImportModal() {
        const modalContent = `
            <div class="modal-header">
                <h2 class="text-lg font-semibold text-gray-800">导入数据</h2>
                <button class="modal-close-btn text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label class="form-label">选择备份文件</label>
                    <input type="file" id="importFile" accept=".json" class="form-input">
                </div>
                <div class="text-sm text-gray-500 mt-4">
                    <p>⚠️ 导入数据将覆盖现有数据，请确保已备份当前数据。</p>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-cancel-btn">取消</button>
                <button class="btn btn-primary" id="confirmImportBtn">确认导入</button>
            </div>
        `;

        const modalContainer = document.getElementById('modalContainer');
        const modalContentDiv = modalContainer.querySelector('.relative');
        
        modalContentDiv.innerHTML = modalContent;
        modalContainer.classList.remove('hidden');

        // 绑定导入按钮事件
        const confirmImportBtn = document.getElementById('confirmImportBtn');
        if (confirmImportBtn) {
            confirmImportBtn.addEventListener('click', () => {
                this.importData();
            });
        }
    }

    /**
     * 导入数据
     */
    importData() {
        const fileInput = document.getElementById('importFile');
        if (!fileInput || !fileInput.files.length) {
            alert('请选择要导入的文件');
            return;
        }

        const file = fileInput.files[0];
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = e.target.result;
                if (storage.importAllData(data)) {
                    // 重新加载各管理器数据
                    taskManager.tasks = storage.getItem('tasks') || [];
                    kanbanManager.columns = storage.getItem('kanbanColumns') || [];
                    prototypeManager.prototypes = storage.getItem('prototypes') || [];
                    knowledgeBase.categories = storage.getItem('knowledgeCategories') || [];
                    knowledgeBase.documents = storage.getItem('knowledgeDocuments') || [];

                    this.closeAllModals();
                    
                    // 刷新当前视图
                    this.switchView(this.currentView);
                    
                    alert('数据导入成功！');
                } else {
                    alert('数据导入失败，请检查文件格式是否正确。');
                }
            } catch (error) {
                console.error('导入错误:', error);
                alert('导入过程中发生错误：' + error.message);
            }
        };

        reader.readAsText(file);
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
});
