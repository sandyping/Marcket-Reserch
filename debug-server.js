const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const port = 8890;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('market_research.db', (err) => {
    if (err) {
        console.error('数据库连接失败:', err.message);
    } else {
        console.log('成功连接到SQLite数据库');
    }
});

app.get('/debug/groups', (req, res) => {
    const { userId } = req.query;
    console.log('调试 - 获取群组列表请求，用户ID:', userId);
    
    if (!userId) {
        res.status(400).json({ error: '用户ID不能为空' });
        return;
    }
    
    db.all('SELECT * FROM groups', [], (err, groups) => {
        if (err) {
            console.error('调试 - 获取群组失败:', err);
            res.status(500).json({ error: err.message });
            return;
        }
        
        console.log('调试 - 找到群组数量:', groups.length);
        console.log('调试 - 群组数据:', groups);
        
        db.all('SELECT groupId FROM group_members WHERE userId = ?', [userId], (err, members) => {
            if (err) {
                console.error('调试 - 获取群组成员失败:', err);
                const result = groups.map(g => ({ ...g, isMember: 0 }));
                console.log('调试 - 返回群组数据:', result);
                res.json(result);
                return;
            }
            
            const memberGroupIds = new Set(members.map(m => m.groupId));
            console.log('调试 - 用户已加入的群组ID:', memberGroupIds);
            
            const result = groups.map(group => ({
                ...group,
                isMember: memberGroupIds.has(group.id) ? 1 : 0
            }));
            
            console.log('调试 - 返回群组数据:', result);
            res.json(result);
        });
    });
});

app.listen(port, '0.0.0.0', () => {
    console.log(`调试服务器运行在 http://localhost:${port}`);
});
