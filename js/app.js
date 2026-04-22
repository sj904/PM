/**
 * 主应用类
 * 协调各个模块的交互和事件处理
 */
class App {
    constructor() {
        this.currentView = 'tasks';
        this.columnFilters = {};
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
        
        this.renderTasks();
    }

    // ========== 视图切换 ==========

    bindNavigationEvents() {
        const navButtons = document.querySelectorAll('.nav-btn');
        
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                this.switchView(view);
            });
        });
    }

    switchView(viewName) {
        const views = document.querySelectorAll('.view');
        views.forEach(view => view.classList.add('hidden'));

        const targetView = document.getElementById(`${viewName}View`);
        if (targetView) {
            targetView.classList.remove('hidden');
        }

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

    bindTaskEvents() {
        const addTaskBtn = document.getElementById('addTaskBtn');
        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', () => {
                taskManager.showTaskModal();
            });
        }

        const taskList = document.getElementById('taskList');
        if (taskList) {
            taskList.addEventListener('click', (e) => {
                const editBtn = e.target.closest('.task-edit-btn');
                if (editBtn) {
                    const taskId = editBtn.dataset.id;
                    taskManager.showTaskModal(taskId);
                }

                const deleteBtn = e.target.closest('.task-delete-btn');
                if (deleteBtn) {
                    const taskId = deleteBtn.dataset.id;
                    if (confirm('确定要删除这个任务吗？')) {
                        taskManager.deleteTask(taskId);
                        this.renderTasks();
                    }
                }
            });

            taskList.addEventListener('change', (e) => {
                const columnFilter = e.target.closest('.column-filter');
                if (columnFilter) {
                    const column = columnFilter.dataset.column;
                    const value = columnFilter.value;
                    this.columnFilters[column] = value;
                    this.renderTasks();
                }
            });
        }
    }

    renderTasks() {
        const filters = {
            ...this.columnFilters
        };

        const filteredTasks = taskManager.filterTasks(filters);
        taskManager.render(filteredTasks);
    }

    saveTask() {
        const form = document.getElementById('taskForm');
        if (!form) return;

        const title = form.querySelector('input[name="title"]').value;
        const requirementType = form.querySelector('select[name="requirementType"]').value;
        const urgent = form.querySelector('select[name="urgent"]').value;
        const importance = form.querySelector('select[name="importance"]').value;
        const assignee = form.querySelector('input[name="assignee"]').value;
        const deadline = form.querySelector('input[name="deadline"]').value;

        if (!title || !requirementType || !urgent || !importance || !assignee || !deadline) {
            alert('请填写所有必填字段（带 * 的字段）');
            return;
        }

        const formData = new FormData(form);
        const taskId = formData.get('taskId');

        const taskData = {
            title: formData.get('title'),
            description: formData.get('description'),
            status: formData.get('status'),
            priority: formData.get('priority') || 'medium',
            module: formData.get('module'),
            version: formData.get('version'),
            environment: formData.get('environment'),
            deadline: formData.get('deadline'),
            assignee: formData.get('assignee'),
            urgent: formData.get('urgent'),
            importance: formData.get('importance'),
            requirementType: formData.get('requirementType'),
            tags: []
        };

        if (taskId) {
            taskManager.updateTask(taskId, taskData);
        } else {
            taskManager.addTask(taskData);
        }

        taskManager.closeModal();
        this.renderTasks();
    }

    // ========== 看板管理 ==========

    bindKanbanEvents() {
        const kanbanBoard = document.getElementById('kanbanBoard');
        if (kanbanBoard) {
            kanbanBoard.addEventListener('click', (e) => {
                const taskCard = e.target.closest('.kanban-task-card');
                if (taskCard) {
                    const taskId = taskCard.dataset.taskId;
                    if (taskId) {
                        taskManager.showTaskModal(taskId);
                    }
                }
            });
        }
    }

    renderKanban() {
        kanbanManager.render();
    }

    // ========== 原型管理 ==========

    bindPrototypeEvents() {
        const addPrototypeBtn = document.getElementById('addPrototypeBtn');
        if (addPrototypeBtn) {
            addPrototypeBtn.addEventListener('click', () => {
                prototypeManager.showPrototypeModal();
            });
        }

        const prototypeList = document.getElementById('prototypeList');
        if (prototypeList) {
            prototypeList.addEventListener('click', (e) => {
                const viewBtn = e.target.closest('.prototype-view-btn');
                if (viewBtn) {
                    const prototypeId = viewBtn.dataset.id;
                    prototypeManager.showPrototypeDetailModal(prototypeId);
                }

                const editBtn = e.target.closest('.prototype-edit-btn');
                if (editBtn) {
                    const prototypeId = editBtn.dataset.id;
                    prototypeManager.showPrototypeModal(prototypeId);
                }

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

    renderPrototypes() {
        prototypeManager.render();
    }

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

    bindKnowledgeEvents() {
        const addKnowledgeBtn = document.getElementById('addKnowledgeBtn');
        if (addKnowledgeBtn) {
            addKnowledgeBtn.addEventListener('click', () => {
                knowledgeBase.showDocumentModal();
            });
        }

        const addCategoryBtn = document.getElementById('addCategoryBtn');
        if (addCategoryBtn) {
            addCategoryBtn.addEventListener('click', () => {
                knowledgeBase.showCategoryModal();
            });
        }

        const searchInput = document.getElementById('knowledgeSearch');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                knowledgeBase.renderDocuments();
            });
        }

        const categoriesContainer = document.getElementById('knowledgeCategories');
        if (categoriesContainer) {
            categoriesContainer.addEventListener('click', (e) => {
                const categoryItem = e.target.closest('.category-item');
                if (categoryItem && !e.target.closest('button')) {
                    const categoryId = categoryItem.dataset.categoryId;
                    knowledgeBase.currentCategoryId = categoryId;
                    knowledgeBase.renderCategories();
                    knowledgeBase.renderDocuments();
                }

                const editBtn = e.target.closest('.category-edit-btn');
                if (editBtn) {
                    const categoryId = editBtn.dataset.categoryId;
                    knowledgeBase.showCategoryModal(categoryId);
                }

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

        const documentsContainer = document.getElementById('knowledgeList');
        if (documentsContainer) {
            documentsContainer.addEventListener('click', (e) => {
                const viewBtn = e.target.closest('.document-view-btn');
                if (viewBtn) {
                    const documentId = viewBtn.dataset.id;
                    knowledgeBase.showDocumentDetailModal(documentId);
                }

                const editBtn = e.target.closest('.document-edit-btn');
                if (editBtn) {
                    const documentId = editBtn.dataset.id;
                    knowledgeBase.showDocumentModal(documentId);
                }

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

    renderKnowledge() {
        knowledgeBase.renderCategories();
        knowledgeBase.renderDocuments();
    }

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

    bindModalEvents() {
        const modalContainer = document.getElementById('modalContainer');

        modalContainer.addEventListener('click', (e) => {
            if (e.target === modalContainer) {
                this.closeAllModals();
            }
        });

        modalContainer.addEventListener('click', (e) => {
            const closeBtn = e.target.closest('.modal-close-btn');
            if (closeBtn) {
                this.closeAllModals();
            }

            const cancelBtn = e.target.closest('.modal-cancel-btn');
            if (cancelBtn) {
                this.closeAllModals();
            }

            const taskSaveBtn = e.target.closest('.task-save-btn');
            if (taskSaveBtn) {
                this.saveTask();
            }

            const prototypeSaveBtn = e.target.closest('.prototype-save-btn');
            if (prototypeSaveBtn) {
                this.savePrototype();
            }

            const documentSaveBtn = e.target.closest('.document-save-btn');
            if (documentSaveBtn) {
                this.saveDocument();
            }

            const categorySaveBtn = e.target.closest('.category-save-btn');
            if (categorySaveBtn) {
                this.saveCategory();
            }

            const addVersionBtn = e.target.closest('.add-version-btn');
            if (addVersionBtn) {
                const prototypeId = addVersionBtn.dataset.prototypeId;
                prototypeManager.showAddVersionModal(prototypeId);
            }

            const versionSaveBtn = e.target.closest('.version-save-btn');
            if (versionSaveBtn) {
                this.saveVersion();
            }

            const versionDeleteBtn = e.target.closest('.version-delete-btn');
            if (versionDeleteBtn) {
                const prototypeId = versionDeleteBtn.dataset.prototypeId;
                const versionId = versionDeleteBtn.dataset.versionId;
                
                if (confirm('确定要删除这个版本吗？')) {
                    prototypeManager.deleteVersion(prototypeId, versionId);
                    prototypeManager.showPrototypeDetailModal(prototypeId);
                }
            }

            const documentEditModalBtn = e.target.closest('.document-edit-modal-btn');
            if (documentEditModalBtn) {
                const documentId = documentEditModalBtn.dataset.id;
                knowledgeBase.showDocumentModal(documentId);
            }
        });
    }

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

    closeAllModals() {
        taskManager.closeModal();
        kanbanManager.closeModal();
        prototypeManager.closeModal();
        knowledgeBase.closeModal();
    }

    // ========== 导入导出 ==========

    bindImportExportEvents() {
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportData();
            });
        }

        const importBtn = document.getElementById('importBtn');
        if (importBtn) {
            importBtn.addEventListener('click', () => {
                this.showImportModal();
            });
        }
    }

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

        const confirmImportBtn = document.getElementById('confirmImportBtn');
        if (confirmImportBtn) {
            confirmImportBtn.addEventListener('click', () => {
                this.importData();
            });
        }
    }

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
                    taskManager.tasks = storage.getItem('tasks') || [];
                    taskManager.migrateOldData();
                    prototypeManager.prototypes = storage.getItem('prototypes') || [];
                    knowledgeBase.categories = storage.getItem('knowledgeCategories') || [];
                    knowledgeBase.documents = storage.getItem('knowledgeDocuments') || [];

                    this.closeAllModals();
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

document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
});
