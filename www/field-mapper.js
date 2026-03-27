// 字段映射工具
class FieldMapper {
    constructor() {
        this.mapping = null;
    }
    
    // 加载字段映射配置
    async loadMapping() {
        try {
            const response = await fetch('field-mapping.json');
            if (response.ok) {
                this.mapping = await response.json();
                console.log('字段映射配置加载成功:', this.mapping);
            } else {
                console.error('加载字段映射配置失败:', response.status);
                this.mapping = this.getDefaultMapping();
            }
        } catch (error) {
            console.error('加载字段映射配置时出错:', error);
            this.mapping = this.getDefaultMapping();
        }
    }
    
    // 获取默认字段映射
    getDefaultMapping() {
        return {
            project: {
                name: "name",
                description: "description",
                deadline: "deadline",
                visitTime: "visitTime",
                estimatedExecutionTime: "estimatedExecutionTime",
                weekend: "weekend",
                unitPrice: "cost",
                otherCost: "otherCost",
                accountPeriod: "accountPeriod",
                reconciliationPerson: "负责人",
                remark: "remark",
                completed: "completed",
                settled: "settled"
            },
            store: {
                name: "name",
                projectId: "projectId",
                address: "address",
                contact: "contact",
                phone: "phone",
                businessDistrictId: "businessDistrictId",
                completed: "completed",
                notExecuted: "notExecuted"
            },
            businessDistrict: {
                name: "name",
                id: "id"
            }
        };
    }
    
    // 获取字段映射
    getField(entity, field) {
        if (!this.mapping) {
            this.loadMapping();
        }
        return this.mapping[entity]?.[field] || field;
    }
    
    // 映射对象字段
    mapObject(entity, obj) {
        if (!this.mapping) {
            this.loadMapping();
        }
        
        const mappedObj = {};
        for (const [key, value] of Object.entries(obj)) {
            const mappedKey = this.mapping[entity]?.[key] || key;
            mappedObj[mappedKey] = value;
        }
        return mappedObj;
    }
    
    // 反向映射对象字段（从数据库字段映射到前端字段）
    reverseMapObject(entity, obj) {
        if (!this.mapping) {
            this.loadMapping();
        }
        
        const reversedObj = {};
        const entityMapping = this.mapping[entity];
        
        for (const [key, value] of Object.entries(obj)) {
            // 找到对应的前端字段名
            const frontEndKey = Object.keys(entityMapping || {}).find(frontKey => entityMapping[frontKey] === key) || key;
            reversedObj[frontEndKey] = value;
        }
        return reversedObj;
    }
}

// 导出单例实例
const fieldMapper = new FieldMapper();
if (typeof module !== 'undefined' && module.exports) {
    module.exports = fieldMapper;
} else if (typeof window !== 'undefined') {
    window.FieldMapper = fieldMapper;
}
