const http = require('http');

const options = {
    hostname: 'localhost',
    port: 8889,
    path: '/api/groups?userId=1774607816403',
    method: 'GET'
};

console.log('测试API: GET /api/groups?userId=1774607816403');
console.log('请求:', options);

const req = http.request(options, (res) => {
    console.log('响应状态码:', res.statusCode);
    console.log('响应头:', res.headers);
    
    let data = '';
    
    res.on('data', (chunk) => {
        data += chunk;
    });
    
    res.on('end', () => {
        console.log('响应数据:');
        console.log(data);
        try {
            const jsonData = JSON.parse(data);
            console.log('解析后的JSON:');
            console.log(JSON.stringify(jsonData, null, 2));
        } catch (e) {
            console.error('解析JSON失败:', e.message);
        }
    });
});

req.on('error', (error) => {
    console.error('请求失败:', error.message);
});

req.end();
