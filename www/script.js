// 应用主逻辑
class MarketResearchApp {
    constructor() {
        this.currentView = 'projects';
        this.currentPage = 1;
        this.pageSize = 15;
        this.totalStores = 0;
        this.init();
    }
    
    async init() {
        // 等待DOM加载完成
        if (document.readyState === 'loading') {
            await new Promise(resolve => {
                document.addEventListener('DOMContentLoaded', resolve);
            });
        }
        
        // 等待数据库初始化
        await DataManager.init();
        // 初始化视图
        this.setupEventListeners();
        // 检查用户是否已登录
        this.checkAuthStatus();
    }
    
    // 检查认证状态
    checkAuthStatus() {
        const user = localStorage.getItem('user');
        if (user) {
            // 用户已登录，显示主应用界面
            this.showMainApp();
        } else {
            // 用户未登录，显示登录页面
            this.showLoginPage();
        }
    }
    
    // 显示登录页面
    showLoginPage() {
        document.getElementById('login-view').style.display = 'flex';
        document.getElementById('register-view').style.display = 'none';
        document.getElementById('projects-view').style.display = 'none';
        document.getElementById('stores-view').style.display = 'none';
        document.getElementById('business-districts-view').style.display = 'none';
        document.getElementById('sidebar').style.display = 'none';
    }
    
    // 显示注册页面
    showRegisterPage() {
        document.getElementById('login-view').style.display = 'none';
        document.getElementById('register-view').style.display = 'flex';
        document.getElementById('projects-view').style.display = 'none';
        document.getElementById('stores-view').style.display = 'none';
        document.getElementById('business-districts-view').style.display = 'none';
        document.getElementById('sidebar').style.display = 'none';
    }
    
    // 显示主应用界面
    async showMainApp() {
        document.getElementById('login-view').style.display = 'none';
        document.getElementById('register-view').style.display = 'none';
        document.getElementById('projects-view').style.display = 'block';
        document.getElementById('user-profile-view').style.display = 'none';
        document.getElementById('sidebar').style.display = 'block';
        
        // 显示用户信息
        const user = JSON.parse(localStorage.getItem('user'));
        console.log('用户信息:', user);
        if (user) {
            document.getElementById('user-profile-btn').textContent = user.username;
            document.getElementById('user-info').style.display = 'flex';
            console.log('用户角色:', user.role);
        } else {
            console.log('用户未登录');
        }
        
        await this.renderProjects();
        await this.renderProjectCheckboxes();
    }
    
    // 登录
    async login(username, password) {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            console.log('登录响应数据:', data);
            
            if (response.ok) {
                // 登录成功，保存用户信息到本地存储
                console.log('登录成功，保存用户信息:', data);
                localStorage.setItem('user', JSON.stringify(data));
                console.log('localStorage中的用户信息:', localStorage.getItem('user'));
                await this.showMainApp();
                return { success: true, message: data.message };
            } else {
                console.log('登录失败:', data.error);
                return { success: false, message: data.error };
            }
        } catch (error) {
            console.error('登录失败:', error);
            return { success: false, message: '登录失败，请检查网络连接' };
        }
    }
    
    // 注册
    async register(username, password, email, phone, role) {
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password, email, phone, role })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                return { success: true, message: data.message };
            } else {
                return { success: false, message: data.error };
            }
        } catch (error) {
            return { success: false, message: '注册失败，请检查网络连接' };
        }
    }
    
    // 退出登录
    logout() {
        localStorage.removeItem('user');
        // 隐藏用户信息
        document.getElementById('user-info').style.display = 'none';
        this.showLoginPage();
    }
    
    // 显示用户信息页面
    async showUserProfilePage() {
        document.getElementById('projects-view').style.display = 'none';
        document.getElementById('stores-view').style.display = 'none';
        document.getElementById('business-districts-view').style.display = 'none';
        document.getElementById('user-profile-view').style.display = 'block';
        
        // 加载用户信息
        await this.loadUserProfile();
    }
    
    // 加载用户信息
    async loadUserProfile() {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            // 直接从本地存储中获取用户信息，绕过API调用
            document.getElementById('profile-username').value = user.username;
            document.getElementById('profile-email').value = user.email;
            document.getElementById('profile-phone').value = user.phone || '';
            document.getElementById('profile-role').value = user.role || '访问员';
        }
    }
    
    // 保存用户信息
    async saveUserProfile(email, phone, role, password) {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            try {
                // 直接更新本地存储的用户信息，绕过API调用
                user.email = email;
                user.phone = phone;
                user.role = role;
                if (password) {
                    user.password = password;
                }
                localStorage.setItem('user', JSON.stringify(user));
                // 更新用户信息按钮的文本
                document.getElementById('user-profile-btn').textContent = user.username;
                return { success: true, message: '用户信息更新成功' };
            } catch (error) {
                return { success: false, message: '保存用户信息失败' };
            }
        }
        return { success: false, message: '用户未登录' };
    }
    
    // 设置事件监听器
    setupEventListeners() {
        // 导航切换
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', async (e) => {
                const view = e.target.dataset.view;
                if (view === 'logout') {
                    this.logout();
                } else {
                    await this.switchView(view);
                }
            });
        });
        
        // 登录表单提交
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const username = document.getElementById('login-username').value;
                const password = document.getElementById('login-password').value;
                
                const result = await this.login(username, password);
                if (!result.success) {
                    alert(result.message);
                }
            });
        }
        
        // 注册表单提交
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const username = document.getElementById('register-username').value;
                const password = document.getElementById('register-password').value;
                const email = document.getElementById('register-email').value;
                const phone = document.getElementById('register-phone').value;
                const role = document.getElementById('register-role').value;
                
                const result = await this.register(username, password, email, phone, role);
                if (result.success) {
                    alert(result.message);
                    this.showLoginPage();
                } else {
                    alert(result.message);
                }
            });
        }
        
        // 切换到注册页面
        const goToRegister = document.getElementById('go-to-register');
        if (goToRegister) {
            goToRegister.addEventListener('click', (e) => {
                e.preventDefault();
                this.showRegisterPage();
            });
        }
        
        // 切换到登录页面
        const goToLogin = document.getElementById('go-to-login');
        if (goToLogin) {
            goToLogin.addEventListener('click', (e) => {
                e.preventDefault();
                this.showLoginPage();
            });
        }
        
        // 退出按钮点击事件
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.logout();
            });
        }
        
        // 用户信息按钮点击事件
        const userProfileBtn = document.getElementById('user-profile-btn');
        if (userProfileBtn) {
            userProfileBtn.addEventListener('click', async () => {
                await this.showUserProfilePage();
            });
        }
        
        // 返回主页面按钮点击事件
        const backToMainBtn = document.getElementById('back-to-main-btn');
        if (backToMainBtn) {
            backToMainBtn.addEventListener('click', async () => {
                await this.showMainApp();
            });
        }
        
        // 用户信息表单提交事件
        const userProfileForm = document.getElementById('user-profile-form');
        if (userProfileForm) {
            userProfileForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = document.getElementById('profile-email').value;
                const phone = document.getElementById('profile-phone').value;
                const role = document.getElementById('profile-role').value;
                const password = document.getElementById('profile-password').value;
                
                const result = await this.saveUserProfile(email, phone, role, password);
                if (result.success) {
                    alert(result.message);
                } else {
                    alert(result.message);
                }
            });
        }
        
        // 项目相关事件
        document.getElementById('create-project-btn').addEventListener('click', async () => {
            await this.createNewProject();
        });
        

        
        // 门店相关事件
        document.getElementById('create-store-btn').addEventListener('click', async () => {
            await this.createNewStore();
        });
        
        // 门店详情页面事件
        document.getElementById('back-to-stores-btn').addEventListener('click', async () => {
            await this.switchView('stores');
        });
        
        document.getElementById('edit-store-detail-btn').addEventListener('click', async () => {
            if (this.currentStoreId) {
                await this.enterStoreEditMode();
            }
        });
        
        document.getElementById('create-store-from-detail-btn').addEventListener('click', async () => {
            // 获取当前门店的项目ID，用于新门店
            if (this.currentStoreId) {
                const store = await DataManager.stores.getById(this.currentStoreId);
                if (store && store.projectId) {
                    await this.createNewStoreForProject(store.projectId);
                } else {
                    await this.createNewStore();
                }
            } else {
                await this.createNewStore();
            }
        });
        
        document.getElementById('save-store-detail-btn').addEventListener('click', async () => {
            await this.saveStoreDetail();
        });
        
        // 项目筛选
        document.addEventListener('projectFilterChange', async () => {
            this.currentPage = 1; // 重置到第一页
            await this.renderStores();
        });
        
        // 完成状态筛选
        document.getElementById('completed-filter').addEventListener('change', async () => {
            this.currentPage = 1; // 重置到第一页
            await this.renderStores();
        });
        
        // 排序方式筛选
        document.getElementById('sort-filter').addEventListener('change', async () => {
            this.currentPage = 1; // 重置到第一页
            await this.renderStores();
        });
        
        // 项目负责人筛选
        const storeProjectResponsibleFilter = document.getElementById('store-project-responsible-filter');
        if (storeProjectResponsibleFilter) {
            storeProjectResponsibleFilter.addEventListener('change', async () => {
                this.currentPage = 1; // 重置到第一页
                await this.renderStores();
            });
        }
        
        // 项目门店过滤条件
        const projectStoreCompletedFilter = document.getElementById('project-store-completed-filter');
        const projectStoreNotExecutedFilter = document.getElementById('project-store-not-executed-filter');
        
        if (projectStoreCompletedFilter) {
            projectStoreCompletedFilter.addEventListener('change', async () => {
                if (this.currentProjectId) {
                    await this.renderProjectStores(this.currentProjectId);
                }
            });
        }
        
        if (projectStoreNotExecutedFilter) {
            projectStoreNotExecutedFilter.addEventListener('change', async () => {
                if (this.currentProjectId) {
                    await this.renderProjectStores(this.currentProjectId);
                }
            });
        }
        
        // 导出门店数据
        document.getElementById('export-stores-btn').addEventListener('click', async () => {
            await this.exportStores();
        });
        
        // 项目过滤条件
        const projectCompletedFilter = document.getElementById('project-completed-filter');
        const projectSettledFilter = document.getElementById('project-settled-filter');
        const projectResponsibleFilter = document.getElementById('project-responsible-filter');
        const projectSortFilter = document.getElementById('project-sort-filter');
        
        if (projectCompletedFilter) {
            projectCompletedFilter.addEventListener('change', async () => {
                await this.renderProjects();
            });
        }
        
        if (projectSettledFilter) {
            projectSettledFilter.addEventListener('change', async () => {
                await this.renderProjects();
            });
        }
        
        if (projectResponsibleFilter) {
            projectResponsibleFilter.addEventListener('change', async () => {
                await this.renderProjects();
            });
        }
        
        if (projectSortFilter) {
            projectSortFilter.addEventListener('change', async () => {
                await this.renderProjects();
            });
        }
        
        // 导出项目按钮
        const exportProjectsBtn = document.getElementById('export-projects-btn');
        if (exportProjectsBtn) {
            exportProjectsBtn.addEventListener('click', async () => {
                await this.exportProjects();
            });
        }
        
        // 分页控制
        document.getElementById('prev-page').addEventListener('click', async () => {
            if (this.currentPage > 1) {
                this.currentPage--;
                await this.renderStores();
            }
        });
        
        document.getElementById('next-page').addEventListener('click', async () => {
            const totalPages = Math.ceil(this.totalStores / this.pageSize);
            if (this.currentPage < totalPages) {
                this.currentPage++;
                await this.renderStores();
            }
        });
        
        // 项目详情页面事件
        document.getElementById('back-to-projects-btn').addEventListener('click', async () => {
            await this.switchView('projects');
        });
        
        document.getElementById('edit-project-detail-btn').addEventListener('click', async () => {
            if (this.currentProjectId) {
                this.enterEditMode();
            }
        });
        
        document.getElementById('save-project-detail-btn').addEventListener('click', async () => {
            await app.saveProjectDetail();
        });
        
        // 删除项目按钮事件
        document.getElementById('delete-project-btn').addEventListener('click', async (e) => {
            e.stopPropagation();
            console.log('删除按钮被点击');
            console.log('当前项目ID:', this.currentProjectId);
            if (this.currentProjectId) {
                await this.deleteProject();
            } else {
                console.error('没有有效的项目ID');
                alert('没有有效的项目ID，无法删除');
            }
        });
        
        // 添加门店到项目按钮事件
        document.getElementById('add-store-to-project-btn').addEventListener('click', async () => {
            if (this.currentProjectId) {
                await this.createNewStoreForProject(this.currentProjectId);
            }
        });
        
        // 商圈相关事件
        document.getElementById('add-business-district-btn').addEventListener('click', async () => {
            await this.addBusinessDistrict();
        });
        
        // 群组相关事件
        const createGroupBtn = document.getElementById('create-group-btn');
        if (createGroupBtn) {
            createGroupBtn.addEventListener('click', () => {
                this.openGroupModal();
            });
        }
        
        const saveGroupBtn = document.getElementById('save-group-btn');
        if (saveGroupBtn) {
            saveGroupBtn.addEventListener('click', async () => {
                await this.createGroup();
            });
        }
        
        const cancelGroupBtn = document.getElementById('cancel-group-btn');
        if (cancelGroupBtn) {
            cancelGroupBtn.addEventListener('click', () => {
                this.closeGroupModal();
            });
        }
        
        const groupModalClose = document.querySelector('#group-modal .close');
        if (groupModalClose) {
            groupModalClose.addEventListener('click', () => {
                this.closeGroupModal();
            });
        }
        
        window.addEventListener('click', (e) => {
            const groupModal = document.getElementById('group-modal');
            if (e.target === groupModal) {
                this.closeGroupModal();
            }
        });
    }
    
    // 切换视图
    async switchView(view) {
        // 更新导航状态
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        
        // 切换内容视图
        document.querySelectorAll('.view').forEach(v => {
            v.style.display = 'none';
        });
        document.getElementById(`${view}-view`).style.display = 'block';
        
        // 更新当前视图
        this.currentView = view;
        
        // 渲染对应视图
        if (view === 'projects') {
            await this.renderProjects();
        } else if (view === 'stores') {
            await this.renderStores();
        } else if (view === 'business-districts') {
            await this.renderBusinessDistricts();
        } else if (view === 'groups') {
            await this.renderGroups();
        }
    }
    
    // 渲染项目列表
    async renderProjects() {
        const projectList = document.getElementById('project-list');
        let projects = await DataManager.projects.getAll();
        
        // 获取过滤条件
        const completedFilter = document.getElementById('project-completed-filter');
        const settledFilter = document.getElementById('project-settled-filter');
        const responsibleFilter = document.getElementById('project-responsible-filter');
        const sortFilter = document.getElementById('project-sort-filter');
        
        const completedValue = completedFilter ? completedFilter.value : '';
        const settledValue = settledFilter ? settledFilter.value : '';
        const responsibleValue = responsibleFilter ? responsibleFilter.value : '';
        const sortValue = sortFilter ? sortFilter.value : 'deadline-asc';
        
        // 应用过滤条件
        if (completedValue !== '') {
            const isCompleted = completedValue === 'true';
            projects = projects.filter(project => Boolean(project.completed) === isCompleted);
        }
        
        if (settledValue !== '') {
            const isSettled = settledValue === 'true';
            projects = projects.filter(project => Boolean(project.settled) === isSettled);
        }
        
        if (responsibleValue !== '') {
            projects = projects.filter(project => project.负责人 === responsibleValue);
        }
        
        // 按照选择的排序方式排序
        if (sortValue === 'deadline-asc') {
            // 截止日期升序，空截止日期放到最后
            projects.sort((a, b) => {
                if (!a.deadline && !b.deadline) return 0;
                if (!a.deadline) return 1;
                if (!b.deadline) return -1;
                const dateA = new Date(a.deadline);
                const dateB = new Date(b.deadline);
                return dateA - dateB;
            });
        } else if (sortValue === 'deadline-desc') {
            // 截止日期降序，空截止日期放到最后
            projects.sort((a, b) => {
                if (!a.deadline && !b.deadline) return 0;
                if (!a.deadline) return 1;
                if (!b.deadline) return -1;
                const dateA = new Date(a.deadline);
                const dateB = new Date(b.deadline);
                return dateB - dateA;
            });
        }
        
        // 清空项目列表容器
        projectList.innerHTML = '';
        
        // 更新负责人筛选下拉框
        const updateResponsibleFilter = () => {
            if (responsibleFilter) {
                // 保存当前选中的值
                const currentValue = responsibleFilter.value;
                
                // 提取所有唯一的负责人
                const responsibles = [...new Set(projects.map(project => project.负责人).filter(Boolean))];
                
                // 清空下拉框，保留"全部"选项
                responsibleFilter.innerHTML = '<option value="">全部</option>';
                
                // 添加负责人选项
                responsibles.forEach(responsible => {
                    const option = document.createElement('option');
                    option.value = responsible;
                    option.textContent = responsible;
                    // 恢复之前的选中值
                    if (option.value === currentValue) {
                        option.selected = true;
                    }
                    responsibleFilter.appendChild(option);
                });
            }
        };
        
        updateResponsibleFilter();
        
        if (projects.length === 0) {
            projectList.innerHTML = '<div class="empty-state">暂无项目，请添加新项目</div>';
            return;
        }
        
        const table = document.createElement('table');
        table.className = 'project-table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>名称</th>
                    <th>截止日期</th>
                    <th style="width: 120px; text-align: center;">预计执行</th>
                    <th style="width: 250px; text-align: center;">进店时间</th>
                    <th>未执行门店</th>
                    <th>总费用</th>
                    <th>已完成</th>
                    <th>已结算</th>
                    <th>账期</th>
                    <th style="width: 100px; text-align: center;">对账人</th>
                </tr>
            </thead>
            <tbody>
            </tbody>
        `;
        
        const tbody = table.querySelector('tbody');
        let totalCostSum = 0;
        
        for (const project of projects) {
            // 获取关联门店
            const stores = await DataManager.stores.getByProjectId(project.id);
            
            // 计算未执行门店数量（未完成且非不执行）
            const unexecutedStores = stores.filter(store => !store.completed && !store.notExecuted).length;
            
            // 计算总费用（只计算不执行为否的门店）
            const cost = project.cost || 0;
            const otherCost = project.otherCost || 0;
            const nonExecutedStores = stores.filter(store => !store.notExecuted).length;
            const totalCost = (cost * nonExecutedStores) + otherCost;
            totalCostSum += totalCost;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="cursor: pointer;">${project.name}</td>
                <td style="cursor: pointer;">${project.deadline || '无'}</td>
                <td style="width: 120px; text-align: center;">
                    <input type="date" class="project-estimated-execution-time-input" data-project-id="${project.id}" value="${project.estimatedExecutionTime || ''}" style="width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; font-size: 0.9rem; text-align: center;">
                </td>
                <td style="width: 250px; text-align: center; cursor: pointer;">${project.visitTime || '无'}</td>
                <td style="cursor: pointer;">${unexecutedStores}</td>
                <td style="cursor: pointer;">¥${totalCost.toFixed(2)}</td>
                <td>
                    <button class="btn-toggle ${project.completed ? 'btn-success' : 'btn-secondary'}" data-project-id="${project.id}" data-field="completed">
                        ${project.completed ? '是' : '否'}
                    </button>
                </td>
                <td>
                    <button class="btn-toggle ${project.settled ? 'btn-success' : 'btn-secondary'}" data-project-id="${project.id}" data-field="settled">
                        ${project.settled ? '是' : '否'}
                    </button>
                </td>
                <td style="cursor: pointer;">${project.accountPeriod || '无'}</td>
                <td style="width: 100px; text-align: center;">
                    <input type="text" class="project-responsible-input" data-project-id="${project.id}" value="${project.负责人 || ''}" style="width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; font-size: 0.9rem; text-align: center;">
                </td>
            `;
            tbody.appendChild(row);
            
            // 为行添加点击事件，排除按钮区域、负责人输入框和预计执行时间输入框
            const cells = row.querySelectorAll('td');
            cells.forEach(cell => {
                if (!cell.querySelector('.btn-toggle') && !cell.querySelector('.project-responsible-input') && !cell.querySelector('.project-estimated-execution-time-input')) {
                    cell.addEventListener('click', () => {
                        this.showProjectDetail(project.id);
                    });
                }
            });
        }
        
        // 添加合计行
        const totalRow = document.createElement('tr');
        totalRow.style.fontWeight = 'bold';
        totalRow.innerHTML = `
            <td colspan="2" style="text-align: right;">合计：</td>
            <td></td>
            <td></td>
            <td></td>
            <td>¥${totalCostSum.toFixed(2)}</td>
            <td colspan="4"></td>
        `;
        tbody.appendChild(totalRow);
        
        // 添加切换按钮事件监听器
        table.querySelectorAll('.btn-toggle').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const projectId = btn.dataset.projectId;
                const field = btn.dataset.field;
                const currentValue = btn.classList.contains('btn-success');
                
                // 切换状态
                const newValue = !currentValue;
                
                try {
                    // 获取项目详情
                    const project = await DataManager.projects.getById(projectId);
                    if (project) {
                        // 更新项目状态
                        project[field] = newValue;
                        await DataManager.projects.update(project);
                        
                        // 更新按钮样式和文本
                        if (newValue) {
                            btn.classList.remove('btn-secondary');
                            btn.classList.add('btn-success');
                            btn.textContent = '是';
                        } else {
                            btn.classList.remove('btn-success');
                            btn.classList.add('btn-secondary');
                            btn.textContent = '否';
                        }
                    }
                } catch (error) {
                    console.error('切换项目状态失败:', error);
                    alert('切换状态失败，请重试');
                }
            });
        });
        
        // 添加负责人输入框事件监听器
        table.querySelectorAll('.project-responsible-input').forEach(input => {
            input.addEventListener('blur', async (e) => {
                const projectId = input.dataset.projectId;
                const newResponsible = input.value.trim();
                
                try {
                    // 获取项目详情
                    const project = await DataManager.projects.getById(projectId);
                    if (project) {
                        // 更新项目负责人
                        project.负责人 = newResponsible || undefined;
                        await DataManager.projects.update(project);
                        // 重新渲染项目列表，更新负责人筛选选项
                        await this.renderProjects();
                    }
                } catch (error) {
                    console.error('更新项目负责人失败:', error);
                    alert('更新失败，请重试');
                }
            });
        });
        
        // 添加预计执行时间输入框事件监听器
        table.querySelectorAll('.project-estimated-execution-time-input').forEach(input => {
            input.addEventListener('change', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const projectId = input.dataset.projectId;
                const newEstimatedExecutionTime = input.value;
                
                try {
                    // 获取项目详情
                    const project = await DataManager.projects.getById(projectId);
                    if (project) {
                        // 更新项目预计执行时间
                        project.estimatedExecutionTime = newEstimatedExecutionTime;
                        await DataManager.projects.update(project);
                        
                        // 不需要重新渲染整个列表，因为输入框的值已经更新
                        console.log('预计执行时间更新成功:', newEstimatedExecutionTime);
                    }
                } catch (error) {
                    console.error('更新项目预计执行时间失败:', error);
                    alert('更新失败，请重试');
                }
            });
        });
        
        // 将表格添加到项目列表容器
        projectList.appendChild(table);
        
        // 根据用户角色控制创建项目按钮的显示
        const createProjectBtn = document.getElementById('create-project-btn');
        if (createProjectBtn) {
            const user = JSON.parse(localStorage.getItem('user'));
            console.log('用户信息:', user);
            console.log('用户角色:', user ? user.role : '未登录');
            if (user && user.role === '督导') {
                console.log('显示创建项目按钮');
                createProjectBtn.style.display = 'block';
            } else {
                console.log('隐藏创建项目按钮');
                createProjectBtn.style.display = 'none';
            }
        } else {
            console.log('创建项目按钮元素不存在');
        }
    }
    
    // 导出项目为CSV
    async exportProjects() {
        try {
            let projects = await DataManager.projects.getAll();
            
            // 获取过滤条件
            const completedFilter = document.getElementById('project-completed-filter');
            const settledFilter = document.getElementById('project-settled-filter');
            const responsibleFilter = document.getElementById('project-responsible-filter');
            const sortFilter = document.getElementById('project-sort-filter');
            
            const completedValue = completedFilter ? completedFilter.value : '';
            const settledValue = settledFilter ? settledFilter.value : '';
            const responsibleValue = responsibleFilter ? responsibleFilter.value : '';
            const sortValue = sortFilter ? sortFilter.value : 'deadline-asc';
            
            // 应用过滤条件
            if (completedValue !== '') {
                const isCompleted = completedValue === 'true';
                projects = projects.filter(project => Boolean(project.completed) === isCompleted);
            }
            
            if (settledValue !== '') {
                const isSettled = settledValue === 'true';
                projects = projects.filter(project => Boolean(project.settled) === isSettled);
            }
            
            if (responsibleValue !== '') {
                projects = projects.filter(project => project.负责人 === responsibleValue);
            }
            
            // 按照选择的排序方式排序
            if (sortValue === 'deadline-asc') {
                // 截止日期升序，空截止日期放到最后
                projects.sort((a, b) => {
                    if (!a.deadline && !b.deadline) return 0;
                    if (!a.deadline) return 1;
                    if (!b.deadline) return -1;
                    const dateA = new Date(a.deadline);
                    const dateB = new Date(b.deadline);
                    return dateA - dateB;
                });
            } else if (sortValue === 'deadline-desc') {
                // 截止日期降序，空截止日期放到最后
                projects.sort((a, b) => {
                    if (!a.deadline && !b.deadline) return 0;
                    if (!a.deadline) return 1;
                    if (!b.deadline) return -1;
                    const dateA = new Date(a.deadline);
                    const dateB = new Date(b.deadline);
                    return dateB - dateA;
                });
            }
            
            // 生成CSV内容
            let csvContent = "名称,截止日期,预计执行,进店时间,未执行门店,总费用,已完成,已结算,账期,对账人\n";
            
            for (const project of projects) {
                // 获取关联门店
                const stores = await DataManager.stores.getByProjectId(project.id);
                
                // 计算未执行门店数量（未完成且非不执行）
                const unexecutedStores = stores.filter(store => !store.completed && !store.notExecuted).length;
                
                // 计算总费用（只计算不执行为否的门店）
                const cost = project.cost || 0;
                const otherCost = project.otherCost || 0;
                const nonExecutedStores = stores.filter(store => !store.notExecuted).length;
                const totalCost = (cost * nonExecutedStores) + otherCost;
                
                // 准备CSV行数据
                const row = [
                    `"${project.name || ''}"`,
                    project.deadline || '',
                    project.estimatedExecutionTime || '',
                    project.visitTime || '',
                    unexecutedStores,
                    totalCost.toFixed(2),
                    project.completed ? '是' : '否',
                    project.settled ? '是' : '否',
                    project.accountPeriod || '',
                    `"${project.负责人 || ''}"`
                ];
                
                csvContent += row.join(',') + '\n';
            }
            
            // 创建Blob对象
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            
            // 创建下载链接
            const link = document.createElement('a');
            link.setAttribute('href', url);
            link.setAttribute('download', `项目列表_${new Date().toISOString().slice(0, 10)}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('导出项目失败:', error);
            alert('导出失败，请重试');
        }
    }
    
    // 显示项目详情
    async showProjectDetail(projectId) {
        console.log('=== 显示项目详情方法被调用 ===');
        console.log('项目ID:', projectId);
        console.log('当前实例:', this);
        
        // 切换到项目详情视图
        document.querySelectorAll('.view').forEach(v => {
            v.style.display = 'none';
        });
        document.getElementById('project-detail-view').style.display = 'block';
        
        // 获取项目详情
        const project = await DataManager.projects.getById(projectId);
        if (!project) {
            console.error('项目不存在:', projectId);
            return;
        }
        
        // 获取项目的所有门店
        let stores = await DataManager.stores.getByProjectId(projectId);
        
        // 获取所有商圈信息
        const businessDistricts = await DataManager.businessDistricts.getAll();
        const businessDistrictMap = new Map();
        businessDistricts.forEach(bd => {
            businessDistrictMap.set(bd.id, bd.name);
        });
        
        // 按商圈名称排序
        stores.sort((a, b) => {
            const nameA = businessDistrictMap.get(a.businessDistrictId) || '';
            const nameB = businessDistrictMap.get(b.businessDistrictId) || '';
            return nameA.localeCompare(nameB, 'zh-CN');
        });
        
        // 应用过滤条件
        const completedFilter = document.getElementById('project-store-completed-filter');
        const notExecutedFilter = document.getElementById('project-store-not-executed-filter');
        
        const completedValue = completedFilter ? completedFilter.value : '';
        const notExecutedValue = notExecutedFilter ? notExecutedFilter.value : '';
        
        if (completedValue !== '') {
            const isCompleted = completedValue === 'true';
            stores = stores.filter(store => Boolean(store.completed) === isCompleted);
        }
        
        if (notExecutedValue !== '') {
            const isNotExecuted = notExecutedValue === 'true';
            stores = stores.filter(store => Boolean(store.notExecuted) === isNotExecuted);
        }
        
        const storeCount = stores.length;
        
        // 计算总费用（只计算不执行为否的门店）
        const cost = project.cost || 0;
        const otherCost = project.otherCost || 0;
        const nonExecutedStores = stores.filter(store => !store.notExecuted).length;
        const totalCost = (cost * nonExecutedStores) + otherCost;
        
        // 渲染项目详情
        const projectDetail = document.getElementById('project-detail');
        projectDetail.innerHTML = `
            <div class="detail-item">
                <label>名称：</label>
                <span>${project.name}</span>
            </div>
            <div class="detail-item">
                <label>描述：</label>
                <span>${project.description || '无'}</span>
            </div>
            <div class="detail-item">
                <label>截止日期：</label>
                <span>${project.deadline || '无'}</span>
            </div>
            <div class="detail-item">
                <label>预计执行时间：</label>
                <span>${project.estimatedExecutionTime || '无'}</span>
            </div>
            <div class="detail-item">
                <label>进店时间：</label>
                <span>${project.visitTime || '无'}</span>
            </div>
            <div class="detail-item">
                <label>周末执行：</label>
                <span>${project.weekend ? '是' : '否'}</span>
            </div>
            <div class="detail-item">
                <label>单价：</label>
                <span>¥${cost}</span>
            </div>
            <div class="detail-item">
                <label>其他费用：</label>
                <span>¥${otherCost}</span>
            </div>
            <div class="detail-item">
                <label>总费用：</label>
                <span>¥${totalCost.toFixed(2)}</span>
            </div>
            <div class="detail-item">
                <label>账期：</label>
                <span>${project.accountPeriod || '无'}</span>
            </div>
            <div class="detail-item">
                <label>对账人：</label>
                <span>${project.负责人 || '无'}</span>
            </div>
            <div class="detail-item">
                <label>已完成：</label>
                <span>${project.completed ? '是' : '否'}</span>
            </div>
            <div class="detail-item">
                <label>已结算：</label>
                <span>${project.settled ? '是' : '否'}</span>
            </div>
            <div class="detail-item">
                <label>备注：</label>
                <span>${project.remark || '无'}</span>
            </div>
        `;
        
        // 保存当前项目ID
        this.currentProjectId = projectId;
        console.log('设置当前项目ID:', this.currentProjectId);
        
        // 渲染关联门店
        await this.renderProjectStores(projectId);
        console.log('=== 显示项目详情方法执行完毕 ===');
    }
    
    // 渲染项目关联的门店
    async renderProjectStores(projectId) {
        const storesList = document.getElementById('project-stores-list');
        let stores = await DataManager.stores.getByProjectId(projectId);
        
        // 获取所有商圈信息
        const businessDistricts = await DataManager.businessDistricts.getAll();
        const businessDistrictMap = new Map();
        businessDistricts.forEach(bd => {
            businessDistrictMap.set(bd.id, bd.name);
        });
        
        // 按商圈名称排序
        stores.sort((a, b) => {
            const nameA = businessDistrictMap.get(a.businessDistrictId) || '';
            const nameB = businessDistrictMap.get(b.businessDistrictId) || '';
            return nameA.localeCompare(nameB, 'zh-CN');
        });
        
        // 应用过滤条件
        const completedFilter = document.getElementById('project-store-completed-filter');
        const notExecutedFilter = document.getElementById('project-store-not-executed-filter');
        
        const completedValue = completedFilter ? completedFilter.value : '';
        const notExecutedValue = notExecutedFilter ? notExecutedFilter.value : '';
        
        if (completedValue !== '') {
            const isCompleted = completedValue === 'true';
            stores = stores.filter(store => Boolean(store.completed) === isCompleted);
        }
        
        if (notExecutedValue !== '') {
            const isNotExecuted = notExecutedValue === 'true';
            stores = stores.filter(store => Boolean(store.notExecuted) === isNotExecuted);
        }
        
        storesList.innerHTML = '';
        
        if (stores.length === 0) {
            storesList.innerHTML = '<div class="empty-state">暂无关联门店</div>';
            return;
        }
        
        const table = document.createElement('table');
        table.className = 'store-table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>所属项目</th>
                    <th>门店名称</th>
                    <th>商圈</th>
                    <th>地址</th>
                    <th>访问员</th>
                    <th>完成</th>
                    <th>不执行</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
            </tbody>
        `;
        
        const tbody = table.querySelector('tbody');
        for (const store of stores) {
            const project = await DataManager.projects.getById(store.projectId);
            const projectName = project ? project.name : '未知项目';
            
            // 获取所有商圈并按名称排序
            let businessDistricts = await DataManager.businessDistricts.getAll();
            businessDistricts.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
            
            // 获取当前门店的商圈信息
            let businessDistrictName = '无';
            if (store.businessDistrictId) {
                const businessDistrict = await DataManager.businessDistricts.getById(store.businessDistrictId);
                if (businessDistrict) {
                    businessDistrictName = businessDistrict.name;
                }
            }
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${projectName}</td>
                <td>${store.name}</td>
                <td>
                    <select class="business-district-select" data-store-id="${store.id}">
                        <option value="">请选择商圈</option>
                        ${businessDistricts.map(bd => `
                            <option value="${bd.id}" ${store.businessDistrictId === bd.id ? 'selected' : ''}>${bd.name}</option>
                        `).join('')}
                    </select>
                </td>
                <td>${store.province || ''}${store.city || ''}${store.district || ''}${store.address || ''}</td>
                <td>${store.visitor || '无'}</td>
                <td>
                    <button class="btn-toggle ${store.completed ? 'btn-success' : 'btn-secondary'}" data-store-id="${store.id}" data-field="completed">
                        ${store.completed ? '是' : '否'}
                    </button>
                </td>
                <td>
                    <button class="btn-toggle ${store.notExecuted ? 'btn-success' : 'btn-secondary'}" data-store-id="${store.id}" data-field="notExecuted">
                        ${store.notExecuted ? '是' : '否'}
                    </button>
                </td>
                <td>
                    <div class="store-actions">
                        <button class="btn-primary edit-store-btn" data-store-id="${store.id}">编辑</button>
                        <button class="btn-secondary delete-store-btn" data-store-id="${store.id}">删除</button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        }
        
        // 添加按钮事件监听器
        table.querySelectorAll('.edit-store-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const storeId = btn.dataset.storeId;
                await this.showStoreDetail(storeId);
                await this.enterStoreEditMode();
            });
        });
        
        table.querySelectorAll('.delete-store-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const storeId = btn.dataset.storeId;
                await this.deleteStore(storeId);
                // 重新渲染项目门店列表
                await this.renderProjectStores(projectId);
            });
        });
        
        // 添加切换按钮事件监听器
        table.querySelectorAll('.btn-toggle').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const storeId = btn.dataset.storeId;
                const field = btn.dataset.field;
                const currentValue = btn.classList.contains('btn-success');
                
                // 切换状态
                const newValue = !currentValue;
                
                try {
                    // 获取门店详情
                    const store = await DataManager.stores.getById(storeId);
                    if (store) {
                        // 更新门店状态
                        store[field] = newValue;
                        await DataManager.stores.update(store);
                        
                        // 更新按钮样式和文本
                        if (newValue) {
                            btn.classList.remove('btn-secondary');
                            btn.classList.add('btn-success');
                            btn.textContent = '是';
                        } else {
                            btn.classList.remove('btn-success');
                            btn.classList.add('btn-secondary');
                            btn.textContent = '否';
                        }
                    }
                } catch (error) {
                    console.error('切换门店状态失败:', error);
                    alert('切换状态失败，请重试');
                }
            });
        });
        
        // 添加商圈选择事件监听器
        table.querySelectorAll('.business-district-select').forEach(select => {
            select.addEventListener('change', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const storeId = select.dataset.storeId;
                const businessDistrictId = select.value;
                
                try {
                    // 获取门店详情
                    const store = await DataManager.stores.getById(storeId);
                    if (store) {
                        // 更新门店商圈
                        store.businessDistrictId = businessDistrictId || null;
                        await DataManager.stores.update(store);
                    }
                } catch (error) {
                    console.error('更新门店商圈失败:', error);
                    alert('更新商圈失败，请重试');
                }
            });
        });
        
        storesList.appendChild(table);
    }
    
    // 进入编辑模式
    async enterEditMode() {
        if (!this.currentProjectId) return;
        
        // 获取项目详情
        const project = await DataManager.projects.getById(this.currentProjectId);
        if (!project) return;
        
        // 填充编辑表单
        document.getElementById('project-detail-id').value = project.id;
        document.getElementById('project-detail-name').value = project.name;
        document.getElementById('project-detail-description').value = project.description || '';
        document.getElementById('project-detail-deadline').value = project.deadline || '';
        document.getElementById('project-detail-estimated-execution-time').value = project.estimatedExecutionTime || '';
        document.getElementById('project-detail-visit-time').value = project.visitTime || '';
        document.getElementById('project-detail-weekend').checked = project.weekend || false;
        document.getElementById('project-detail-cost').value = project.cost || '';
        document.getElementById('project-detail-other-cost').value = project.otherCost || '';
        document.getElementById('project-detail-account-period').value = project.accountPeriod || '';
        document.getElementById('project-detail-responsible').value = project.负责人 || '';
        document.getElementById('project-detail-completed').checked = project.completed || false;
        document.getElementById('project-detail-settled').checked = project.settled || false;
        document.getElementById('project-detail-remark').value = project.remark || '';
        
        // 切换显示模式
        document.getElementById('project-detail').style.display = 'none';
        document.getElementById('project-detail-edit').style.display = 'block';
        document.getElementById('edit-project-detail-btn').style.display = 'none';
        document.getElementById('save-project-detail-btn').style.display = 'inline-block';
    }
    
    // 保存项目详情修改
    async saveProjectDetail() {
        const projectId = document.getElementById('project-detail-id').value;
        
        // 获取当前登录用户信息
        const user = JSON.parse(localStorage.getItem('user'));
        const creatorId = user ? user.id : null;
        
        const projectData = {
            name: document.getElementById('project-detail-name').value,
            description: document.getElementById('project-detail-description').value,
            deadline: document.getElementById('project-detail-deadline').value,
            estimatedExecutionTime: document.getElementById('project-detail-estimated-execution-time').value,
            visitTime: document.getElementById('project-detail-visit-time').value,
            weekend: document.getElementById('project-detail-weekend').checked,
            cost: parseFloat(document.getElementById('project-detail-cost').value) || 0,
            otherCost: parseFloat(document.getElementById('project-detail-other-cost').value) || 0,
            accountPeriod: document.getElementById('project-detail-account-period').value,
            负责人: document.getElementById('project-detail-responsible').value,
            completed: document.getElementById('project-detail-completed').checked,
            settled: document.getElementById('project-detail-settled').checked,
            remark: document.getElementById('project-detail-remark').value,
            creatorId: creatorId
        };
        
        console.log('保存项目数据:', projectData);
        
        try {
            let savedProject;
            if (projectId.startsWith('temp_')) {
                // 创建新项目
                console.log('创建新项目');
                savedProject = await DataManager.projects.add(projectData);
            } else {
                // 更新项目
                console.log('更新项目，ID:', projectId);
                savedProject = await DataManager.projects.update({ id: projectId, ...projectData });
            }
            
            console.log('保存成功，返回数据:', savedProject);
            
            // 切换回查看模式
            document.getElementById('project-detail').style.display = 'block';
            document.getElementById('project-detail-edit').style.display = 'none';
            document.getElementById('edit-project-detail-btn').style.display = 'inline-block';
            document.getElementById('save-project-detail-btn').style.display = 'none';
            
            // 重新渲染项目详情
            await this.showProjectDetail(savedProject.id);
        } catch (error) {
            console.error('保存项目失败:', error);
            alert('保存失败，请重试');
        }
    }
    
    // 创建新项目
    async createNewProject() {
        // 检查用户角色
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || user.role !== '督导') {
            alert('只有督导可以创建项目');
            return;
        }
        
        // 生成临时ID
        const tempId = 'temp_' + Date.now().toString();
        
        // 切换到项目详情视图
        document.querySelectorAll('.view').forEach(v => {
            v.style.display = 'none';
        });
        document.getElementById('project-detail-view').style.display = 'block';
        
        // 填充临时数据
        document.getElementById('project-detail-id').value = tempId;
        document.getElementById('project-detail-name').value = '';
        document.getElementById('project-detail-description').value = '';
        document.getElementById('project-detail-deadline').value = '';
        document.getElementById('project-detail-estimated-execution-time').value = '';
        document.getElementById('project-detail-visit-time').value = '';
        document.getElementById('project-detail-weekend').checked = false;
        document.getElementById('project-detail-cost').value = '';
        document.getElementById('project-detail-other-cost').value = '';
        document.getElementById('project-detail-account-period').value = '';
        document.getElementById('project-detail-responsible').value = '';
        document.getElementById('project-detail-completed').checked = false;
        document.getElementById('project-detail-settled').checked = false;
        document.getElementById('project-detail-remark').value = '';
        
        // 切换到编辑模式
        document.getElementById('project-detail').style.display = 'none';
        document.getElementById('project-detail-edit').style.display = 'block';
        document.getElementById('edit-project-detail-btn').style.display = 'none';
        document.getElementById('save-project-detail-btn').style.display = 'inline-block';
        
        // 保存当前项目ID
        this.currentProjectId = tempId;
    }
    
    // 删除项目
    async deleteProject() {
        console.log('=== 删除项目方法被调用 ===');
        console.log('当前项目ID:', this.currentProjectId);
        console.log('项目ID类型:', typeof this.currentProjectId);
        console.log('项目ID是否为临时ID:', this.currentProjectId && this.currentProjectId.startsWith('temp_'));
        
        if (!this.currentProjectId || this.currentProjectId.startsWith('temp_')) {
            console.log('没有有效的项目ID，退出删除操作');
            alert('没有有效的项目ID，无法删除');
            return;
        }
        
        // 存储项目ID到局部变量
        const projectId = this.currentProjectId;
        console.log('存储项目ID到局部变量:', projectId);
        console.log('局部变量类型:', typeof projectId);
        
        console.log('显示确认对话框');
        if (confirm('确定要删除这个项目吗？删除后无法恢复。')) {
            console.log('用户确认删除');
            console.log('确认后项目ID:', projectId);
            try {
                console.log('开始删除项目，ID:', projectId);
                console.log('调用DataManager.projects.delete前的项目ID:', projectId);
                
                // 获取当前登录用户信息
                const user = JSON.parse(localStorage.getItem('user'));
                const creatorId = user ? user.id : null;
                
                // 直接调用fetch API删除项目
                const response = await fetch(`${DataManager.apiUrl}/projects/${projectId}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ creatorId: creatorId })
                });
                console.log('删除项目响应状态:', response.status);
                if (!response.ok) {
                    throw new Error('删除项目失败');
                }
                const result = await response.json();
                console.log('删除项目成功，结果:', result);
                console.log('切换回项目列表');
                await this.switchView('projects');
                console.log('切换视图成功');
            } catch (error) {
                console.error('删除项目失败:', error);
                console.error('错误详情:', error.message, error.stack);
                alert('删除项目失败，请重试');
            }
        } else {
            console.log('用户取消删除操作');
        }
        console.log('=== 删除项目方法执行完毕 ===');
    }
    
    // 显示门店详情
    async showStoreDetail(storeId) {
        // 切换到门店详情视图
        document.querySelectorAll('.view').forEach(v => {
            v.style.display = 'none';
        });
        document.getElementById('store-detail-view').style.display = 'block';
        
        // 获取门店详情
        const store = await DataManager.stores.getById(storeId);
        if (!store) {
            return;
        }
        
        // 获取所属项目名称
        const project = await DataManager.projects.getById(store.projectId);
        const projectName = project ? project.name : '未知项目';
        
        // 获取商圈信息
        let businessDistrictName = '无';
        if (store.businessDistrictId) {
            const businessDistrict = await DataManager.businessDistricts.getById(store.businessDistrictId);
            if (businessDistrict) {
                businessDistrictName = businessDistrict.name;
            }
        }
        
        // 渲染门店详情
        const storeDetail = document.getElementById('store-detail');
        storeDetail.innerHTML = `
            <div class="detail-item">
                <label>所属项目：</label>
                <span>${projectName}</span>
            </div>
            <div class="detail-item">
                <label>门店名称：</label>
                <span>${store.name}</span>
            </div>
            <div class="detail-item">
                <label>商圈：</label>
                <span>${businessDistrictName}</span>
            </div>
            <div class="detail-item">
                <label>省：</label>
                <span>${store.province || '无'}</span>
            </div>
            <div class="detail-item">
                <label>市：</label>
                <span>${store.city || '无'}</span>
            </div>
            <div class="detail-item">
                <label>区：</label>
                <span>${store.district || '无'}</span>
            </div>
            <div class="detail-item">
                <label>地址：</label>
                <span>${store.address || '无'}</span>
            </div>
            <div class="detail-item">
                <label>访问员：</label>
                <span>${store.visitor || '无'}</span>
            </div>
            <div class="detail-item">
                <label>完成：</label>
                <span>${store.completed ? '是' : '否'}</span>
            </div>
            <div class="detail-item">
                <label>不执行：</label>
                <span>${store.notExecuted ? '是' : '否'}</span>
            </div>
        `;
        
        // 保存当前门店ID
        this.currentStoreId = storeId;
    }
    
    // 进入门店编辑模式
    async enterStoreEditMode() {
        if (!this.currentStoreId) return;
        
        // 获取门店详情
        const store = await DataManager.stores.getById(this.currentStoreId);
        if (!store) return;
        
        // 加载项目列表到下拉框
        await this.renderStoreProjectSelect();
        
        // 加载商圈列表到下拉框
        await this.renderBusinessDistrictSelect();
        
        // 填充编辑表单
        document.getElementById('store-detail-id').value = store.id;
        document.getElementById('store-detail-project').value = store.projectId;
        document.getElementById('store-detail-name').value = store.name;
        document.getElementById('store-detail-business-district').value = store.businessDistrictId || '';
        document.getElementById('store-detail-province').value = store.province || '';
        document.getElementById('store-detail-city').value = store.city || '';
        document.getElementById('store-detail-district').value = store.district || '';
        document.getElementById('store-detail-address').value = store.address || '';
        document.getElementById('store-detail-visitor').value = store.visitor || '';
        document.getElementById('store-detail-completed').checked = store.completed || false;
        document.getElementById('store-detail-not-executed').checked = store.notExecuted || false;
        
        // 切换显示模式
        document.getElementById('store-detail').style.display = 'none';
        document.getElementById('store-detail-edit').style.display = 'block';
        document.getElementById('edit-store-detail-btn').style.display = 'none';
        document.getElementById('save-store-detail-btn').style.display = 'inline-block';
    }
    
    // 渲染商圈选择下拉框
    async renderBusinessDistrictSelect() {
        const businessDistrictSelect = document.getElementById('store-detail-business-district');
        if (!businessDistrictSelect) return;
        
        // 清空现有选项
        businessDistrictSelect.innerHTML = '<option value="">请选择商圈</option>';
        
        // 获取所有商圈
        const businessDistricts = await DataManager.businessDistricts.getAll();
        
        // 添加商圈选项
        for (const businessDistrict of businessDistricts) {
            const option = document.createElement('option');
            option.value = businessDistrict.id;
            option.textContent = businessDistrict.name;
            businessDistrictSelect.appendChild(option);
        }
    }
    
    // 保存门店详情修改
    async saveStoreDetail() {
        const storeId = document.getElementById('store-detail-id').value;
        
        // 获取当前登录用户信息
        const user = JSON.parse(localStorage.getItem('user'));
        const creatorId = user ? user.id : null;
        
        const storeData = {
            projectId: document.getElementById('store-detail-project').value,
            name: document.getElementById('store-detail-name').value,
            businessDistrictId: document.getElementById('store-detail-business-district').value || null,
            province: document.getElementById('store-detail-province').value,
            city: document.getElementById('store-detail-city').value,
            district: document.getElementById('store-detail-district').value,
            address: document.getElementById('store-detail-address').value,
            visitor: document.getElementById('store-detail-visitor').value,
            completed: document.getElementById('store-detail-completed').checked,
            notExecuted: document.getElementById('store-detail-not-executed').checked,
            creatorId: creatorId
        };
        
        try {
            let savedStore;
            if (storeId.startsWith('temp_')) {
                // 创建新门店
                savedStore = await DataManager.stores.add(storeData);
            } else {
                // 更新门店
                savedStore = await DataManager.stores.update({ id: storeId, ...storeData });
            }
            
            // 切换回查看模式
            document.getElementById('store-detail').style.display = 'block';
            document.getElementById('store-detail-edit').style.display = 'none';
            document.getElementById('edit-store-detail-btn').style.display = 'inline-block';
            document.getElementById('save-store-detail-btn').style.display = 'none';
            
            // 重新渲染门店详情
            await this.showStoreDetail(savedStore.id);
        } catch (error) {
            console.error('保存门店失败:', error);
            alert('保存失败，请重试');
        }
    }
    
    // 创建新门店
    async createNewStore() {
        // 检查用户角色
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || user.role !== '督导') {
            alert('只有督导可以创建门店');
            return;
        }
        
        // 生成临时ID
        const tempId = 'temp_' + Date.now().toString();
        
        // 切换到门店详情视图
        document.querySelectorAll('.view').forEach(v => {
            v.style.display = 'none';
        });
        document.getElementById('store-detail-view').style.display = 'block';
        
        // 加载项目列表到下拉框
        await this.renderStoreProjectSelect();
        
        // 加载商圈列表到下拉框
        await this.renderBusinessDistrictSelect();
        
        // 填充临时数据
        document.getElementById('store-detail-id').value = tempId;
        document.getElementById('store-detail-project').value = '';
        document.getElementById('store-detail-name').value = '';
        document.getElementById('store-detail-business-district').value = '';
        document.getElementById('store-detail-province').value = '';
        document.getElementById('store-detail-city').value = '';
        document.getElementById('store-detail-district').value = '';
        document.getElementById('store-detail-address').value = '';
        document.getElementById('store-detail-visitor').value = '';
        document.getElementById('store-detail-completed').checked = false;
        document.getElementById('store-detail-not-executed').checked = false;
        
        // 切换到编辑模式
        document.getElementById('store-detail').style.display = 'none';
        document.getElementById('store-detail-edit').style.display = 'block';
        document.getElementById('edit-store-detail-btn').style.display = 'none';
        document.getElementById('save-store-detail-btn').style.display = 'inline-block';
        
        // 保存当前门店ID
        this.currentStoreId = tempId;
    }
    
    // 为特定项目创建新门店
    async createNewStoreForProject(projectId) {
        // 检查用户角色
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || user.role !== '督导') {
            alert('只有督导可以创建门店');
            return;
        }
        
        // 生成临时ID
        const tempId = 'temp_' + Date.now().toString();
        
        // 切换到门店详情视图
        document.querySelectorAll('.view').forEach(v => {
            v.style.display = 'none';
        });
        document.getElementById('store-detail-view').style.display = 'block';
        
        // 加载项目列表到下拉框
        await this.renderStoreProjectSelect();
        
        // 加载商圈列表到下拉框
        await this.renderBusinessDistrictSelect();
        
        // 填充临时数据，自动设置项目ID
        document.getElementById('store-detail-id').value = tempId;
        document.getElementById('store-detail-project').value = projectId;
        document.getElementById('store-detail-name').value = '';
        document.getElementById('store-detail-business-district').value = '';
        document.getElementById('store-detail-province').value = '';
        document.getElementById('store-detail-city').value = '';
        document.getElementById('store-detail-district').value = '';
        document.getElementById('store-detail-address').value = '';
        document.getElementById('store-detail-visitor').value = '';
        document.getElementById('store-detail-completed').checked = false;
        document.getElementById('store-detail-not-executed').checked = false;
        
        // 切换到编辑模式
        document.getElementById('store-detail').style.display = 'none';
        document.getElementById('store-detail-edit').style.display = 'block';
        document.getElementById('edit-store-detail-btn').style.display = 'none';
        document.getElementById('save-store-detail-btn').style.display = 'inline-block';
        
        // 保存当前门店ID
        this.currentStoreId = tempId;
    }
    
    // 渲染商圈列表
    async renderBusinessDistricts() {
        const businessDistrictList = document.getElementById('business-district-list');
        let businessDistricts = await DataManager.businessDistricts.getAll();
        
        // 按照商圈名称排序
        businessDistricts.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
        
        businessDistrictList.innerHTML = '';
        
        if (businessDistricts.length === 0) {
            businessDistrictList.innerHTML = '<div class="empty-state">暂无商圈，请添加新商圈</div>';
            return;
        }
        
        const table = document.createElement('table');
        table.className = 'business-district-table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>商圈名称</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
            </tbody>
        `;
        
        const tbody = table.querySelector('tbody');
        for (const businessDistrict of businessDistricts) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <span class="business-district-name" data-business-district-id="${businessDistrict.id}">${businessDistrict.name}</span>
                    <input type="text" class="business-district-edit-input" data-business-district-id="${businessDistrict.id}" value="${businessDistrict.name}" style="display: none; width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px;">
                </td>
                <td>
                    <button class="btn-primary edit-business-district-btn" data-business-district-id="${businessDistrict.id}">编辑</button>
                    <button class="btn-primary save-business-district-btn" data-business-district-id="${businessDistrict.id}" style="display: none;">保存</button>
                    <button class="btn-secondary cancel-business-district-btn" data-business-district-id="${businessDistrict.id}" style="display: none;">取消</button>
                    <button class="btn-secondary delete-business-district-btn" data-business-district-id="${businessDistrict.id}">删除</button>
                </td>
            `;
            tbody.appendChild(row);
        }
        
        // 添加删除按钮事件监听器
        table.querySelectorAll('.delete-business-district-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const businessDistrictId = btn.dataset.businessDistrictId;
                await this.deleteBusinessDistrict(businessDistrictId);
                // 重新渲染商圈列表
                await this.renderBusinessDistricts();
            });
        });
        
        // 添加编辑按钮事件监听器
        table.querySelectorAll('.edit-business-district-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const businessDistrictId = btn.dataset.businessDistrictId;
                
                // 显示编辑输入框和保存/取消按钮，隐藏名称和编辑/删除按钮
                const nameElement = document.querySelector(`.business-district-name[data-business-district-id="${businessDistrictId}"]`);
                const editInput = document.querySelector(`.business-district-edit-input[data-business-district-id="${businessDistrictId}"]`);
                const editBtn = document.querySelector(`.edit-business-district-btn[data-business-district-id="${businessDistrictId}"]`);
                const saveBtn = document.querySelector(`.save-business-district-btn[data-business-district-id="${businessDistrictId}"]`);
                const cancelBtn = document.querySelector(`.cancel-business-district-btn[data-business-district-id="${businessDistrictId}"]`);
                const deleteBtn = document.querySelector(`.delete-business-district-btn[data-business-district-id="${businessDistrictId}"]`);
                
                nameElement.style.display = 'none';
                editInput.style.display = 'inline-block';
                editBtn.style.display = 'none';
                saveBtn.style.display = 'inline-block';
                cancelBtn.style.display = 'inline-block';
                deleteBtn.style.display = 'none';
                
                // 聚焦到输入框
                editInput.focus();
            });
        });
        
        // 添加保存按钮事件监听器
        table.querySelectorAll('.save-business-district-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const businessDistrictId = btn.dataset.businessDistrictId;
                const editInput = document.querySelector(`.business-district-edit-input[data-business-district-id="${businessDistrictId}"]`);
                const newName = editInput.value.trim();
                
                if (!newName) {
                    alert('请输入商圈名称');
                    return;
                }
                
                try {
                    // 获取当前登录用户信息
                    const user = JSON.parse(localStorage.getItem('user'));
                    const creatorId = user ? user.id : null;
                    
                    // 更新商圈名称
                    await DataManager.businessDistricts.update({ id: businessDistrictId, name: newName, description: '', creatorId: creatorId });
                    // 重新渲染商圈列表
                    await this.renderBusinessDistricts();
                } catch (error) {
                    console.error('更新商圈失败:', error);
                    alert('更新失败，请重试');
                }
            });
        });
        
        // 添加取消按钮事件监听器
        table.querySelectorAll('.cancel-business-district-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const businessDistrictId = btn.dataset.businessDistrictId;
                
                // 隐藏编辑输入框和保存/取消按钮，显示名称和编辑/删除按钮
                const nameElement = document.querySelector(`.business-district-name[data-business-district-id="${businessDistrictId}"]`);
                const editInput = document.querySelector(`.business-district-edit-input[data-business-district-id="${businessDistrictId}"]`);
                const editBtn = document.querySelector(`.edit-business-district-btn[data-business-district-id="${businessDistrictId}"]`);
                const saveBtn = document.querySelector(`.save-business-district-btn[data-business-district-id="${businessDistrictId}"]`);
                const cancelBtn = document.querySelector(`.cancel-business-district-btn[data-business-district-id="${businessDistrictId}"]`);
                const deleteBtn = document.querySelector(`.delete-business-district-btn[data-business-district-id="${businessDistrictId}"]`);
                
                nameElement.style.display = 'inline';
                editInput.style.display = 'none';
                editBtn.style.display = 'inline-block';
                saveBtn.style.display = 'none';
                cancelBtn.style.display = 'none';
                deleteBtn.style.display = 'inline-block';
            });
        });
        
        businessDistrictList.appendChild(table);
    }
    
    // 添加商圈
    async addBusinessDistrict() {
        const businessDistrictName = document.getElementById('business-district-name-input').value.trim();
        if (!businessDistrictName) {
            alert('请输入商圈名称');
            return;
        }
        
        try {
            // 获取当前登录用户信息
            const user = JSON.parse(localStorage.getItem('user'));
            const creatorId = user ? user.id : null;
            await DataManager.businessDistricts.add({ name: businessDistrictName, description: '', creatorId: creatorId });
            // 清空输入框
            document.getElementById('business-district-name-input').value = '';
            // 重新渲染商圈列表
            await this.renderBusinessDistricts();
        } catch (error) {
            console.error('添加商圈失败:', error);
            alert('添加失败，请重试');
        }
    }
    
    // 删除商圈
    async deleteBusinessDistrict(businessDistrictId) {
        if (confirm('确定要删除这个商圈吗？删除后无法恢复。')) {
            try {
                await DataManager.businessDistricts.delete(businessDistrictId);
                // 重新渲染商圈列表
                await this.renderBusinessDistricts();
            } catch (error) {
                console.error('删除商圈失败:', error);
                alert('删除失败，请重试');
            }
        }
    }
    
    // 导出门店数据
    async exportStores() {
        try {
            // 获取当前筛选条件
            const projectSelect = document.getElementById('project-select');
            const completedFilter = document.getElementById('completed-filter');
            const storeProjectResponsibleFilter = document.getElementById('store-project-responsible-filter');
            
            // 获取选中的项目ID（支持多选）
            const selectedCheckboxes = document.querySelectorAll('.project-checkbox:checked');
            const selectedProjectIds = Array.from(selectedCheckboxes).map(checkbox => checkbox.value);
            
            const completedValue = completedFilter.value;
            const projectResponsibleValue = storeProjectResponsibleFilter ? storeProjectResponsibleFilter.value : '';
            
            // 获取门店数据
            let stores = await DataManager.stores.getAll();
            
            // 获取所有项目，用于项目负责人过滤
            const projects = await DataManager.projects.getAll();
            
            // 应用项目过滤
            if (selectedProjectIds.length > 0) {
                stores = stores.filter(store => selectedProjectIds.includes(store.projectId));
            }
            
            // 应用完成状态过滤
            if (completedValue !== '') {
                const isCompleted = completedValue === 'true';
                // 服务器返回的是数字类型（0或1），需要转换为布尔类型进行比较
                stores = stores.filter(store => Boolean(store.completed) === isCompleted);
            }
            
            // 应用项目负责人过滤
            if (projectResponsibleValue !== '') {
                // 筛选出符合负责人条件的项目ID
                const filteredProjectIds = projects
                    .filter(project => project.负责人 === projectResponsibleValue)
                    .map(project => project.id);
                // 过滤门店
                stores = stores.filter(store => filteredProjectIds.includes(store.projectId));
            }
            
            // 获取商圈信息
            const businessDistricts = await DataManager.businessDistricts.getAll();
            
            // 创建映射表，方便查找
            const projectMap = new Map();
            projects.forEach(project => {
                projectMap.set(project.id, project.name);
            });
            
            const businessDistrictMap = new Map();
            businessDistricts.forEach(bd => {
                businessDistrictMap.set(bd.id, bd.name);
            });
            
            // 获取排序方式并应用排序
            const sortFilter = document.getElementById('sort-filter');
            const sortBy = sortFilter.value;
            
            if (sortBy === 'businessDistrict') {
                // 按商圈名称排序
                stores.sort((a, b) => {
                    const nameA = businessDistrictMap.get(a.businessDistrictId) || '';
                    const nameB = businessDistrictMap.get(b.businessDistrictId) || '';
                    return nameA.localeCompare(nameB, 'zh-CN');
                });
            }
            
            // 准备CSV数据
            let csvContent = "所属项目,门店名称,商圈,地址,访问员,完成,不执行\n";
            
            stores.forEach(store => {
                const projectName = projectMap.get(store.projectId) || '未知项目';
                const businessDistrictName = businessDistrictMap.get(store.businessDistrictId) || '无';
                const address = `${store.province || ''}${store.city || ''}${store.district || ''}${store.address || ''}`;
                const visitor = store.visitor || '无';
                const completed = store.completed ? '是' : '否';
                const notExecuted = store.notExecuted ? '是' : '否';
                
                // 处理CSV中的特殊字符
                const row = [
                    projectName,
                    store.name,
                    businessDistrictName,
                    address,
                    visitor,
                    completed,
                    notExecuted
                ].map(field => {
                    // 如果字段包含逗号、引号或换行符，需要用引号包围
                    if (field.includes(',') || field.includes('"') || field.includes('\n')) {
                        field = field.replace(/"/g, '""'); // 转义引号
                        return `"${field}"`;
                    }
                    return field;
                }).join(',');
                
                csvContent += row + '\n';
            });
            
            // 创建Blob对象
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            
            // 创建下载链接
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `门店列表_${new Date().toISOString().slice(0, 10)}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('导出门店失败:', error);
            alert('导出失败，请重试');
        }
    }
    
    // 渲染门店详情页面的项目选择下拉框
    async renderStoreProjectSelect() {
        const storeProjectSelect = document.getElementById('store-detail-project');
        const projects = await DataManager.projects.getAll();
        
        // 清空现有选项
        storeProjectSelect.innerHTML = '';
        
        projects.forEach(project => {
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.name;
            storeProjectSelect.appendChild(option);
        });
    }
    
    // 渲染门店列表
    async renderStores() {
        const storeList = document.getElementById('store-list');
        const projectSelect = document.getElementById('project-select');
        const completedFilter = document.getElementById('completed-filter');
        const sortFilter = document.getElementById('sort-filter');
        const storeProjectResponsibleFilter = document.getElementById('store-project-responsible-filter');
        
        // 获取选中的项目ID（支持多选）
        const selectedCheckboxes = document.querySelectorAll('.project-checkbox:checked');
        const selectedProjectIds = Array.from(selectedCheckboxes).map(checkbox => checkbox.value);
        
        const completedValue = completedFilter.value;
        const sortBy = sortFilter.value;
        const projectResponsibleValue = storeProjectResponsibleFilter ? storeProjectResponsibleFilter.value : '';
        
        // 获取所有项目，用于提取负责人信息
        const projects = await DataManager.projects.getAll();
        
        // 更新项目负责人筛选下拉框
        if (storeProjectResponsibleFilter) {
            // 保存当前选中的值
            const currentValue = storeProjectResponsibleFilter.value;
            
            // 提取所有唯一的负责人
            const responsibles = [...new Set(projects.map(project => project.负责人).filter(Boolean))];
            
            // 清空下拉框，保留"全部"选项
            storeProjectResponsibleFilter.innerHTML = '<option value="">全部</option>';
            
            // 添加负责人选项
            responsibles.forEach(responsible => {
                const option = document.createElement('option');
                option.value = responsible;
                option.textContent = responsible;
                // 恢复之前的选中值
                if (option.value === currentValue) {
                    option.selected = true;
                }
                storeProjectResponsibleFilter.appendChild(option);
            });
        }
        
        // 获取所有门店
        let stores = await DataManager.stores.getAll();
        
        // 应用项目过滤
        if (selectedProjectIds.length > 0) {
            stores = stores.filter(store => selectedProjectIds.includes(store.projectId));
        }
        
        // 应用完成状态过滤
        if (completedValue !== '') {
            const isCompleted = completedValue === 'true';
            // 服务器返回的是数字类型（0或1），需要转换为布尔类型进行比较
            stores = stores.filter(store => Boolean(store.completed) === isCompleted);
        }
        
        // 应用项目负责人过滤
        if (projectResponsibleValue !== '') {
            // 筛选出符合负责人条件的项目ID
            const filteredProjectIds = projects
                .filter(project => project.负责人 === projectResponsibleValue)
                .map(project => project.id);
            // 过滤门店
            stores = stores.filter(store => filteredProjectIds.includes(store.projectId));
        }
        
        // 应用排序
        if (sortBy === 'businessDistrict') {
            // 首先获取所有商圈信息，用于排序
            const businessDistricts = await DataManager.businessDistricts.getAll();
            const businessDistrictMap = new Map();
            businessDistricts.forEach(bd => {
                businessDistrictMap.set(bd.id, bd.name);
            });
            
            // 按商圈名称排序
            stores.sort((a, b) => {
                const nameA = businessDistrictMap.get(a.businessDistrictId) || '';
                const nameB = businessDistrictMap.get(b.businessDistrictId) || '';
                return nameA.localeCompare(nameB, 'zh-CN');
            });
        }
        
        // 计算总页数
        this.totalStores = stores.length;
        const totalPages = Math.ceil(this.totalStores / this.pageSize);
        
        // 实现分页
        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        const paginatedStores = stores.slice(startIndex, endIndex);
        
        storeList.innerHTML = '';
        
        if (stores.length === 0) {
            storeList.innerHTML = '<div class="empty-state">暂无门店，请添加新门店</div>';
            return;
        }
        
        // 更新分页信息
        document.getElementById('page-info').textContent = `第 ${this.currentPage} 页，共 ${totalPages} 页`;
        
        // 禁用/启用分页按钮
        document.getElementById('prev-page').disabled = this.currentPage === 1;
        document.getElementById('next-page').disabled = this.currentPage === totalPages;


        
        const table = document.createElement('table');
        table.className = 'store-table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>所属项目</th>
                    <th>门店名称</th>
                    <th>商圈</th>
                    <th>地址</th>
                    <th>访问员</th>
                    <th>完成</th>
                    <th>不执行</th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
            </tbody>
        `;
        
        const tbody = table.querySelector('tbody');
        for (const store of paginatedStores) {
            const project = await DataManager.projects.getById(store.projectId);
            const projectName = project ? project.name : '未知项目';
            
            // 获取所有商圈并按名称排序
            let businessDistricts = await DataManager.businessDistricts.getAll();
            businessDistricts.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
            
            // 获取当前门店的商圈信息
            let businessDistrictName = '无';
            if (store.businessDistrictId) {
                const businessDistrict = await DataManager.businessDistricts.getById(store.businessDistrictId);
                if (businessDistrict) {
                    businessDistrictName = businessDistrict.name;
                }
            }
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="cursor: pointer;">${projectName}</td>
                <td style="cursor: pointer;">${store.name}</td>
                <td>
                    <select class="business-district-select" data-store-id="${store.id}">
                        <option value="">请选择商圈</option>
                        ${businessDistricts.map(bd => `
                            <option value="${bd.id}" ${store.businessDistrictId === bd.id ? 'selected' : ''}>${bd.name}</option>
                        `).join('')}
                    </select>
                </td>
                <td style="cursor: pointer;">${store.province || ''}${store.city || ''}${store.district || ''}${store.address || ''}</td>
                <td style="cursor: pointer;">${store.visitor || '无'}</td>
                <td>
                    <button class="btn-toggle ${store.completed ? 'btn-success' : 'btn-secondary'}" data-store-id="${store.id}" data-field="completed">
                        ${store.completed ? '是' : '否'}
                    </button>
                </td>
                <td>
                    <button class="btn-toggle ${store.notExecuted ? 'btn-success' : 'btn-secondary'}" data-store-id="${store.id}" data-field="notExecuted">
                        ${store.notExecuted ? '是' : '否'}
                    </button>
                </td>
                <td>
                    <div class="store-actions">
                        <button class="btn-primary edit-store-btn" data-store-id="${store.id}">编辑</button>
                        <button class="btn-secondary delete-store-btn" data-store-id="${store.id}">删除</button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
            
            // 为行添加点击事件，排除按钮区域
            const cells = row.querySelectorAll('td');
            cells.forEach(cell => {
                if (!cell.querySelector('.btn-toggle') && !cell.querySelector('.store-actions') && !cell.querySelector('.business-district-select')) {
                    cell.addEventListener('click', () => {
                        this.showStoreDetail(store.id);
                    });
                }
            });
        }
        
        // 添加按钮事件监听器
        table.querySelectorAll('.edit-store-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const storeId = btn.dataset.storeId;
                await this.showStoreDetail(storeId);
                await this.enterStoreEditMode();
            });
        });
        
        table.querySelectorAll('.delete-store-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const storeId = btn.dataset.storeId;
                await this.deleteStore(storeId);
                // 重新渲染门店列表
                await this.renderStores();
            });
        });
        
        // 添加切换按钮事件监听器
        table.querySelectorAll('.btn-toggle').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const storeId = btn.dataset.storeId;
                const field = btn.dataset.field;
                const currentValue = btn.classList.contains('btn-success');
                
                // 切换状态
                const newValue = !currentValue;
                
                try {
                    // 获取门店详情
                    const store = await DataManager.stores.getById(storeId);
                    if (store) {
                        // 更新门店状态
                        store[field] = newValue;
                        await DataManager.stores.update(store);
                        
                        // 更新按钮样式和文本
                        if (newValue) {
                            btn.classList.remove('btn-secondary');
                            btn.classList.add('btn-success');
                            btn.textContent = '是';
                        } else {
                            btn.classList.remove('btn-success');
                            btn.classList.add('btn-secondary');
                            btn.textContent = '否';
                        }
                    }
                } catch (error) {
                    console.error('切换门店状态失败:', error);
                    alert('切换状态失败，请重试');
                }
            });
        });
        
        // 添加商圈选择事件监听器
        table.querySelectorAll('.business-district-select').forEach(select => {
            select.addEventListener('change', async (e) => {
                e.stopPropagation(); // 阻止事件冒泡
                const storeId = select.dataset.storeId;
                const businessDistrictId = select.value;
                
                try {
                    // 获取门店详情
                    const store = await DataManager.stores.getById(storeId);
                    if (store) {
                        // 更新门店商圈
                        store.businessDistrictId = businessDistrictId || null;
                        await DataManager.stores.update(store);
                    }
                } catch (error) {
                    console.error('更新门店商圈失败:', error);
                    alert('更新商圈失败，请重试');
                }
            });
        });
        
        storeList.appendChild(table);
        
        // 根据用户角色控制门店操作按钮的显示
        const user = JSON.parse(localStorage.getItem('user'));
        if (user && user.role !== '督导') {
            // 隐藏所有编辑和删除按钮
            table.querySelectorAll('.edit-store-btn, .delete-store-btn').forEach(btn => {
                btn.style.display = 'none';
            });
        }
    }
    
    // 渲染门店详情页面的项目选择下拉框
    async renderProjectSelect() {
        const storeProjectSelect = document.getElementById('store-project');
        const projects = await DataManager.projects.getAll();
        
        // 清空现有选项
        storeProjectSelect.innerHTML = '';
        
        projects.forEach(project => {
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.name;
            storeProjectSelect.appendChild(option);
        });
    }
    
    // 渲染项目下拉多选框
    async renderProjectCheckboxes() {
        const projectOptionsContainer = document.getElementById('project-options');
        const projects = await DataManager.projects.getAll();
        
        // 清空现有内容
        projectOptionsContainer.innerHTML = '';
        
        // 添加每个项目的复选框
        projects.forEach(project => {
            const checkboxDiv = document.createElement('div');
            checkboxDiv.style.display = 'flex';
            checkboxDiv.style.alignItems = 'center';
            checkboxDiv.style.padding = '5px';
            checkboxDiv.style.borderRadius = '4px';
            checkboxDiv.style.cursor = 'pointer';
            checkboxDiv.innerHTML = `
                <input type="checkbox" class="project-checkbox" value="${project.id}" style="margin-right: 5px;">
                <label for="project-${project.id}" style="margin: 0; flex: 1;">${project.name}</label>
            `;
            
            // 添加点击事件，点击整个行都可以切换复选框状态
            checkboxDiv.addEventListener('click', function(e) {
                // 如果点击的不是复选框本身，才执行切换操作
                if (!e.target.classList.contains('project-checkbox')) {
                    const checkbox = this.querySelector('.project-checkbox');
                    checkbox.checked = !checkbox.checked;
                }
            });
            
            projectOptionsContainer.appendChild(checkboxDiv);
        });
        
        // 添加全选/取消全选事件监听器
        document.getElementById('select-all-projects').addEventListener('change', function() {
            const isChecked = this.checked;
            document.querySelectorAll('.project-checkbox').forEach(checkbox => {
                checkbox.checked = isChecked;
            });
        });
        
        // 添加下拉框显示/隐藏事件监听器
        const projectSelectBtn = document.getElementById('project-select-btn');
        const projectSelectDropdown = document.getElementById('project-select-dropdown');
        
        projectSelectBtn.addEventListener('click', function() {
            projectSelectDropdown.style.display = projectSelectDropdown.style.display === 'none' ? 'block' : 'none';
        });
        
        // 点击外部关闭下拉框
        document.addEventListener('click', function(event) {
            if (!event.target.closest('.multi-select-container')) {
                projectSelectDropdown.style.display = 'none';
            }
        });
        
        // 添加确定按钮事件监听器
        document.getElementById('project-select-confirm').addEventListener('click', function() {
            projectSelectDropdown.style.display = 'none';
            
            // 更新按钮文本
            const selectedCheckboxes = document.querySelectorAll('.project-checkbox:checked');
            const selectedCount = selectedCheckboxes.length;
            if (selectedCount === 0) {
                projectSelectBtn.textContent = '-- 选择项目 --';
            } else {
                projectSelectBtn.textContent = `已选择 ${selectedCount} 个项目`;
            }
            
            // 触发筛选
            document.dispatchEvent(new Event('projectFilterChange'));
        });
    }
    

    

    
    // 打开门店模态框
    async openStoreModal(storeId = null) {
        const modal = document.getElementById('store-modal');
        const modalTitle = document.getElementById('store-modal-title');
        const storeForm = document.getElementById('store-form');
        
        if (storeId) {
            modalTitle.textContent = '编辑门店';
            const stores = await DataManager.stores.getAll();
            const store = stores.find(s => s.id === storeId);
            if (store) {
                document.getElementById('store-id').value = store.id;
                document.getElementById('store-project').value = store.projectId;
                document.getElementById('store-name').value = store.name;
                document.getElementById('store-address').value = store.address;
                document.getElementById('store-contact').value = store.contact;
                document.getElementById('store-phone').value = store.phone;
            }
        } else {
            modalTitle.textContent = '添加门店';
            storeForm.reset();
            document.getElementById('store-id').value = '';
        }
        
        modal.style.display = 'block';
    }
    
    // 关闭门店模态框
    closeStoreModal() {
        document.getElementById('store-modal').style.display = 'none';
    }
    
    // 保存门店
    async saveStore() {
        const storeId = document.getElementById('store-id').value;
        const storeData = {
            projectId: document.getElementById('store-project').value,
            name: document.getElementById('store-name').value,
            address: document.getElementById('store-address').value,
            contact: document.getElementById('store-contact').value,
            phone: document.getElementById('store-phone').value
        };
        
        if (storeId) {
            // 更新门店
            await DataManager.stores.update({ id: storeId, ...storeData });
        } else {
            // 添加门店
            await DataManager.stores.add(storeData);
        }
        
        this.closeStoreModal();
        await this.renderStores();
    }
    
    // 编辑门店
    async editStore(storeId) {
        await this.openStoreModal(storeId);
    }
    
    // 删除门店
    async deleteStore(storeId) {
        if (confirm('确定要删除这个门店吗？')) {
            await DataManager.stores.delete(storeId);
            await this.renderStores();
        }
    }
    
    // 渲染群组列表
    async renderGroups() {
        const groupList = document.getElementById('group-list');
        const user = JSON.parse(localStorage.getItem('user'));
        const userId = user ? user.id : null;
        
        console.log('=== 开始渲染群组列表 ===');
        console.log('当前用户:', user);
        console.log('当前用户ID:', userId);
        
        if (!userId) {
            groupList.innerHTML = '<div class="empty-state">请先登录</div>';
            return;
        }
        
        try {
            const url = `${AppConfig.getApiUrl()}/groups?userId=${userId}`;
            console.log('请求URL:', url);
            const response = await fetch(url);
            console.log('响应状态:', response.status);
            if (!response.ok) {
                throw new Error('获取群组失败');
            }
            const groups = await response.json();
            console.log('获取到的群组数据:', groups);
            
            groupList.innerHTML = '';
            
            if (groups.length === 0) {
                groupList.innerHTML = '<div class="empty-state">暂无群组，请创建新群组</div>';
                return;
            }
            
            const table = document.createElement('table');
            table.className = 'project-table';
            table.innerHTML = `
                <thead>
                    <tr>
                        <th>群组名称</th>
                        <th>描述</th>
                        <th>管理员ID</th>
                        <th>创建时间</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
                </tbody>
            `;
            
            const tbody = table.querySelector('tbody');
            for (const group of groups) {
                const isMember = group.isMember === 1 || group.isMember === true;
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${group.name}</td>
                    <td>${group.description || '无'}</td>
                    <td>${group.adminId}</td>
                    <td>${group.createdAt || '未知'}</td>
                    <td>
                        <div class="project-actions">
                            ${!isMember ? `<button class="btn-primary join-group-btn" data-group-id="${group.id}">加入</button>` : '<span style="color: #27ae60; font-weight: 500;">已加入</span>'}
                            ${isMember && group.adminId !== userId ? `<button class="btn-secondary leave-group-btn" data-group-id="${group.id}">退出</button>` : ''}
                            ${group.adminId === userId ? `<button class="btn-danger delete-group-btn" data-group-id="${group.id}">删除</button>` : ''}
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            }
            
            // 添加按钮事件监听器
            table.querySelectorAll('.join-group-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const groupId = btn.dataset.groupId;
                    await this.joinGroup(groupId);
                });
            });
            
            table.querySelectorAll('.leave-group-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const groupId = btn.dataset.groupId;
                    await this.leaveGroup(groupId);
                });
            });
            
            table.querySelectorAll('.delete-group-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const groupId = btn.dataset.groupId;
                    await this.deleteGroup(groupId);
                });
            });
            
            groupList.appendChild(table);
        } catch (error) {
            console.error('渲染群组列表失败:', error);
            groupList.innerHTML = '<div class="empty-state">加载群组失败</div>';
        }
    }
    
    // 打开群组模态框
    openGroupModal() {
        document.getElementById('group-id').value = '';
        document.getElementById('group-name').value = '';
        document.getElementById('group-description').value = '';
        document.getElementById('group-modal-title').textContent = '创建群组';
        document.getElementById('group-modal').style.display = 'block';
    }
    
    // 关闭群组模态框
    closeGroupModal() {
        document.getElementById('group-modal').style.display = 'none';
    }
    
    // 创建群组
    async createGroup() {
        const groupName = document.getElementById('group-name').value;
        const groupDescription = document.getElementById('group-description').value;
        const user = JSON.parse(localStorage.getItem('user'));
        
        if (!groupName) {
            alert('请输入群组名称');
            return;
        }
        
        if (!user) {
            alert('请先登录');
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
                    adminId: user.id
                })
            });
            
            if (!response.ok) {
                throw new Error('创建群组失败');
            }
            
            alert('群组创建成功');
            this.closeGroupModal();
            await this.renderGroups();
        } catch (error) {
            console.error('创建群组失败:', error);
            alert('创建群组失败');
        }
    }
    
    // 加入群组
    async joinGroup(groupId) {
        const user = JSON.parse(localStorage.getItem('user'));
        
        if (!user) {
            alert('请先登录');
            return;
        }
        
        try {
            const response = await fetch(`${AppConfig.getApiUrl()}/groups/${groupId}/join`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: user.id
                })
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || '加入群组失败');
            }
            
            alert('加入群组成功');
            await this.renderGroups();
        } catch (error) {
            console.error('加入群组失败:', error);
            alert(error.message || '加入群组失败');
        }
    }
    
    // 退出群组
    async leaveGroup(groupId) {
        const user = JSON.parse(localStorage.getItem('user'));
        
        if (!user) {
            alert('请先登录');
            return;
        }
        
        try {
            const response = await fetch(`${AppConfig.getApiUrl()}/groups/${groupId}/leave`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: user.id
                })
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || '退出群组失败');
            }
            
            alert('退出群组成功');
            await this.renderGroups();
        } catch (error) {
            console.error('退出群组失败:', error);
            alert(error.message || '退出群组失败');
        }
    }
    
    // 删除群组
    async deleteGroup(groupId) {
        const user = JSON.parse(localStorage.getItem('user'));
        
        if (!user) {
            alert('请先登录');
            return;
        }
        
        if (!confirm('确定要删除这个群组吗？')) {
            return;
        }
        
        try {
            const response = await fetch(`${AppConfig.getApiUrl()}/groups/${groupId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    adminId: user.id
                })
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || '删除群组失败');
            }
            
            alert('群组删除成功');
            await this.renderGroups();
        } catch (error) {
            console.error('删除群组失败:', error);
            alert(error.message || '删除群组失败');
        }
    }
}

// 初始化应用
const app = new MarketResearchApp();