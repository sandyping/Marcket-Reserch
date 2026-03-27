const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('market_research.db');

console.log('=== 检查数据库 ===');

// 检查群组表
db.all('SELECT * FROM groups', [], (err, groups) => {
    if (err) {
        console.error('查询群组失败:', err.message);
    } else {
        console.log('\n群组表数据:');
        console.log('群组数量:', groups.length);
        groups.forEach(group => {
            console.log('  - ID:', group.id);
            console.log('    名称:', group.name);
            console.log('    管理员ID:', group.adminId);
            console.log('    描述:', group.description);
            console.log('    创建时间:', group.createdAt);
        });
    }
});

// 检查群组成员表
db.all('SELECT * FROM group_members', [], (err, members) => {
    if (err) {
        console.error('查询群组成员失败:', err.message);
    } else {
        console.log('\n群组成员表数据:');
        console.log('成员数量:', members.length);
        members.forEach(member => {
            console.log('  - 群组ID:', member.groupId, '用户ID:', member.userId);
        });
    }
});

// 检查用户表
db.all('SELECT * FROM users', [], (err, users) => {
    if (err) {
        console.error('查询用户失败:', err.message);
    } else {
        console.log('\n用户表数据:');
        console.log('用户数量:', users.length);
        users.forEach(user => {
            console.log('  - ID:', user.id);
            console.log('    用户名:', user.username);
            console.log('    角色:', user.role);
        });
    }
    
    db.close();
});
