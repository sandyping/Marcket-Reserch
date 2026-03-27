const http = require('http');

console.log('=== 测试1: 测试 /api/groups 端点 ===');
const options1 = {
    hostname: 'localhost',
    port: 8889,
    path: '/api/groups?userId=1774607816403',
    method: 'GET'
};
console.log('请求1:', options1);

const req1 = http.request(options1, (res) => {
    console.log('响应状态码1:', res.statusCode);
    
    let data1 = '';
    res.on('data', (chunk) => {
        data1 += chunk;
    });
    
    res.on('end', () => {
        console.log('响应数据1:', data1);
        try {
            const jsonData1 = JSON.parse(data1);
            console.log('解析后的JSON1:');
            console.log(JSON.stringify(jsonData1, null, 2));
        } catch (e) {
            console.error('解析JSON1失败:', e.message);
        }
    });
});
req1.end();
