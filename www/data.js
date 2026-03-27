// 数据管理模块 - 使用后端API
const DataManager = {
    // API基础URL - 使用配置
    get apiUrl() {
        return AppConfig.getApiUrl();
    },
    
    // 初始化（无需实际操作，因为使用后端API）
    init() {
        return Promise.resolve();
    },
    
    // 项目相关操作
    projects: {
        // 获取所有项目
        async getAll() {
            try {
                const response = await fetch(`${DataManager.apiUrl}/projects`);
                if (!response.ok) {
                    throw new Error('获取项目失败');
                }
                return await response.json();
            } catch (error) {
                console.error('获取项目失败:', error);
                return [];
            }
        },
        
        // 根据ID获取项目
        async getById(id) {
            try {
                const response = await fetch(`${DataManager.apiUrl}/projects/${id}`);
                if (!response.ok) {
                    throw new Error('获取项目失败');
                }
                return await response.json();
            } catch (error) {
                console.error('获取项目失败:', error);
                return null;
            }
        },
        
        // 添加项目
        async add(project) {
            try {
                const response = await fetch(`${DataManager.apiUrl}/projects`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(project)
                });
                if (!response.ok) {
                    throw new Error('添加项目失败');
                }
                return await response.json();
            } catch (error) {
                console.error('添加项目失败:', error);
                throw error;
            }
        },
        
        // 更新项目
        async update(updatedProject) {
            try {
                console.log('开始更新项目:', updatedProject);
                const url = `${DataManager.apiUrl}/projects/${updatedProject.id}`;
                console.log('更新项目请求URL:', url);
                console.log('更新项目请求数据:', updatedProject);
                const response = await fetch(url, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(updatedProject)
                });
                console.log('更新项目响应状态:', response.status);
                console.log('更新项目响应状态文本:', response.statusText);
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('更新项目失败:', errorText);
                    throw new Error('更新项目失败: ' + errorText);
                }
                const responseData = await response.json();
                console.log('更新项目成功，返回数据:', responseData);
                return responseData;
            } catch (error) {
                console.error('更新项目失败:', error);
                console.error('错误详情:', error.message, error.stack);
                throw error;
            }
        },
        
        // 删除项目
        async delete(id) {
            console.log('=== DataManager.projects.delete 被调用 ===');
            console.log('删除项目ID:', id);
            console.log('请求URL:', `${DataManager.apiUrl}/projects/${id}`);
            
            // 获取当前登录用户信息
            const user = JSON.parse(localStorage.getItem('user'));
            const creatorId = user ? user.id : null;
            
            try {
                const response = await fetch(`${DataManager.apiUrl}/projects/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ creatorId: creatorId })
                });
                
                console.log('响应状态:', response.status);
                console.log('响应状态文本:', response.statusText);
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('删除项目失败，响应内容:', errorText);
                    throw new Error('删除项目失败');
                }
                
                const result = await response.json();
                console.log('删除项目成功，结果:', result);
                return result;
            } catch (error) {
                console.error('删除项目失败:', error);
                console.error('错误详情:', error.message, error.stack);
                throw error;
            }
        }
    },
    
    // 门店相关操作
    stores: {
        // 获取所有门店
        async getAll() {
            try {
                const response = await fetch(`${DataManager.apiUrl}/stores`);
                if (!response.ok) {
                    throw new Error('获取门店失败');
                }
                return await response.json();
            } catch (error) {
                console.error('获取门店失败:', error);
                return [];
            }
        },
        
        // 根据项目ID获取门店
        async getByProjectId(projectId) {
            try {
                const response = await fetch(`${DataManager.apiUrl}/stores?projectId=${projectId}`);
                if (!response.ok) {
                    throw new Error('获取门店失败');
                }
                return await response.json();
            } catch (error) {
                console.error('获取门店失败:', error);
                return [];
            }
        },
        
        // 根据ID获取门店
        async getById(id) {
            try {
                const response = await fetch(`${DataManager.apiUrl}/stores/${id}`);
                if (!response.ok) {
                    throw new Error('获取门店失败');
                }
                return await response.json();
            } catch (error) {
                console.error('获取门店失败:', error);
                return null;
            }
        },
        
        // 添加门店
        async add(store) {
            try {
                const response = await fetch(`${DataManager.apiUrl}/stores`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(store)
                });
                if (!response.ok) {
                    throw new Error('添加门店失败');
                }
                return await response.json();
            } catch (error) {
                console.error('添加门店失败:', error);
                throw error;
            }
        },
        
        // 更新门店
        async update(updatedStore) {
            try {
                const response = await fetch(`${DataManager.apiUrl}/stores/${updatedStore.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(updatedStore)
                });
                if (!response.ok) {
                    throw new Error('更新门店失败');
                }
                return await response.json();
            } catch (error) {
                console.error('更新门店失败:', error);
                throw error;
            }
        },
        
        // 删除门店
        async delete(id) {
            // 获取当前登录用户信息
            const user = JSON.parse(localStorage.getItem('user'));
            const creatorId = user ? user.id : null;
            
            try {
                const response = await fetch(`${DataManager.apiUrl}/stores/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ creatorId: creatorId })
                });
                if (!response.ok) {
                    throw new Error('删除门店失败');
                }
                return await response.json();
            } catch (error) {
                console.error('删除门店失败:', error);
                throw error;
            }
        }
    },
    
    // 商圈相关操作
    businessDistricts: {
        // 获取所有商圈
        async getAll() {
            // 获取当前登录用户信息
            try {
                const userStr = localStorage.getItem('user');
                console.log('localStorage中的用户信息:', userStr);
                if (!userStr) {
                    console.error('用户未登录，localStorage中没有用户信息');
                    return [];
                }
                const user = JSON.parse(userStr);
                console.log('解析后的用户信息:', user);
                if (!user || !user.id) {
                    console.error('用户信息不完整，缺少id字段');
                    return [];
                }
                const creatorId = user.id;
                console.log('获取商圈时的creatorId:', creatorId);
                
                const response = await fetch(`${DataManager.apiUrl}/businessDistricts?creatorId=${creatorId}`);
                console.log('获取商圈的响应状态:', response.status);
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('获取商圈失败:', errorText);
                    throw new Error('获取商圈失败: ' + errorText);
                }
                const data = await response.json();
                console.log('获取商圈成功，返回数据:', data);
                return data;
            } catch (error) {
                console.error('获取商圈失败:', error);
                console.error('错误详情:', error.message, error.stack);
                return [];
            }
        },
        
        // 根据ID获取商圈
        async getById(id) {
            // 获取当前登录用户信息
            try {
                const userStr = localStorage.getItem('user');
                console.log('获取单个商圈时的用户信息:', userStr);
                if (!userStr) {
                    console.error('用户未登录，localStorage中没有用户信息');
                    return null;
                }
                const user = JSON.parse(userStr);
                console.log('解析后的用户信息:', user);
                if (!user || !user.id) {
                    console.error('用户信息不完整，缺少id字段');
                    return null;
                }
                const creatorId = user.id;
                console.log('获取单个商圈时的creatorId:', creatorId);
                
                const response = await fetch(`${DataManager.apiUrl}/businessDistricts/${id}?creatorId=${creatorId}`);
                console.log('获取单个商圈的响应状态:', response.status);
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('获取商圈失败:', errorText);
                    throw new Error('获取商圈失败: ' + errorText);
                }
                const data = await response.json();
                console.log('获取单个商圈成功，返回数据:', data);
                return data;
            } catch (error) {
                console.error('获取商圈失败:', error);
                console.error('错误详情:', error.message, error.stack);
                return null;
            }
        },
        
        // 添加商圈
        async add(businessDistrict) {
            try {
                console.log('添加商圈时的参数:', businessDistrict);
                const response = await fetch(`${DataManager.apiUrl}/businessDistricts`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(businessDistrict)
                });
                console.log('添加商圈的响应状态:', response.status);
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('添加商圈失败:', errorText);
                    throw new Error('添加商圈失败: ' + errorText);
                }
                const data = await response.json();
                console.log('添加商圈成功，返回数据:', data);
                return data;
            } catch (error) {
                console.error('添加商圈失败:', error);
                console.error('错误详情:', error.message, error.stack);
                throw error;
            }
        },
        
        // 更新商圈
        async update(updatedBusinessDistrict) {
            try {
                const response = await fetch(`${DataManager.apiUrl}/businessDistricts/${updatedBusinessDistrict.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(updatedBusinessDistrict)
                });
                if (!response.ok) {
                    throw new Error('更新商圈失败');
                }
                return await response.json();
            } catch (error) {
                console.error('更新商圈失败:', error);
                throw error;
            }
        },
        
        // 删除商圈
        async delete(id) {
            // 获取当前登录用户信息
            const user = JSON.parse(localStorage.getItem('user'));
            const creatorId = user ? user.id : null;
            
            try {
                const response = await fetch(`${DataManager.apiUrl}/businessDistricts/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ creatorId: creatorId })
                });
                if (!response.ok) {
                    throw new Error('删除商圈失败');
                }
                return await response.json();
            } catch (error) {
                console.error('删除商圈失败:', error);
                throw error;
            }
        }
    }
};

// 初始化数据
DataManager.init().then(() => {
    console.log('数据管理模块初始化成功');
}).catch(error => {
    console.error('数据管理模块初始化失败:', error);
});