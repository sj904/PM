/**
 * 原型管理类
 * 负责原型的增删改查和版本管理
 */
class PrototypeManager {
    constructor() {
        this.prototypes = storage.getItem('prototypes') || [];
    }

    /**
     * 获取所有原型
     */
    getAllPrototypes() {
        return this.prototypes;
    }

    /**
     * 获取单个原型
     * @param {string} id - 原型ID
     */
    getPrototype(id) {
        return this.prototypes.find(prototype => prototype.id === id);
    }

    /**
     * 添加原型
     * @param {Object} prototype - 原型对象
     */
    addPrototype(prototype) {
        const newPrototype = {
            id: storage.generateId(),
            title: prototype.title,
            description: prototype.description || '',
            type: prototype.type || 'web',
            thumbnail: prototype.thumbnail || null,
            versions: [
                {
                    id: storage.generateId(),
                    version: 'v1.0',
                    description: '初始版本',
                    file: prototype.file || null,
                    createdAt: new Date().toISOString()
                }
            ],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.prototypes.unshift(newPrototype);
        this.save();
        return newPrototype;
    }

    /**
     * 更新原型
     * @param {string} id - 原型ID
     * @param {Object} updates - 更新内容
     */
    updatePrototype(id, updates) {
        const index = this.prototypes.findIndex(prototype => prototype.id === id);
        if (index !== -1) {
            this.prototypes[index] = {
                ...this.prototypes[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            this.save();
            return this.prototypes[index];
        }
        return null;
    }

    /**
     * 删除原型
     * @param {string} id - 原型ID
     */
    deletePrototype(id) {
        const index = this.prototypes.findIndex(prototype => prototype.id === id);
        if (index !== -1) {
            this.prototypes.splice(index, 1);
            this.save();
            return true;
        }
        return false;
    }

    /**
     * 添加新版本
     * @param {string} prototypeId - 原型ID
     * @param {Object} versionData - 版本数据
     */
    addVersion(prototypeId, versionData) {
        const prototype = this.getPrototype(prototypeId);
        if (prototype) {
            const newVersion = {
                id: storage.generateId(),
                version: versionData.version,
                description: versionData.description || '',
                file: versionData.file || null,
                createdAt: new Date().toISOString()
            };
            
            prototype.versions.unshift(newVersion);
            prototype.updatedAt = new Date().toISOString();
            this.save();
            return newVersion;
        }
        return null;
    }

    /**
     * 删除版本
     * @param {string} prototypeId - 原型ID
     * @param {string} versionId - 版本ID
     */
    deleteVersion(prototypeId, versionId) {
        const prototype = this.getPrototype(prototypeId);
        if (prototype && prototype.versions.length > 1) {
            const versionIndex = prototype.versions.findIndex(v => v.id === versionId);
            if (versionIndex !== -1) {
                prototype.versions.splice(versionIndex, 1);
                prototype.updatedAt = new Date().toISOString();
                this.save();
                return true;
            }
        }
        return false;
    }

    /**
     * 保存原型数据到本地存储
     */
    save() {
        storage.setItem('prototypes', this.prototypes);
    }

    /**
     * 渲染原型列表
     */
    render() {
        const prototypeList = document.getElementById('prototypeList');
        
        if (this.prototypes.length === 0) {
            prototypeList.innerHTML = `
                <div class="col-span-full empty-state">
                    <div class="empty-state-icon">🎨</div>
                    <h3 class="text-lg font-medium mb-2">暂无原型</h3>
                    <p class="text-gray-500">点击右上角的"新建原型"按钮创建您的第一个原型</p>
                </div>
            `;
            return;
        }

        prototypeList.innerHTML = this.prototypes.map(prototype => this.renderPrototypeCard(prototype)).join('');
    }

    /**
     * 渲染单个原型卡片
     * @param {Object} prototype - 原型对象
     */
    renderPrototypeCard(prototype) {
        const typeLabels = {
            'web': 'Web应用',
            'mobile': '移动端',
            'desktop': '桌面应用',
            'other': '其他'
        };

        const typeIcons = {
            'web': '🌐',
            'mobile': '📱',
            'desktop': '💻',
            'other': '📦'
        };

        const latestVersion = prototype.versions[0];

        return `
            <div class="prototype-card" data-id="${prototype.id}">
                <div class="prototype-thumbnail">
                    ${typeIcons[prototype.type]}
                </div>
                <div class="p-4">
                    <div class="flex items-start justify-between mb-2">
                        <h3 class="font-semibold text-gray-800">${prototype.title}</h3>
                        <div class="flex items-center space-x-1">
                            <button class="prototype-view-btn text-gray-500 hover:text-blue-500 p-1" data-id="${prototype.id}" title="查看">
                                👁️
                            </button>
                            <button class="prototype-edit-btn text-gray-500 hover:text-blue-500 p-1" data-id="${prototype.id}" title="编辑">
                                ✏️
                            </button>
                            <button class="prototype-delete-btn text-gray-500 hover:text-red-500 p-1" data-id="${prototype.id}" title="删除">
                                🗑️
                            </button>
                        </div>
                    </div>
                    
                    <p class="text-sm text-gray-600 mb-3 line-clamp-2">${prototype.description || '暂无描述'}</p>
                    
                    <div class="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-100">
                        <span class="tag bg-blue-50 text-blue-600">${typeLabels[prototype.type]}</span>
                        <span>版本: ${latestVersion.version}</span>
                    </div>
                    
                    <div class="mt-2 text-xs text-gray-400">
                        更新于: ${new Date(prototype.updatedAt).toLocaleDateString('zh-CN')}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 显示新建/编辑原型模态框
     * @param {string} prototypeId - 原型ID（编辑时使用）
     */
    showPrototypeModal(prototypeId = null) {
        const isEdit = prototypeId !== null;
        const prototype = isEdit ? this.getPrototype(prototypeId) : null;

        const modalContent = `
            <div class="modal-header">
                <h2 class="text-lg font-semibold text-gray-800">${isEdit ? '编辑原型' : '新建原型'}</h2>
                <button class="modal-close-btn text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>
            <div class="modal-body">
                <form id="prototypeForm">
                    <div class="form-group">
                        <label class="form-label">原型名称 *</label>
                        <input type="text" name="title" class="form-input" placeholder="输入原型名称" value="${prototype ? prototype.title : ''}" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">描述</label>
                        <textarea name="description" class="form-input form-textarea" placeholder="输入原型描述">${prototype ? prototype.description : ''}</textarea>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">类型</label>
                        <select name="type" class="form-input form-select">
                            <option value="web" ${prototype && prototype.type === 'web' ? 'selected' : ''}>Web应用</option>
                            <option value="mobile" ${prototype && prototype.type === 'mobile' ? 'selected' : ''}>移动端</option>
                            <option value="desktop" ${prototype && prototype.type === 'desktop' ? 'selected' : ''}>桌面应用</option>
                            <option value="other" ${prototype && prototype.type === 'other' ? 'selected' : ''}>其他</option>
                        </select>
                    </div>
                    
                    ${!isEdit ? `
                    <div class="form-group">
                        <label class="form-label">版本号</label>
                        <input type="text" name="version" class="form-input" placeholder="例如: v1.0" value="v1.0">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">版本描述</label>
                        <textarea name="versionDescription" class="form-input" placeholder="输入版本描述">初始版本</textarea>
                    </div>
                    ` : ''}
                    
                    <input type="hidden" name="prototypeId" value="${prototypeId || ''}">
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-cancel-btn">取消</button>
                <button class="btn btn-primary prototype-save-btn">保存</button>
            </div>
        `;

        this.showModal(modalContent);
    }

    /**
     * 显示原型详情模态框
     * @param {string} prototypeId - 原型ID
     */
    showPrototypeDetailModal(prototypeId) {
        const prototype = this.getPrototype(prototypeId);
        if (!prototype) return;

        const typeLabels = {
            'web': 'Web应用',
            'mobile': '移动端',
            'desktop': '桌面应用',
            'other': '其他'
        };

        const modalContent = `
            <div class="modal-header">
                <h2 class="text-lg font-semibold text-gray-800">${prototype.title}</h2>
                <button class="modal-close-btn text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>
            <div class="modal-body">
                <div class="mb-6">
                    <div class="flex items-center space-x-4 mb-4">
                        <span class="tag bg-blue-50 text-blue-600">${typeLabels[prototype.type]}</span>
                        <span class="text-sm text-gray-500">创建于: ${new Date(prototype.createdAt).toLocaleDateString('zh-CN')}</span>
                    </div>
                    
                    <p class="text-gray-600">${prototype.description || '暂无描述'}</p>
                </div>
                
                <div>
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="font-semibold text-gray-800">版本历史</h3>
                        <button class="add-version-btn text-sm text-blue-500 hover:text-blue-600" data-prototype-id="${prototype.id}">
                            ➕ 添加新版本
                        </button>
                    </div>
                    
                    <div class="space-y-3">
                        ${prototype.versions.map((version, index) => `
                            <div class="border border-gray-200 rounded-lg p-4 ${index === 0 ? 'bg-blue-50 border-blue-200' : ''}">
                                <div class="flex items-start justify-between">
                                    <div>
                                        <div class="flex items-center space-x-2">
                                            <span class="font-medium text-gray-800">${version.version}</span>
                                            ${index === 0 ? '<span class="tag bg-blue-500 text-white text-xs">最新</span>' : ''}
                                        </div>
                                        <p class="text-sm text-gray-600 mt-1">${version.description || '无描述'}</p>
                                        <p class="text-xs text-gray-400 mt-2">创建于: ${new Date(version.createdAt).toLocaleString('zh-CN')}</p>
                                    </div>
                                    <div class="flex items-center space-x-1">
                                        ${prototype.versions.length > 1 ? `
                                            <button class="version-delete-btn text-gray-500 hover:text-red-500 p-1 text-sm" 
                                                    data-prototype-id="${prototype.id}" 
                                                    data-version-id="${version.id}"
                                                    title="删除版本">
                                                🗑️
                                            </button>
                                        ` : ''}
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-cancel-btn">关闭</button>
            </div>
        `;

        this.showModal(modalContent);
    }

    /**
     * 显示添加版本模态框
     * @param {string} prototypeId - 原型ID
     */
    showAddVersionModal(prototypeId) {
        const prototype = this.getPrototype(prototypeId);
        if (!prototype) return;

        const latestVersion = prototype.versions[0];
        const nextVersion = this.getNextVersion(latestVersion.version);

        const modalContent = `
            <div class="modal-header">
                <h2 class="text-lg font-semibold text-gray-800">添加新版本 - ${prototype.title}</h2>
                <button class="modal-close-btn text-gray-500 hover:text-gray-700 text-xl">&times;</button>
            </div>
            <div class="modal-body">
                <form id="versionForm">
                    <div class="form-group">
                        <label class="form-label">版本号 *</label>
                        <input type="text" name="version" class="form-input" placeholder="例如: v1.1" value="${nextVersion}" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">版本描述</label>
                        <textarea name="description" class="form-input form-textarea" placeholder="输入版本描述"></textarea>
                    </div>
                    
                    <input type="hidden" name="prototypeId" value="${prototypeId}">
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary modal-cancel-btn">取消</button>
                <button class="btn btn-primary version-save-btn">保存</button>
            </div>
        `;

        this.showModal(modalContent);
    }

    /**
     * 获取下一个版本号
     * @param {string} currentVersion - 当前版本号
     */
    getNextVersion(currentVersion) {
        const match = currentVersion.match(/v?(\d+)\.(\d+)/i);
        if (match) {
            const major = parseInt(match[1]);
            const minor = parseInt(match[2]);
            return `v${major}.${minor + 1}`;
        }
        return 'v1.1';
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

// 实例化原型管理对象
const prototypeManager = new PrototypeManager();
