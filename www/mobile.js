// 全局变量
let currentUser = null;
let currentView = 'login-view';
let currentSubView = 'projects-view';
let currentProjectId = null;
let currentStoreId = null;
let currentGroupId = null;
let selectedProjects = [];
let projects = [];
let stores = [];
let businessDistricts = [];
let groups = [];

// 加载群组列表
async function loadGroups() {
    const groupList = document.getElementById('group-list');
    if (!groupList) return;
    
    groupList.innerHTML = '<div class="loading"></div>';
    
    try {
        const userId = currentUser ? currentUser.id : null;
        const response = await fetch(`${AppConfig.getApiUrl()}/groups?userId=${userId}`);
        if (!response.ok) {
            throw new Error('获取群组失败');
        }
        groups = await response.json();
        renderGroupList(groups);
    } catch (error) {
        console.error('加载群组失败:', error);
        groupList.innerHTML = '<p class="error">加载群组失败</p>';
    }
}

// 渲染群组列表
function renderGroupList(groupListData) {
    const groupList = document.getElementById('group-list');
    if (!groupList) return;
    
    groupList.innerHTML = '';
    
    if (groupListData.length === 0) {
        groupList.innerHTML = '<p class="empty">暂无群组数据</p>';
        return;
    }
    
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = user ? user.id : null;
    
    groupListData.forEach(group => {
        const isMember = group.isMember === 1 || group.isMember === true;
        const groupItem = document.createElement('div');
        groupItem.className = 'group-item';
        groupItem.innerHTML = `
            <div class="group-header">
                <h3>${group.name}</h3>
                <span class="group-admin">管理员: ${group.adminId}</span>
            </div>
            <p>${group.description || '无描述'}</p>
            ${isMember ? '<p style="color: #27ae60; font-weight: 500; margin: 8px 0;">✓ 已加入</p>' : ''}
            <div class="group-actions">
                ${!isMember ? `<button class="btn-secondary join-group-btn" data-group-id="${group.id}">加入群组</button>` : ''}
                ${isMember && group.adminId !== userId ? `<button class="btn-secondary leave-group-btn" data-group-id="${group.id}">退出群组</button>` : ''}
            </div>
        `;
        groupList.appendChild(groupItem);
    });
    
    // 添加加入群组事件监听
    document.querySelectorAll('.join-group-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const groupId = this.dataset.groupId;
            joinGroup(groupId);
        });
    });
    
    // 添加退出群组事件监听
    document.querySelectorAll('.leave-group-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const groupId = this.dataset.groupId;
            leaveGroup(groupId);
        });
    });
}

// 创建群组
async function createGroup() {
    const groupName = document.getElementById('group-name').value;
    const groupDescription = document.getElementById('group-description').value;
    
    if (!groupName) {
        alert('请输入群组名称');
        return;
    }
    
    try {
        const response = await fetch(`${AppConfig.getApiUrl()}/groups`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: groupName,
                description: groupDescription,
                adminId: currentUser.id
            })
        });
        
        if (!response.ok) {
            throw new Error('创建群组失败');
        }
        
        const result = await response.json();
        alert('群组创建成功');
        closeGroupModal();
        loadGroups();
    } catch (error) {
        console.error('创建群组失败:', error);
        alert('创建群组失败');
    }
}

// 加入群组
async function joinGroup(groupId) {
    try {
        const response = await fetch(`${AppConfig.getApiUrl()}/groups/${groupId}/join`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: currentUser.id
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '加入群组失败');
        }
        
        const result = await response.json();
        alert('加入群组成功');
        loadGroups();
    } catch (error) {
        console.error('加入群组失败:', error);
        alert(error.message || '加入群组失败');
    }
}

// 退出群组
async function leaveGroup(groupId) {
    try {
        const response = await fetch(`${AppConfig.getApiUrl()}/groups/${groupId}/leave`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: currentUser.id
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '退出群组失败');
        }
        
        const result = await response.json();
        alert('退出群组成功');
        loadGroups();
    } catch (error) {
        console.error('退出群组失败:', error);
        alert(error.message || '退出群组失败');
    }
}

// 显示群组模态框
function showGroupModal() {
    document.getElementById('group-id').value = '';
    document.getElementById('group-name').value = '';
    document.getElementById('group-description').value = '';
    document.getElementById('group-modal-title').textContent = '创建群组';
    document.getElementById('group-modal').style.display = 'block';
}

// 关闭群组模态框
function closeGroupModal() {
    document.getElementById('group-modal').style.display = 'none';
}

// 初始化配置
const APP_VERSION = AppConfig.currentVersion;

// 页面加载时初始化环境
(async function() {
    await AppConfig.detectEnvironment();
    console.log('环境初始化完成，API地址:', AppConfig.getApiUrl());
})();

// 加载字段映射配置
(async function() {
    await window.FieldMapper.loadMapping();
    console.log('字段映射配置已加载');
})();

// 自动计算总费用
function calculateTotalCost() {
    const unitPrice = parseFloat(document.getElementById('project-unit-price').value) || 0;
    const otherCost = parseFloat(document.getElementById('project-other-cost').value) || 0;
    const id = document.getElementById('project-id').value;
    
    let totalCost = 0;
    if (id) {
        // 直接从服务器获取最新的门店数据
        fetch(`${AppConfig.getApiUrl()}/stores`)
            .then(response => response.json())
            .then(latestStores => {
                // 过滤出项目关联且非不执行的门店
                const projectStores = latestStores.filter(s => s.projectId.toString() === id.toString() && !s.notExecuted);
                const storeCount = projectStores.length;
                totalCost = unitPrice * storeCount + otherCost;
                document.getElementById('project-cost').value = totalCost.toFixed(2);
            })
            .catch(error => {
                console.error('获取门店数据失败:', error);
                document.getElementById('project-cost').value = otherCost.toFixed(2);
            });
    } else {
        // 新项目，暂时只显示其他费用
        document.getElementById('project-cost').value = otherCost.toFixed(2);
    }
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', function() {
    // 初始化事件监听
    initEventListeners();
    
    // 检查本地存储中的用户信息
    checkLoggedInUser();
    
    // 检查版本更新
    checkForUpdate();
    
    // 为单价和其他费用输入框添加事件监听器
    setTimeout(() => {
        const unitPriceInput = document.getElementById('project-unit-price');
        const otherCostInput = document.getElementById('project-other-cost');
        if (unitPriceInput) {
            unitPriceInput.addEventListener('input', calculateTotalCost);
        }
        if (otherCostInput) {
            otherCostInput.addEventListener('input', calculateTotalCost);
        }
    }, 100);
});

// 比较版本号大小，返回 true 如果 version1 > version2
function compareVersions(version1, version2) {
    const v1 = version1.split('.').map(Number);
    const v2 = version2.split('.').map(Number);
    for (let i = 0; i < Math.max(v1.length, v2.length); i++) {
        const num1 = v1[i] || 0;
        const num2 = v2[i] || 0;
        if (num1 > num2) return 1;
        if (num1 < num2) return -1;
    }
    return 0;
}

// 检查版本更新
async function checkForUpdate(manualCheck = false) {
    try {
        console.log('开始检查版本更新...');
        console.log('当前APP版本:', APP_VERSION);
        
        const versionUrl = AppConfig.getVersionUrl();
        console.log('版本检查地址:', versionUrl);
        
        const response = await fetch(versionUrl + '?t=' + Date.now());
        if (!response.ok) {
            console.log('获取版本信息失败:', response.status);
            if (manualCheck) {
                alert('检查更新失败，请检查网络连接');
            }
            return;
        }
        
        const versionInfo = await response.json();
        console.log('服务器版本信息:', versionInfo);
        
        // 使用配置的更新地址
        versionInfo.updateUrl = AppConfig.getUpdateUrl(versionInfo.version);
        
        // 比较版本号
        const comparisonResult = compareVersions(versionInfo.version, APP_VERSION);
        console.log('版本比较结果:', comparisonResult);
        
        // 只有服务器版本 > 本地版本时才提示更新
        if (comparisonResult > 0) {
            console.log('发现新版本:', versionInfo.version);
            showUpdateDialog(versionInfo);
        } else if (manualCheck) {
            console.log('当前已是最新版本:', APP_VERSION);
            alert('当前已是最新版本 v' + APP_VERSION);
        } else {
            console.log('当前已是最新版本，无需更新:', APP_VERSION);
        }
    } catch (error) {
        console.error('版本检查失败:', error);
        if (manualCheck) {
            alert('检查更新失败，请检查网络连接');
        }
    }
}

// 显示更新对话框
function showUpdateDialog(versionInfo) {
    // 创建更新对话框
    const dialog = document.createElement('div');
    dialog.className = 'update-dialog';
    dialog.innerHTML = `
        <div class="update-dialog-content">
            <h3>发现新版本 ${versionInfo.version}</h3>
            <p>${versionInfo.updateMessage}</p>
            <ul class="release-notes">
                ${versionInfo.releaseNotes.map(note => `<li>${note}</li>`).join('')}
            </ul>
            <div class="update-progress" id="update-progress" style="display: none;">
                <div class="progress-bar-container">
                    <div class="progress-bar" id="progress-bar"></div>
                </div>
                <p id="progress-text">准备下载...</p>
            </div>
            <div class="update-dialog-buttons" id="update-buttons">
                ${versionInfo.forceUpdate ? '' : '<button class="btn-secondary" id="update-later">稍后更新</button>'}
                <button class="btn-primary" id="update-now">立即更新</button>
            </div>
        </div>
    `;

    document.body.appendChild(dialog);

    // 立即更新
    document.getElementById('update-now').addEventListener('click', async function() {
        const updateUrl = versionInfo.updateUrl;

        // 显示下载进度
        document.getElementById('update-buttons').style.display = 'none';
        document.getElementById('update-progress').style.display = 'block';

        // 检查是否在 Capacitor 环境中
        if (window.Capacitor && window.Capacitor.isNativePlatform()) {
            try {
                // 使用 Capacitor Browser 插件打开下载链接
                await Capacitor.Plugins.Browser.open({ url: updateUrl });
                // 打开后保持进度显示
                document.getElementById('progress-text').textContent = '正在浏览器中打开下载...';
            } catch (error) {
                console.error('打开浏览器失败:', error);
                // 降级方案：使用系统浏览器
                window.location.href = updateUrl;
                document.getElementById('progress-text').textContent = '正在打开系统浏览器...';
            }
        } else {
            // 在 Web 环境中使用常规方式
            window.open(updateUrl, '_blank');
            document.getElementById('progress-text').textContent = '正在打开下载页面...';
        }

        if (versionInfo.forceUpdate) {
            // 强制更新，不关闭对话框
        } else {
            // 3秒后自动关闭对话框
            setTimeout(() => {
                dialog.remove();
            }, 3000);
        }
    });

    // 稍后更新
    const laterBtn = document.getElementById('update-later');
    if (laterBtn) {
        laterBtn.addEventListener('click', function() {
            dialog.remove();
        });
    }
}

// 初始化事件监听
function initEventListeners() {
    // 认证相关
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('go-to-register').addEventListener('click', function(e) {
        e.preventDefault();
        showView('register-view');
    });
    document.getElementById('go-to-login').addEventListener('click', function(e) {
        e.preventDefault();
        showView('login-view');
    });
    
    // 底部导航
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const view = this.getAttribute('data-view');
            showSubView(view);
        });
    });
    
    // 项目管理
    document.getElementById('create-project-btn').addEventListener('click', function() {
        openProjectModal();
    });
    document.getElementById('save-project-btn').addEventListener('click', saveProject);
    document.getElementById('cancel-project-btn').addEventListener('click', closeProjectModal);
    document.querySelector('#project-modal .close').addEventListener('click', closeProjectModal);
    document.getElementById('back-to-projects-btn').addEventListener('click', function() {
        showSubView('projects');
    });
    document.getElementById('edit-project-detail-btn').addEventListener('click', function() {
        openProjectModal(currentProjectId);
    });
    document.getElementById('complete-project-btn').addEventListener('click', async function() {
        if (confirm('确定要标记此项目为已完成吗？')) {
            try {
                // 先获取当前项目数据
                const project = projects.find(p => p.id === currentProjectId);
                if (!project) {
                    alert('项目不存在');
                    return;
                }
                
                // 更新完成状态
                const updateData = { ...project, completed: true, creatorId: currentUser ? currentUser.id : null };
                
                const response = await fetch(`${AppConfig.getApiUrl()}/projects/${currentProjectId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(updateData)
                });
                if (response.ok) {
                    alert('项目已标记为完成');
                    // 更新本地数据
                    project.completed = true;
                    loadProjects();
                    await showProjectDetail(currentProjectId);
                } else {
                    const errorData = await response.json();
                    alert('操作失败: ' + (errorData.error || '未知错误'));
                }
            } catch (error) {
                console.error('标记完成失败:', error);
                alert('操作失败，请稍后重试');
            }
        }
    });
    document.getElementById('settle-project-btn').addEventListener('click', async function() {
        if (confirm('确定要标记此项目为已结算吗？')) {
            try {
                // 先获取当前项目数据
                const project = projects.find(p => p.id === currentProjectId);
                if (!project) {
                    alert('项目不存在');
                    return;
                }
                
                // 更新结算状态
                const updateData = { ...project, settled: true, creatorId: currentUser ? currentUser.id : null };
                
                const response = await fetch(`${AppConfig.getApiUrl()}/projects/${currentProjectId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(updateData)
                });
                if (response.ok) {
                    alert('项目已标记为结算');
                    // 更新本地数据
                    project.settled = true;
                    loadProjects();
                    await showProjectDetail(currentProjectId);
                } else {
                    const errorData = await response.json();
                    alert('操作失败: ' + (errorData.error || '未知错误'));
                }
            } catch (error) {
                console.error('标记结算失败:', error);
                alert('操作失败，请稍后重试');
            }
        }
    });
    document.getElementById('delete-project-detail-btn').addEventListener('click', async function() {
        if (confirm('确定要删除这个项目吗？删除后不可恢复！')) {
            try {
                const response = await fetch(`${AppConfig.getApiUrl()}/projects/${currentProjectId}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ creatorId: currentUser ? currentUser.id : null })
                });
                if (response.ok) {
                    alert('项目删除成功');
                    loadProjects();
                    showSubView('projects');
                } else {
                    const errorData = await response.json();
                    alert('删除失败: ' + (errorData.error || '未知错误'));
                }
            } catch (error) {
                console.error('删除项目失败:', error);
                alert('删除失败，请稍后重试');
            }
        }
    });
    
    // 门店管理
    document.getElementById('create-store-btn').addEventListener('click', function() {
        openStoreModal();
    });
    document.getElementById('save-store-btn').addEventListener('click', saveStore);
    document.getElementById('cancel-store-btn').addEventListener('click', closeStoreModal);
    document.querySelector('#store-modal .close').addEventListener('click', closeStoreModal);
    document.getElementById('back-to-stores-btn').addEventListener('click', function() {
        showSubView('stores');
    });
    document.getElementById('edit-store-detail-btn').addEventListener('click', function() {
        openStoreModal(currentStoreId);
    });
    document.getElementById('delete-store-detail-btn').addEventListener('click', async function() {
        if (confirm('确定要删除这个门店吗？删除后不可恢复！')) {
            try {
                const response = await fetch(`${AppConfig.getApiUrl()}/stores/${currentStoreId}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ creatorId: currentUser ? currentUser.id : null })
                });
                if (response.ok) {
                    alert('门店删除成功');
                    loadStores();
                    showSubView('stores');
                } else {
                    const errorData = await response.json();
                    alert('删除失败: ' + (errorData.error || '未知错误'));
                }
            } catch (error) {
                console.error('删除门店失败:', error);
                alert('删除失败，请稍后重试');
            }
        }
    });
    
    // 商圈管理
    document.getElementById('add-business-district-btn').addEventListener('click', addBusinessDistrict);
    
    // 用户中心
    document.getElementById('user-profile-form').addEventListener('submit', updateUserProfile);
    document.getElementById('logout-btn').addEventListener('click', logout);
    document.getElementById('check-update-btn').addEventListener('click', function() {
        checkForUpdate(true);
    });
    
    // 筛选器
    document.getElementById('project-completed-filter').addEventListener('change', filterProjects);
    document.getElementById('project-settled-filter').addEventListener('change', filterProjects);
    document.getElementById('project-sort-filter').addEventListener('change', filterProjects);
    document.getElementById('project-store-completed-filter').addEventListener('change', filterProjectStores);
    document.getElementById('project-store-not-executed-filter').addEventListener('change', filterProjectStores);
    document.getElementById('completed-filter').addEventListener('change', filterStores);
    document.getElementById('sort-filter').addEventListener('change', filterStores);
    
    // 分页
    document.getElementById('prev-page').addEventListener('click', prevPage);
    document.getElementById('next-page').addEventListener('click', nextPage);
    
    // 导出
    document.getElementById('export-projects-btn').addEventListener('click', exportProjects);
    document.getElementById('export-stores-btn').addEventListener('click', exportStores);
    
    // 多选下拉框
    document.getElementById('project-select-btn').addEventListener('click', toggleProjectSelectDropdown);
    document.getElementById('select-all-projects').addEventListener('change', toggleSelectAllProjects);
    document.getElementById('project-select-confirm').addEventListener('click', confirmProjectSelection);
    
    // 群组相关事件监听
    if (document.getElementById('create-group-btn')) {
        document.getElementById('create-group-btn').addEventListener('click', showGroupModal);
    }
    
    if (document.getElementById('save-group-btn')) {
        document.getElementById('save-group-btn').addEventListener('click', createGroup);
    }
    
    if (document.getElementById('cancel-group-btn')) {
        document.getElementById('cancel-group-btn').addEventListener('click', closeGroupModal);
    }
    
    if (document.querySelector('#group-modal .close')) {
        document.querySelector('#group-modal .close').addEventListener('click', closeGroupModal);
    }
    
    // 点击模态框外部关闭
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('group-modal');
        if (e.target === modal) {
            closeGroupModal();
        }
    });
    
    // 筛选区域切换
    document.getElementById('project-filter-toggle').addEventListener('click', function() {
        toggleFilterSection('project');
    });
    document.getElementById('store-filter-toggle').addEventListener('click', function() {
        toggleFilterSection('store');
    });
    document.getElementById('project-store-filter-toggle').addEventListener('click', function() {
        toggleFilterSection('project-store');
    });
}

// 切换筛选区域显示/隐藏
function toggleFilterSection(type) {
    const filterSection = document.getElementById(type + '-filter-section');
    const filterToggle = document.getElementById(type + '-filter-toggle');
    const filterArrow = document.getElementById(type + '-filter-arrow');
    
    if (filterSection.style.display === 'none') {
        filterSection.style.display = 'block';
        filterToggle.classList.add('active');
        filterArrow.classList.remove('fa-chevron-down');
        filterArrow.classList.add('fa-chevron-up');
    } else {
        filterSection.style.display = 'none';
        filterToggle.classList.remove('active');
        filterArrow.classList.remove('fa-chevron-up');
        filterArrow.classList.add('fa-chevron-down');
    }
}

// 检查本地存储中的用户信息
function checkLoggedInUser() {
    const userJson = localStorage.getItem('user');
    if (userJson) {
        currentUser = JSON.parse(userJson);
        showView('main-view');
        showSubView('projects');
        updateUserInfo();
        loadProjects();
        loadStores();
        loadBusinessDistricts();
    } else {
        showView('login-view');
    }
}

// 显示视图
function showView(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.style.display = 'none';
    });
    document.getElementById(viewId).style.display = 'block';
    currentView = viewId;
}

// 显示子视图
function showSubView(subViewId) {
    document.querySelectorAll('.sub-view').forEach(view => {
        view.style.display = 'none';
    });
    const viewElement = document.getElementById(subViewId + '-view');
    if (viewElement) {
        viewElement.style.display = 'block';
        currentSubView = subViewId + '-view';
    }
    
    // 更新导航栏状态
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-view') === subViewId) {
            item.classList.add('active');
        }
    });
    
    // 加载对应的数据
    if (subViewId === 'projects') {
        loadProjects();
    } else if (subViewId === 'stores') {
        loadStores();
    } else if (subViewId === 'business-districts') {
        loadBusinessDistricts();
    } else if (subViewId === 'groups') {
        loadGroups();
    } else if (subViewId === 'user-profile') {
        loadUserProfile();
    }
}

// 更新用户信息显示
function updateUserInfo() {
    // 退出按钮现在在个人中心页面，不需要在头部显示/隐藏
    // 登录状态通过 localStorage 管理
}

// 处理登录
async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const response = await fetch(`${AppConfig.getApiUrl()}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data;
            localStorage.setItem('user', JSON.stringify(data));
            showView('main-view');
            showSubView('projects');
            updateUserInfo();
            loadProjects();
            loadStores();
            loadBusinessDistricts();
        } else {
            alert(data.error || '用户名或密码错误');
        }
    } catch (error) {
        console.error('登录失败:', error);
        alert('登录失败: ' + error.message);
    }
}

// 处理注册
async function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('register-username').value;
    const password = document.getElementById('register-password').value;
    const email = document.getElementById('register-email').value;
    const phone = document.getElementById('register-phone').value;
    const role = document.getElementById('register-role').value;
    
    try {
        const response = await fetch(`${AppConfig.getApiUrl()}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password, email, phone, role })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data;
            localStorage.setItem('user', JSON.stringify(data));
            showView('main-view');
            showSubView('projects');
            updateUserInfo();
            loadProjects();
            loadStores();
            loadBusinessDistricts();
        } else {
            alert(data.error || '注册失败');
        }
    } catch (error) {
        console.error('注册失败:', error);
        alert('注册失败，请检查网络连接');
    }
}

// 登出
function logout() {
    currentUser = null;
    localStorage.removeItem('user');
    showView('login-view');
}

// 加载项目列表
async function loadProjects() {
    const projectList = document.getElementById('project-list');
    if (!projectList) return;
    
    projectList.innerHTML = '<div class="loading"></div>';
    
    try {
        const userId = currentUser ? currentUser.id : null;
        const response = await fetch(`${AppConfig.getApiUrl()}/projects?userId=${userId}`);
        if (!response.ok) {
            throw new Error('获取项目失败');
        }
        projects = await response.json();
        
        const filteredProjects = filterProjects();
        renderProjectList(filteredProjects);
    } catch (error) {
        console.error('加载项目失败:', error);
        projectList.innerHTML = '<p class="error">加载项目失败</p>';
    }
}

// 筛选项目
function filterProjects() {
    const completedFilter = document.getElementById('project-completed-filter').value;
    const settledFilter = document.getElementById('project-settled-filter').value;
    const sortFilter = document.getElementById('project-sort-filter').value;
    
    let filtered = projects;
    
    if (completedFilter !== '') {
        const completedValue = parseInt(completedFilter);
        filtered = filtered.filter(p => p.completed === completedValue);
    }
    
    if (settledFilter !== '') {
        const settledValue = parseInt(settledFilter);
        filtered = filtered.filter(p => p.settled === settledValue);
    }
    
    if (sortFilter === 'deadline-asc') {
        filtered.sort((a, b) => {
            if (!a.deadline && !b.deadline) return 0;
            if (!a.deadline) return 1;
            if (!b.deadline) return -1;
            return new Date(a.deadline) - new Date(b.deadline);
        });
    } else if (sortFilter === 'deadline-desc') {
        filtered.sort((a, b) => {
            if (!a.deadline && !b.deadline) return 0;
            if (!a.deadline) return 1;
            if (!b.deadline) return -1;
            return new Date(b.deadline) - new Date(a.deadline);
        });
    }
    
    // 重新渲染项目列表
    renderProjectList(filtered);
    
    return filtered;
}

// 渲染项目列表
function renderProjectList(projectListData) {
    const projectList = document.getElementById('project-list');
    if (!projectList) return;
    
    projectList.innerHTML = '';
    
    if (projectListData.length === 0) {
        projectList.innerHTML = '<p class="empty">暂无项目数据</p>';
        return;
    }
    
    projectListData.forEach(project => {
        const projectItem = document.createElement('div');
        projectItem.className = 'project-item';
        projectItem.innerHTML = `
            <div class="project-header">
                <h3>${project.name}</h3>
                <span class="project-deadline">截止日期: ${project.deadline}</span>
            </div>
            <p>进店时间: ${project.visitTime || '未设置'}</p>
            <div class="project-meta">
                <span>单价: ¥${project.unitPrice || 0}</span>
                <span>总费用: ¥${project.cost || 0}</span>
                <span>已完成: ${project.completed ? '是' : '否'}</span>
            </div>
        `;
        projectItem.addEventListener('click', function() {
            showProjectDetail(project.id);
        });
        projectList.appendChild(projectItem);
    });
}

// 显示项目详情
async function showProjectDetail(projectId) {
    currentProjectId = projectId;
    const projectDetail = document.getElementById('project-detail');
    
    projectDetail.innerHTML = '<div class="loading"></div>';
    
    try {
        // 从服务器重新获取项目数据
        const response = await fetch(`${AppConfig.getApiUrl()}/projects/${projectId}`);
        if (!response.ok) {
            throw new Error('获取项目详情失败');
        }
        
        const project = await response.json();
        console.log('从服务器获取的项目数据:', project);
        
        // 计算总费用 = 单价 * 执行的门店数量 + 其他费用
        let totalCost = 0;
        if (project.id) {
            // 直接从服务器获取最新的门店数据
            try {
                const response = await fetch(`${AppConfig.getApiUrl()}/stores`);
                if (response.ok) {
                    const latestStores = await response.json();
                    // 过滤出项目关联且非不执行的门店
                    const projectStores = latestStores.filter(s => s.projectId.toString() === project.id.toString() && !s.notExecuted);
                    const storeCount = projectStores.length;
                    totalCost = (project.cost || 0) * storeCount + (project.otherCost || 0);
                }
            } catch (error) {
                console.error('获取门店数据失败:', error);
                totalCost = 0;
            }
        }
        
        projectDetail.innerHTML = `
            <h3>${project.name}</h3>
            <p><strong>描述:</strong> ${project.description || '无描述'}</p>
            <p><strong>截止日期:</strong> ${project.deadline}</p>
            <p><strong>进店时间:</strong> ${project.visitTime || '未设置'}</p>
            <p><strong>预计执行日期:</strong> ${project.estimatedExecutionTime || '未设置'}</p>
            <p><strong>周末执行:</strong> ${project.weekend ? '是' : '否'}</p>
            <p><strong>单价:</strong> ¥${project.cost !== undefined && project.cost !== null ? project.cost : '未设置'}</p>
            <p><strong>其他费用:</strong> ¥${project.otherCost || '未设置'}</p>
            <p><strong>总费用:</strong> ¥${totalCost.toFixed(2)}</p>
            <p><strong>账期:</strong> ${project.accountPeriod || '未设置'}</p>
            <p><strong>对账人:</strong> ${project['负责人'] || '未设置'}</p>
            <p><strong>备注:</strong> ${project.remark || '无备注'}</p>
            <p><strong>已完成:</strong> ${project.completed ? '是' : '否'}</p>
            <p><strong>已结算:</strong> ${project.settled ? '是' : '否'}</p>
        `;
        
        showSubView('project-detail');
        loadProjectStores(projectId);
    } catch (error) {
        console.error('显示项目详情失败:', error);
        projectDetail.innerHTML = '<p class="error">加载项目详情失败</p>';
    }
}

// 加载项目关联的门店
function loadProjectStores(projectId) {
    const storeList = document.getElementById('project-stores-list');
    storeList.innerHTML = '<div class="loading"></div>';
    
    setTimeout(() => {
        const filteredStores = filterProjectStores(projectId);
        storeList.innerHTML = '';
        
        filteredStores.forEach(store => {
            const storeItem = document.createElement('div');
            storeItem.className = 'store-item';
            storeItem.innerHTML = `
                <h3>${store.name}</h3>
                <p><strong>地址:</strong> ${store.address || '未设置'}</p>
            `;
            storeItem.addEventListener('click', function() {
                showStoreDetail(store.id);
            });
            storeList.appendChild(storeItem);
        });
    }, 500);
}

// 筛选项目门店
function filterProjectStores(projectId) {
    const completedFilter = document.getElementById('project-store-completed-filter').value;
    const notExecutedFilter = document.getElementById('project-store-not-executed-filter').value;
    
    let filtered = stores.filter(s => s.projectId === projectId);
    
    if (completedFilter !== '') {
        const completedValue = parseInt(completedFilter);
        filtered = filtered.filter(s => s.completed === completedValue);
    }
    
    if (notExecutedFilter !== '') {
        const notExecutedValue = parseInt(notExecutedFilter);
        filtered = filtered.filter(s => s.notExecuted === notExecutedValue);
    }
    
    return filtered;
}

// 打开项目模态框
function openProjectModal(projectId = null) {
    const modal = document.getElementById('project-modal');
    const title = document.getElementById('project-modal-title');
    const form = document.getElementById('project-form');
    
    if (projectId) {
        const project = projects.find(p => p.id === projectId);
        if (project) {
            title.textContent = '编辑项目';
            document.getElementById('project-id').value = project.id;
            document.getElementById('project-name').value = project.name;
            document.getElementById('project-description').value = project.description || '';
            document.getElementById('project-deadline').value = project.deadline;
            document.getElementById('project-visit-time').value = project.visitTime || '';
            document.getElementById('project-estimated-time').value = project.estimatedExecutionTime || '';
            document.getElementById('project-weekend').checked = project.weekend;
            // 使用字段映射工具获取单价字段
            const unitPriceField = window.FieldMapper.getField('project', 'unitPrice');
            document.getElementById('project-unit-price').value = project[unitPriceField] || '';
            document.getElementById('project-other-cost').value = project.otherCost || '';
            document.getElementById('project-payment-period').value = project.accountPeriod || '';
            document.getElementById('project-reconciliation-person').value = project['负责人'] || '';
            document.getElementById('project-remark').value = project.remark || '';
            
            // 自动计算总费用
            setTimeout(calculateTotalCost, 100);
        }
    } else {
        title.textContent = '添加项目';
        form.reset();
        document.getElementById('project-id').value = '';
    }
    
    modal.style.display = 'block';
}

// 关闭项目模态框
function closeProjectModal() {
    document.getElementById('project-modal').style.display = 'none';
}

// 保存项目
async function saveProject() {
    const id = document.getElementById('project-id').value;
    const name = document.getElementById('project-name').value;
    const description = document.getElementById('project-description').value;
    const deadline = document.getElementById('project-deadline').value;
    const visitTime = document.getElementById('project-visit-time').value;
    const estimatedTime = document.getElementById('project-estimated-time').value;
    const weekend = document.getElementById('project-weekend').checked;
    const unitPrice = parseFloat(document.getElementById('project-unit-price').value) || 0;
    const otherCost = parseFloat(document.getElementById('project-other-cost').value) || 0;
    const paymentPeriod = document.getElementById('project-payment-period').value;
    const reconciliationPerson = document.getElementById('project-reconciliation-person').value;
    const remark = document.getElementById('project-remark').value;
    
    if (!name) {
        alert('请填写项目名称');
        return;
    }
    
    // 注意：与电脑端保持一致，使用 cost 字段存储单价
    // 总费用将由服务器根据单价和门店数量自动计算
    
    // 准备项目数据
    const projectData = {
        name,
        description,
        deadline,
        visitTime,
        estimatedExecutionTime: estimatedTime,
        weekend,
        unitPrice: unitPrice,  // 前端字段名
        otherCost,
        accountPeriod: paymentPeriod,
        reconciliationPerson: reconciliationPerson,  // 前端字段名
        remark
    };
    
    // 如果是编辑现有项目，保留原有的 completed 和 settled 值
    if (id) {
        const existingProject = projects.find(p => p.id === id);
        if (existingProject) {
            projectData.completed = existingProject.completed;
            projectData.settled = existingProject.settled;
        }
    } else {
        // 新建项目默认为未完成和未结算
        projectData.completed = false;
        projectData.settled = false;
    }
    
    // 使用字段映射工具映射到后端字段名
    const mappedProjectData = window.FieldMapper.mapObject('project', projectData);
    
    // 添加创建者ID
    mappedProjectData.creatorId = currentUser ? currentUser.id : null;
    
    try {
        let response;
        if (id) {
            // 编辑现有项目
            response = await fetch(`${AppConfig.getApiUrl()}/projects/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(mappedProjectData)
            });
        } else {
            // 添加新项目
            response = await fetch(`${AppConfig.getApiUrl()}/projects`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(mappedProjectData)
            });
        }
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || '保存失败');
        }
        
        // 获取保存后的项目数据
        const savedProject = await response.json();
        console.log('保存后的项目数据:', savedProject);
        
        closeProjectModal();
        loadProjects();
        loadStores(); // 更新门店列表中的项目选项
        
        // 如果在项目详情页面，刷新详情显示
        if (currentProjectId) {
            await showProjectDetail(currentProjectId);
        }
    } catch (error) {
        console.error('保存项目失败:', error);
        alert('保存项目失败: ' + error.message);
    }
}

// 加载门店列表
async function loadStores() {
    const storeList = document.getElementById('store-list');
    if (!storeList) return;
    
    storeList.innerHTML = '<div class="loading"></div>';
    
    try {
        const creatorId = currentUser ? currentUser.id : null;
        const response = await fetch(`${AppConfig.getApiUrl()}/stores?creatorId=${creatorId}`);
        if (!response.ok) {
            throw new Error('获取门店失败');
        }
        stores = await response.json();
        
        const filteredStores = filterStores();
        renderStoreList(filteredStores);
        
        // 更新分页信息
        updatePagination();
    } catch (error) {
        console.error('加载门店失败:', error);
        storeList.innerHTML = '<p class="error">加载门店失败</p>';
    }
}

// 筛选门店
function filterStores() {
    const completedFilter = document.getElementById('completed-filter').value;
    const sortFilter = document.getElementById('sort-filter').value;
    
    let filtered = stores;
    
    if (selectedProjects.length > 0) {
        filtered = filtered.filter(s => selectedProjects.includes(s.projectId));
    }
    
    if (completedFilter !== '') {
        filtered = filtered.filter(s => s.completed.toString() === completedFilter);
    }
    
    if (sortFilter === 'businessDistrict') {
        filtered.sort((a, b) => {
            const districtA = businessDistricts.find(d => d.id === a.businessDistrictId)?.name || '';
            const districtB = businessDistricts.find(d => d.id === b.businessDistrictId)?.name || '';
            return districtA.localeCompare(districtB);
        });
    }
    
    // 重新渲染门店列表
    renderStoreList(filtered);
    
    return filtered;
}

// 渲染门店列表
function renderStoreList(storeListData) {
    const storeList = document.getElementById('store-list');
    if (!storeList) return;
    
    storeList.innerHTML = '';
    
    if (storeListData.length === 0) {
        storeList.innerHTML = '<p class="empty">暂无门店数据</p>';
        return;
    }
    
    storeListData.forEach(store => {
        const storeItem = document.createElement('div');
        storeItem.className = 'store-item';
        const district = businessDistricts.find(d => d.id === store.businessDistrictId);
        const project = projects.find(p => p.id === store.projectId);
        storeItem.innerHTML = `
            <h3>${store.name}</h3>
            <p>${project ? project.name : '未设置项目'}</p>
            <p>${store.address || '未设置地址'}</p>
            <p>${district ? district.name : '未设置商圈'}</p>
        `;
        storeItem.addEventListener('click', function() {
            showStoreDetail(store.id);
        });
        storeList.appendChild(storeItem);
    });
}

// 显示门店详情
function showStoreDetail(storeId) {
    currentStoreId = storeId;
    const store = stores.find(s => s.id === storeId);
    const storeDetail = document.getElementById('store-detail');
    
    if (store) {
        const project = projects.find(p => p.id === store.projectId);
        const businessDistrict = businessDistricts.find(d => d.id === store.businessDistrictId);
        
        storeDetail.innerHTML = `
            <h3>${store.name}</h3>
            <p><strong>所属项目:</strong> ${project ? project.name : '未设置'}</p>
            <p><strong>地址:</strong> ${store.address || '未设置'}</p>
            <p><strong>联系人:</strong> ${store.contact || '未设置'}</p>
            <p><strong>联系电话:</strong> ${store.phone || '未设置'}</p>
            <p><strong>商圈:</strong> ${businessDistrict ? businessDistrict.name : '未设置'}</p>
            <p><strong>完成状态:</strong> ${store.completed ? '已完成' : '未完成'}</p>
            <p><strong>不执行:</strong> ${store.notExecuted ? '是' : '否'}</p>
            <p><strong>备注:</strong> ${store.notes || '无'}</p>
        `;
        
        showSubView('store-detail');
    }
}

// 打开门店模态框
function openStoreModal(storeId = null) {
    const modal = document.getElementById('store-modal');
    const title = document.getElementById('store-modal-title');
    const form = document.getElementById('store-form');
    const projectSelect = document.getElementById('store-project');
    const districtSelect = document.getElementById('store-business-district');
    
    // 填充项目选项
    projectSelect.innerHTML = '';
    projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        projectSelect.appendChild(option);
    });
    
    // 填充商圈选项
    districtSelect.innerHTML = '<option value="">请选择商圈</option>';
    businessDistricts.forEach(district => {
        const option = document.createElement('option');
        option.value = district.id;
        option.textContent = district.name;
        districtSelect.appendChild(option);
    });
    
    if (storeId) {
        const store = stores.find(s => s.id === storeId);
        if (store) {
            title.textContent = '编辑门店';
            document.getElementById('store-id').value = store.id;
            document.getElementById('store-name').value = store.name;
            document.getElementById('store-project').value = store.projectId;
            document.getElementById('store-address').value = store.address || '';
            document.getElementById('store-contact').value = store.contact || '';
            document.getElementById('store-phone').value = store.phone || '';
            document.getElementById('store-business-district').value = store.businessDistrictId || '';
            document.getElementById('store-completed').checked = store.completed || false;
            document.getElementById('store-not-executed').checked = store.notExecuted || false;
            document.getElementById('store-notes').value = store.notes || '';
        }
    } else {
        title.textContent = '添加门店';
        form.reset();
        document.getElementById('store-id').value = '';
    }
    
    modal.style.display = 'block';
}

// 关闭门店模态框
function closeStoreModal() {
    document.getElementById('store-modal').style.display = 'none';
}

// 保存门店
async function saveStore() {
    const id = document.getElementById('store-id').value;
    const projectId = parseInt(document.getElementById('store-project').value);
    const name = document.getElementById('store-name').value;
    const address = document.getElementById('store-address').value;
    const contact = document.getElementById('store-contact').value;
    const phone = document.getElementById('store-phone').value;
    const businessDistrictId = document.getElementById('store-business-district').value ? parseInt(document.getElementById('store-business-district').value) : null;
    const completed = document.getElementById('store-completed').checked;
    const notExecuted = document.getElementById('store-not-executed').checked;
    const notes = document.getElementById('store-notes').value;
    
    if (!name) {
        alert('请填写门店名称');
        return;
    }
    
    const storeData = {
        projectId,
        name,
        address,
        contact,
        phone,
        businessDistrictId,
        completed,
        notExecuted,
        notes,
        creatorId: currentUser ? currentUser.id : null
    };
    
    try {
        let response;
        if (id) {
            // 编辑现有门店
            response = await fetch(`${AppConfig.getApiUrl()}/stores/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(storeData)
            });
        } else {
            // 添加新门店
            response = await fetch(`${AppConfig.getApiUrl()}/stores`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(storeData)
            });
        }
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || '保存失败');
        }
        
        closeStoreModal();
        loadStores();
    } catch (error) {
        console.error('保存门店失败:', error);
        alert('保存门店失败: ' + error.message);
    }
}

// 加载商圈列表
async function loadBusinessDistricts() {
    const businessDistrictList = document.getElementById('business-district-list');
    if (!businessDistrictList) return;
    
    businessDistrictList.innerHTML = '<div class="loading"></div>';
    
    try {
        const creatorId = currentUser ? currentUser.id : null;
        const response = await fetch(`${AppConfig.getApiUrl()}/businessDistricts?creatorId=${creatorId}`);
        if (!response.ok) {
            throw new Error('获取商圈失败');
        }
        businessDistricts = await response.json();
        
        businessDistrictList.innerHTML = '';
        
        businessDistricts.forEach(district => {
            const districtItem = document.createElement('div');
            districtItem.className = 'business-district-item';
            districtItem.innerHTML = `
                <h3>${district.name}</h3>
                <button class="btn-secondary">编辑</button>
            `;
            businessDistrictList.appendChild(districtItem);
        });
    } catch (error) {
        console.error('加载商圈失败:', error);
        businessDistrictList.innerHTML = '<p class="error">加载商圈失败</p>';
    }
}

// 添加商圈
async function addBusinessDistrict() {
    const name = document.getElementById('business-district-name-input').value;
    if (name) {
        try {
            const response = await fetch(`${AppConfig.getApiUrl()}/businessDistricts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, creatorId: currentUser ? currentUser.id : null })
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || '保存失败');
            }
            
            document.getElementById('business-district-name-input').value = '';
            loadBusinessDistricts();
        } catch (error) {
            console.error('添加商圈失败:', error);
            alert('添加商圈失败: ' + error.message);
        }
    }
}

// 加载用户个人信息
function loadUserProfile() {
    if (currentUser) {
        document.getElementById('profile-username').value = currentUser.username;
        document.getElementById('profile-email').value = currentUser.email || '';
        document.getElementById('profile-phone').value = currentUser.phone || '';
        document.getElementById('profile-role').value = currentUser.role;
        document.getElementById('profile-password').value = '';
        document.getElementById('version-display').textContent = '当前版本: v' + APP_VERSION;
    }
}

// 更新用户个人信息
async function updateUserProfile(e) {
    e.preventDefault();
    if (currentUser) {
        const email = document.getElementById('profile-email').value;
        const phone = document.getElementById('profile-phone').value;
        const role = document.getElementById('profile-role').value;
        const password = document.getElementById('profile-password').value;
        
        const updateData = { email, phone, role };
        if (password) {
            updateData.password = password;
        }
        
        try {
            const response = await fetch(`${AppConfig.getApiUrl()}/auth/user/${currentUser.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updateData)
            });
            
            const data = await response.json();
            
            if (response.ok) {
                currentUser = data;
                localStorage.setItem('user', JSON.stringify(data));
                alert('个人信息更新成功');
            } else {
                alert(data.error || '更新失败');
            }
        } catch (error) {
            console.error('更新失败:', error);
            alert('更新失败，请检查网络连接');
        }
    }
}

// 切换项目选择下拉框
function toggleProjectSelectDropdown() {
    const dropdown = document.getElementById('project-select-dropdown');
    const projectOptions = document.getElementById('project-options');
    
    // 填充项目选项
    projectOptions.innerHTML = '';
    projects.forEach(project => {
        const option = document.createElement('div');
        option.innerHTML = `
            <input type="checkbox" id="project-${project.id}" value="${project.id}" ${selectedProjects.includes(project.id) ? 'checked' : ''}>
            <label for="project-${project.id}">${project.name}</label>
        `;
        option.querySelector('input').addEventListener('change', function() {
            const projectId = parseInt(this.value);
            if (this.checked) {
                if (!selectedProjects.includes(projectId)) {
                    selectedProjects.push(projectId);
                }
            } else {
                selectedProjects = selectedProjects.filter(id => id !== projectId);
            }
        });
        projectOptions.appendChild(option);
    });
    
    dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
}

// 切换全选项目
function toggleSelectAllProjects() {
    const selectAll = document.getElementById('select-all-projects');
    const checkboxes = document.querySelectorAll('#project-options input[type="checkbox"]');
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = selectAll.checked;
    });
    
    if (selectAll.checked) {
        selectedProjects = projects.map(p => p.id);
    } else {
        selectedProjects = [];
    }
}

// 确认项目选择
function confirmProjectSelection() {
    document.getElementById('project-select-dropdown').style.display = 'none';
    loadStores();
}

// 上一页
function prevPage() {
    // 实现分页逻辑
    alert('上一页');
}

// 下一页
function nextPage() {
    // 实现分页逻辑
    alert('下一页');
}

// 更新分页信息
function updatePagination() {
    // 实现分页信息更新
    document.getElementById('page-info').textContent = '第 1 页，共 1 页';
}

// 导出项目
function exportProjects() {
    // 实现导出逻辑
    alert('导出项目');
}

// 导出门店
function exportStores() {
    // 实现导出逻辑
    alert('导出门店');
}

// 点击模态框外部关闭
window.onclick = function(event) {
    const projectModal = document.getElementById('project-modal');
    const storeModal = document.getElementById('store-modal');
    
    if (event.target == projectModal) {
        projectModal.style.display = 'none';
    }
    
    if (event.target == storeModal) {
        storeModal.style.display = 'none';
    }
};