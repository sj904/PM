/**
 * 本地存储管理类
 * 负责所有数据的持久化存储和读取
 */
class Storage {
    constructor() {
        this.prefix = 'pm_';
        this.initDefaultData();
    }

    /**
     * 初始化默认数据结构
     */
    initDefaultData() {
        if (!this.getItem('tasks')) {
            this.setItem('tasks', []);
        }
        if (!this.getItem('kanbanColumns')) {
            this.setItem('kanbanColumns', [
                { id: this.generateId(), name: '待办', tasks: [] },
                { id: this.generateId(), name: '进行中', tasks: [] },
                { id: this.generateId(), name: '已完成', tasks: [] }
            ]);
        }
        if (!this.getItem('prototypes')) {
            this.setItem('prototypes', []);
        }
        if (!this.getItem('knowledgeCategories')) {
            this.setItem('knowledgeCategories', [
                { id: this.generateId(), name: '全部文档', color: '#3b82f6' },
                { id: this.generateId(), name: '技术文档', color: '#10b981' },
                { id: this.generateId(), name: '产品规划', color: '#f59e0b' },
                { id: this.generateId(), name: '会议记录', color: '#8b5cf6' }
            ]);
        }
        if (!this.getItem('knowledgeDocuments')) {
            this.setItem('knowledgeDocuments', []);
        }
    }

    /**
     * 生成唯一ID
     */
    generateId() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * 获取存储项
     * @param {string} key - 存储键名
     */
    getItem(key) {
        const item = localStorage.getItem(this.prefix + key);
        return item ? JSON.parse(item) : null;
    }

    /**
     * 设置存储项
     * @param {string} key - 存储键名
     * @param {any} value - 存储值
     */
    setItem(key, value) {
        localStorage.setItem(this.prefix + key, JSON.stringify(value));
    }

    /**
     * 删除存储项
     * @param {string} key - 存储键名
     */
    removeItem(key) {
        localStorage.removeItem(this.prefix + key);
    }

    /**
     * 导出所有数据
     */
    exportAllData() {
        const data = {
            tasks: this.getItem('tasks'),
            kanbanColumns: this.getItem('kanbanColumns'),
            prototypes: this.getItem('prototypes'),
            knowledgeCategories: this.getItem('knowledgeCategories'),
            knowledgeDocuments: this.getItem('knowledgeDocuments'),
            exportDate: new Date().toISOString()
        };
        return JSON.stringify(data, null, 2);
    }

    /**
     * 导入数据
     * @param {string} jsonData - JSON格式的数据字符串
     */
    importAllData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            if (data.tasks) this.setItem('tasks', data.tasks);
            if (data.kanbanColumns) this.setItem('kanbanColumns', data.kanbanColumns);
            if (data.prototypes) this.setItem('prototypes', data.prototypes);
            if (data.knowledgeCategories) this.setItem('knowledgeCategories', data.knowledgeCategories);
            if (data.knowledgeDocuments) this.setItem('knowledgeDocuments', data.knowledgeDocuments);
            
            return true;
        } catch (error) {
            console.error('导入数据失败:', error);
            return false;
        }
    }
}

// 实例化存储对象
const storage = new Storage();
