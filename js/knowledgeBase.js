/**
 * 知识库管理类
 * 负责文档分类和文档管理
 */
class KnowledgeBase {
    constructor() {
        this.categories = storage.getItem('knowledgeCategories') || [];
        this.documents = storage.getItem('knowledgeDocuments') || [];
        this.currentCategoryId = this.categories[0]?.id || null;
    }

    // ========== 分类管理 ==========

    /**
     * 获取所有分类
     */
    getAllCategories() {
        return this.categories;
    }

    /**
     * 获取单个分类
     * @param {string} id - 分类ID
     */
    getCategory(id) {
        return this.categories.find(category => category.id === id);
    }

    /**
     * 添加分类
     * @param {Object} category - 分类对象
     */
    addCategory(category) {
        const newCategory = {
            id: storage.generateId(),
            name: category.name,
            color: category.color || this.getRandomColor(),
            createdAt: new Date().toISOString()
        };
        
        this.categories.push(newCategory);
        this.saveCategories();
        return newCategory;
    }

    /**
     * 更新分类
     * @param {string} id - 分类ID
     * @param {Object} updates - 更新内容
     */
    updateCategory(id, updates) {
        const index = this.categories.findIndex(category => category.id === id);
        if (index !== -1) {
            this.categories[index] = {
                ...this.categories[index],
                ...updates
            };
            this.saveCategories();
            return this.categories[index];
        }
        return null;
    }

    /**
     * 删除分类
     * @param {string} id - 分类ID
     */
    deleteCategory(id) {
        const defaultCategoryId = this.categories[0]?.id;
        
        // 不能删除默认分类
        if (id === defaultCategoryId) {
            return false;
        }

        const index = this.categories.findIndex(category => category.id === id);
        if (index !== -1) {
            // 将该分类下的文档移到默认分类
            this.documents.forEach(doc => {
                if (doc.categoryId === id) {
                    doc.categoryId = defaultCategoryId;
                }
            });
            
            this.categories.splice(index, 1);
            this.saveCategories();
            this.saveDocuments();
            return true;
        }
        return false;
    }

    /**
     * 保存分类数据到本地存储
     */
    saveCategories() {
        storage.setItem('knowledgeCategories', this.categories);
    }

    /**
     * 获取随机颜色
     */
    getRandomColor() {
        const colors = [
            '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6',
            '#ef4444', '#06b6d4', '#ec4899', '#6366f1'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    // ========== 文档管理 ==========

    /**
     * 获取所有文档
     */
    getAllDocuments() {
        return this.documents;
    }

    /**
     * 获取单个文档
     * @param {string} id - 文档ID
     */
    getDocument(id) {
        return this.documents.find(document => document.id === id);
    }

    /**
     * 添加文档
     * @param {Object} document - 文档对象
     */
    addDocument(document) {
        const newDocument = {
            id: storage.generateId(),
            title: document.title,
            content: document.content || '',
            categoryId: document.categoryId || this.categories[0]?.id,
            tags: document.tags || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.documents.unshift(newDocument);
        this.saveDocuments();
        return newDocument;
    }

    /**
     * 更新文档
     * @param {string} id - 文档ID
     * @param {Object} updates - 更新内容
     */
    updateDocument(id, updates) {
        const index = this.documents.findIndex(document => document.id === id);
        if (index !== -1) {
            this.documents[index] = {
                ...this.documents[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            this.saveDocuments();
            return this.documents[index];
        }
        return null;
    }

    /**
     * 删除文档
     * @param {string} id - 文档ID
     */
    deleteDocument(id) {
        const index = this.documents.findIndex(document => document.id === id);
        if (index !== -1) {
            this.documents.splice(index, 1);
            this.saveDocuments();
            return true;
        }
        return false;
    }

    /**
     * 保存文档数据到本地存储
     */
    saveDocuments() {
        storage.setItem('knowledgeDocuments', this.documents);
    }

    /**
     * 筛选文档
     * @param {Object} filters - 筛选条件
     */
    filterDocuments(filters) {
        let filtered = [...this.documents];

        // 按分类筛选
        if (filters.categoryId) {
            const firstCategoryId = this.categories[0]?.id;
            // 如果是"全部文档"分类，不筛选
            if (filters.categoryId !== firstCategoryId) {
                filtered = filtered.filter(doc => doc.categoryId === filters.categoryId);
            }
        }

        // 按关键词搜索
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filtered = filtered.filter(doc => 
                doc.title.toLowerCase().includes(searchTerm) ||
                doc.content.toLowerCase().includes(searchTerm) ||
                doc.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }

        return filtered;
    }

    // ========== 渲染方法 ==========

    /**
     * 渲染分类列表
     */
    renderCategories() {
        const categoriesContainer = document.getElementById('knowledgeCategories');
        
        categoriesContainer.innerHTML = this.categories.map(category => `
            <div class="category-item ${category.id === this.currentCategoryId ? 'active' : ''}" 
                 data-category-id="${category.id}">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-2">
                        <span class="w-3 h-3 rounded-full" style="background-color: ${category.color}"></span>
                        <span>${category.name}</span>
                        <span class="text-xs text-gray-400">(${this.getDocumentCount(category.id)})</span>
                    </div>
                    ${this.categories[0]?.id !== category.id ? `
                        <div class="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button class="category-edit-btn text-gray-500 hover:text-blue-500 p-1 text-xs" 
                                    data-category-id="${category.id}" title="编辑">
                                ✏️
                            </button>
                            <button class="category-delete-btn text-gray-500 hover:text-red-500 p-1 text-xs" 
                                    data-category-id="${category.id}" title="删除">
                                🗑️
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    /**
     * 获取分类下的文档数量
     * @param {string} categoryId - 分类ID
     */
    getDocumentCount(categoryId) {
        const firstCategoryId = this.categories[0]?.id;
        if (categoryId === firstCategoryId) {
            return this.documents.length;
        }
        return this.documents.filter(doc => doc.categoryId === categoryId).length;
    }

    /**
     * 渲染文档列表
     */
    renderDocuments() {
        const documentsContainer = document.getElementById('knowledgeList');
        const filters = {
            categoryId: this.currentCategoryId,
            search: document.getElementById('knowledgeSearch')?.value || ''
        };
        
        const filteredDocs = this.filterDocuments(filters);

        if (filteredDocs.length === 0) {
            documentsContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📄</div>
                    <h3 class="text-lg font-medium mb-2">暂无文档</h3>
                    <p class="text-gray-500">点击右上角的"新建文档"按钮创建您的第一篇文档</p>
                </div>
            `;
            return;
        }

        documentsContainer.innerHTML = filteredDocs.map(doc => this.renderDocumentCard(doc)).join('');
    }

    /**
     * 渲染单个文档卡片
     * @param {Object} document - 文档对象
     */
    renderDocumentCard(document) {
        const category = this.getCategory(document.categoryId);
        const previewContent = this.stripHtmlTags(document.content).substring(0, 150);

        return `
            <div class="knowledge-card" data-id="${document.id}">
                <div class="flex items-start justify-between mb-2">
                    <div class="flex-1">
                        <h3 class="font-semibold text-gray-800 mb-1">${document.title}</h3>
                        <div class="flex items-center space-x-3 text-xs text-gray-500">
                            ${category ? `
                                <span class="flex items-center space-x-1">
                                    <span class="w-2 h-2 rounded-full" style="background-color: ${category.color}"></span>
                                    <span>${category.name}</span>
                                </span>
                            ` : ''}
                            <span>更新于: ${new Date(document.updatedAt).toLocaleDateString('zh-CN')}</span>
                        </div>
                    </div>
                    <div class="flex items-center space-x-1 ml-4">
                        <button class="document-view-btn text-gray-500 hover:text-blue-500 p-1" data-id="${document.id}" title="查看">
                            👁️
                        </button>
                        <button class="document-edit-btn text-gray-500 hover:text-blue-500 p-1" data-id="${document.id}" title="编辑">
                            ✏️
                        </button>
                        <button class="document-delete-btn text-gray-500 hover:text-red-500 p-1" data-id="${document.id}" title="删除">
                            🗑️
                        </button>
                    </div>
                </div>
                
                ${previewContent ? `
                    <p class="text-sm text-gray-600 mb-3">${previewContent}${document.content.length > 150 ? '...' : ''}</p>
                ` : ''}
                
                ${document.tags && document.tags.length > 0 ? `
                    <div class="flex items-center space-x-1">
                        ${document.tags.map(tag => `
                            <span class="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded">
                                ${tag}
                            </span>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    /**
     * 移除HTML标签
     * @param {string} html - HTML字符串
     */
    stripHtmlTags(html) {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    }

    /**
     * 显示新建/编辑文档模态框
     * @param {string} documentId - 文档ID（编辑时使用）
     */
    showDocumentModal(documentId = null) {
        const isEdit = documentId !== null;
        const document = isEdit ? this.getDocument(documentId) : null;

        const modalContent = `
            <div class="modal-header">
                <h2 class="text-lg font-semibold text-gray-800">${isEdit ? '编辑文档' : '新建文档'}</h2>
                <button class="modal-close-btn text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>
            <div class="modal-body">
                <form id="documentForm">
                    <div class="form-group">
                        <label class="form-label">文档标题 *</label>
                        <input type="text" name="title" class="form-input" placeholder="输入文档标题" value="${document ? document.title : ''}" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">分类</label>
                        <select name="categoryId" class="form-input form-select">
                            ${this.categories.map(category => `
                                <option value="${category.id}" 
                                        ${document && document.categoryId === category.id ? 'selected' : ''}>
                                    ${category.name}
                                </option>
                            `).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">内容</label>
                        <textarea name="content" class="form-input form-textarea" style="min-height: 200px;" placeholder="输入文档内容">${document ? document.content : ''}</textarea>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">标签（用逗号分隔）</label>
                        <input type="text" name="tags" class="form-input" placeholder="例如: 技术文档, 前端, Vue" value="${document && document.tags ? document.tags.join(', ') : ''}">
                    </div>
                    
                    <input type="hidden" name="documentId" value="${documentId || ''}">
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-cancel-btn">取消</button>
                <button class="btn btn-primary document-save-btn">保存</button>
            </div>
        `;

        this.showModal(modalContent);
    }

    /**
     * 显示文档详情模态框
     * @param {string} documentId - 文档ID
     */
    showDocumentDetailModal(documentId) {
        const document = this.getDocument(documentId);
        if (!document) return;

        const category = this.getCategory(document.categoryId);

        const modalContent = `
            <div class="modal-header">
                <h2 class="text-lg font-semibold text-gray-800">${document.title}</h2>
                <div class="flex items-center space-x-2">
                    <button class="document-edit-modal-btn text-gray-500 hover:text-blue-500 p-1" data-id="${document.id}" title="编辑">
                        ✏️
                    </button>
                    <button class="modal-close-btn text-gray-500 hover:text-gray-700 text-xl">&times;</button>
                </div>
            </div>
            <div class="modal-body">
                <div class="flex items-center space-x-4 mb-4 text-sm text-gray-500">
                    ${category ? `
                        <span class="flex items-center space-x-1">
                            <span class="w-2 h-2 rounded-full" style="background-color: ${category.color}"></span>
                            <span>${category.name}</span>
                        </span>
                    ` : ''}
                    <span>创建于: ${new Date(document.createdAt).toLocaleString('zh-CN')}</span>
                    <span>更新于: ${new Date(document.updatedAt).toLocaleString('zh-CN')}</span>
                </div>
                
                ${document.tags && document.tags.length > 0 ? `
                    <div class="flex items-center space-x-1 mb-4">
                        ${document.tags.map(tag => `
                            <span class="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded">
                                ${tag}
                            </span>
                        `).join('')}
                    </div>
                ` : ''}
                
                <div class="prose max-w-none">
                    ${this.formatContent(document.content)}
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-cancel-btn">关闭</button>
            </div>
        `;

        this.showModal(modalContent);
    }

    /**
     * 格式化内容（简单的换行处理）
     * @param {string} content - 原始内容
     */
    formatContent(content) {
        if (!content) return '<p class="text-gray-400">暂无内容</p>';
        return content.replace(/\n/g, '<br>');
    }

    /**
     * 显示新建/编辑分类模态框
     * @param {string} categoryId - 分类ID（编辑时使用）
     */
    showCategoryModal(categoryId = null) {
        const isEdit = categoryId !== null;
        const category = isEdit ? this.getCategory(categoryId) : null;

        const modalContent = `
            <div class="modal-header">
                <h2 class="text-lg font-semibold text-gray-800">${isEdit ? '编辑分类' : '新建分类'}</h2>
                <button class="modal-close-btn text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>
            <div class="modal-body">
                <form id="categoryForm">
                    <div class="form-group">
                        <label class="form-label">分类名称 *</label>
                        <input type="text" name="name" class="form-input" placeholder="输入分类名称" value="${category ? category.name : ''}" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">颜色</label>
                        <div class="flex items-center space-x-3">
                            ${['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'].map(color => `
                                <label class="cursor-pointer">
                                    <input type="radio" name="color" value="${color}" 
                                           class="sr-only" 
                                           ${category && category.color === color ? 'checked' : ''}>
                                    <div class="w-8 h-8 rounded-full border-2 ${category && category.color === color ? 'border-gray-800' : 'border-transparent'} transition-all hover:scale-110"
                                         style="background-color: ${color}">
                                    </div>
                                </label>
                            `).join('')}
                        </div>
                    </div>
                    
                    <input type="hidden" name="categoryId" value="${categoryId || ''}">
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-cancel-btn">取消</button>
                <button class="btn btn-primary category-save-btn">保存</button>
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

// 实例化知识库管理对象
const knowledgeBase = new KnowledgeBase();
