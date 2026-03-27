const AppConfig = {
    currentVersion: '1.0.65',
    
    environments: {
        local: {
            apiBaseUrl: 'http://localhost:8889/api',
            versionUrl: 'http://localhost:8889/version.json',
            updateBaseUrl: 'http://localhost:8889/releases'
        },
        external: {
            apiBaseUrl: 'https://1a156672.r40.cpolar.top/api',
            versionUrl: 'https://1a156672.r40.cpolar.top/version.json',
            updateBaseUrl: 'https://1a156672.r40.cpolar.top/releases'
        }
    },
    
    currentEnv: null,
    
    async detectEnvironment() {
        console.log('开始检测环境...');
        
        const testUrls = [
            { key: 'external', url: 'https://1a156672.r40.cpolar.top/api/test' },
            { key: 'local', url: 'http://localhost:8889/api/test' }
        ];
        
        for (const test of testUrls) {
            try {
                console.log(`尝试连接 ${test.key} 环境: ${test.url}`);
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 3000);
                
                const response = await fetch(test.url, {
                    method: 'GET',
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                
                if (response.ok) {
                    this.currentEnv = test.key;
                    console.log(`环境检测成功: ${test.key}`);
                    return test.key;
                }
            } catch (error) {
                console.log(`${test.key} 环境连接失败:`, error.message);
            }
        }
        
        this.currentEnv = 'external';
        console.warn('所有环境连接失败，默认使用 external 环境');
        return 'external';
    },
    
    getApiUrl() {
        if (!this.currentEnv) {
            console.warn('环境未初始化，使用默认 external 环境');
            return this.environments.external.apiBaseUrl;
        }
        return this.environments[this.currentEnv].apiBaseUrl;
    },
    
    getVersionUrl() {
        if (!this.currentEnv) {
            return this.environments.external.versionUrl;
        }
        return this.environments[this.currentEnv].versionUrl;
    },
    
    getUpdateUrl(version) {
        if (!this.currentEnv) {
            return `${this.environments.external.updateBaseUrl}/market-research-v${version}.apk`;
        }
        return `${this.environments[this.currentEnv].updateBaseUrl}/market-research-v${version}.apk`;
    },
    
    forceEnvironment(env) {
        if (this.environments[env]) {
            this.currentEnv = env;
            console.log(`强制切换到 ${env} 环境`);
            return true;
        }
        console.error(`环境 ${env} 不存在`);
        return false;
    }
};
