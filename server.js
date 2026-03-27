const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const port = 8889;

// 启用CORS
app.use(cors());
// 解析JSON请求体
app.use(express.json());

// 连接SQLite数据库
const db = new sqlite3.Database('market_research.db', (err) => {
    if (err) {
        console.error('数据库连接失败:', err.message);
    } else {
        console.log('成功连接到SQLite数据库');
        // 创建表
        createTables();
    }
});

// 创建表
function createTables() {
    // 创建项目表
    db.run(`
        CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            deadline TEXT,
            visitMorningStart TEXT,
            visitMorningEnd TEXT,
            visitAfternoonStart TEXT,
            visitAfternoonEnd TEXT,
            weekend INTEGER DEFAULT 0,
            cost REAL DEFAULT 0,
            otherCost REAL DEFAULT 0,
            accountPeriod TEXT,
            remark TEXT
        )
    `, (err) => {
        if (err) {
            console.error('创建项目表失败:', err.message);
        } else {
            console.log('项目表创建成功');
            // 尝试添加settled字段（如果不存在）
            db.run('ALTER TABLE projects ADD COLUMN settled INTEGER DEFAULT 0', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('settled字段已存在');
                    } else {
                        console.error('添加settled字段失败:', err.message);
                    }
                } else {
                    console.log('添加settled字段成功');
                }
            });
            // 尝试添加completed字段（如果不存在）
            db.run('ALTER TABLE projects ADD COLUMN completed INTEGER DEFAULT 0', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('completed字段已存在');
                    } else {
                        console.error('添加completed字段失败:', err.message);
                    }
                } else {
                    console.log('添加completed字段成功');
                }
            });
            // 尝试添加负责人字段（如果不存在）
            db.run('ALTER TABLE projects ADD COLUMN 负责人 TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('负责人字段已存在');
                    } else {
                        console.error('添加负责人字段失败:', err.message);
                    }
                } else {
                    console.log('添加负责人字段成功');
                }
            });
            // 尝试添加预计执行时间字段（如果不存在）
            db.run('ALTER TABLE projects ADD COLUMN estimatedExecutionTime TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('预计执行时间字段已存在');
                    } else {
                        console.error('添加预计执行时间字段失败:', err.message);
                    }
                } else {
                    console.log('添加预计执行时间字段成功');
                }
            });
            // 尝试添加单价字段（如果不存在）
            db.run('ALTER TABLE projects ADD COLUMN unitPrice REAL DEFAULT 0', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('unitPrice字段已存在');
                    } else {
                        console.error('添加unitPrice字段失败:', err.message);
                    }
                } else {
                    console.log('添加unitPrice字段成功');
                }
            });
            // 尝试添加creator字段（如果不存在）
            db.run('ALTER TABLE projects ADD COLUMN creator TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('creator字段已存在');
                    } else {
                        console.error('添加creator字段失败:', err.message);
                    }
                } else {
                    console.log('添加creator字段成功');
                }
            });
            // 尝试添加进店时间早上开始字段（如果不存在）
            db.run('ALTER TABLE projects ADD COLUMN visitMorningStart TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('visitMorningStart字段已存在');
                    } else {
                        console.error('添加visitMorningStart字段失败:', err.message);
                    }
                } else {
                    console.log('添加visitMorningStart字段成功');
                }
            });
            // 尝试添加进店时间早上结束字段（如果不存在）
            db.run('ALTER TABLE projects ADD COLUMN visitMorningEnd TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('visitMorningEnd字段已存在');
                    } else {
                        console.error('添加visitMorningEnd字段失败:', err.message);
                    }
                } else {
                    console.log('添加visitMorningEnd字段成功');
                }
            });
            // 尝试添加进店时间下午开始字段（如果不存在）
            db.run('ALTER TABLE projects ADD COLUMN visitAfternoonStart TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('visitAfternoonStart字段已存在');
                    } else {
                        console.error('添加visitAfternoonStart字段失败:', err.message);
                    }
                } else {
                    console.log('添加visitAfternoonStart字段成功');
                }
            });
            // 尝试添加进店时间下午结束字段（如果不存在）
            db.run('ALTER TABLE projects ADD COLUMN visitAfternoonEnd TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('visitAfternoonEnd字段已存在');
                    } else {
                        console.error('添加visitAfternoonEnd字段失败:', err.message);
                    }
                } else {
                    console.log('添加visitAfternoonEnd字段成功');
                }
            });
            // 尝试添加进店时间字段（如果不存在）
            db.run('ALTER TABLE projects ADD COLUMN visitTime TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('visitTime字段已存在');
                    } else {
                        console.error('添加visitTime字段失败:', err.message);
                    }
                } else {
                    console.log('添加visitTime字段成功');
                }
            });
        }
    });

    // 创建商圈表
    db.run(`
        CREATE TABLE IF NOT EXISTS businessDistricts (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT
        )
    `, (err) => {
        if (err) {
            console.error('创建商圈表失败:', err.message);
        } else {
            console.log('商圈表创建成功');
            // 尝试添加creator字段（如果不存在）
            db.run('ALTER TABLE businessDistricts ADD COLUMN creator TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('creator字段已存在');
                    } else {
                        console.error('添加creator字段失败:', err.message);
                    }
                } else {
                    console.log('添加creator字段成功');
                }
            });
        }
    });

    // 创建门店表
    db.run(`
        CREATE TABLE IF NOT EXISTS stores (
            id TEXT PRIMARY KEY,
            projectId TEXT NOT NULL,
            name TEXT NOT NULL,
            province TEXT,
            city TEXT,
            district TEXT,
            address TEXT,
            visitor TEXT,
            completed INTEGER DEFAULT 0,
            notExecuted INTEGER DEFAULT 0,
            businessDistrictId TEXT,
            FOREIGN KEY (projectId) REFERENCES projects(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) {
            console.error('创建门店表失败:', err.message);
        } else {
            console.log('门店表创建成功');
            // 尝试添加businessDistrictId字段（如果不存在）
            db.run('ALTER TABLE stores ADD COLUMN businessDistrictId TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('businessDistrictId字段已存在');
                    } else {
                        console.error('添加businessDistrictId字段失败:', err.message);
                    }
                } else {
                    console.log('添加businessDistrictId字段成功');
                }
            });
            // 尝试添加creator字段（如果不存在）
            db.run('ALTER TABLE stores ADD COLUMN creator TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('creator字段已存在');
                    } else {
                        console.error('添加creator字段失败:', err.message);
                    }
                } else {
                    console.log('添加creator字段成功');
                }
            });
        }
    });

    // 创建用户表
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            phone TEXT,
            role TEXT DEFAULT '访问员',
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('创建用户表失败:', err.message);
        } else {
            console.log('用户表创建成功');
            // 尝试添加phone字段（如果不存在）
            db.run('ALTER TABLE users ADD COLUMN phone TEXT', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('phone字段已存在');
                    } else {
                        console.error('添加phone字段失败:', err.message);
                    }
                } else {
                    console.log('添加phone字段成功');
                }
            });
            // 尝试添加role字段（如果不存在）
            db.run('ALTER TABLE users ADD COLUMN role TEXT DEFAULT \'访问员\'', (err) => {
                if (err) {
                    if (err.message.includes('duplicate column name')) {
                        console.log('role字段已存在');
                    } else {
                        console.error('添加role字段失败:', err.message);
                    }
                } else {
                    console.log('添加role字段成功');
                }
            });
            
            // 删除admin账户（如果存在）
            db.run('DELETE FROM users WHERE username = ?', ['admin'], (err) => {
                if (err) {
                    console.error('删除admin账户失败:', err.message);
                } else {
                    console.log('admin账户已删除（如果存在）');
                }
            });
        }
    });

    // 创建群组表
    db.run(`
        CREATE TABLE IF NOT EXISTS groups (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            adminId TEXT NOT NULL,
            description TEXT,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('创建群组表失败:', err.message);
        } else {
            console.log('群组表创建成功');
        }
    });

    // 创建群组成员表
    db.run(`
        CREATE TABLE IF NOT EXISTS group_members (
            id TEXT PRIMARY KEY,
            groupId TEXT NOT NULL,
            userId TEXT NOT NULL,
            joinedAt TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (groupId) REFERENCES groups(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) {
            console.error('创建群组成员表失败:', err.message);
        } else {
            console.log('群组成员表创建成功');
        }
    });
}

// 项目相关API

// 获取所有项目（包括自己创建的和群管理员创建的）
app.get('/api/projects', (req, res) => {
    const { userId } = req.query;
    console.log('获取所有项目请求，用户ID:', userId);
    
    if (!userId) {
        console.log('未提供用户ID，返回所有项目');
        db.all('SELECT * FROM projects', [], (err, rows) => {
            if (err) {
                console.error('获取项目失败:', err);
                res.status(500).json({ error: err.message });
                return;
            }
            console.log('获取项目成功，返回', rows.length, '个项目');
            res.json(rows);
        });
        return;
    }
    
    // 获取用户自己创建的项目和群管理员创建的项目
    const sql = `
        SELECT DISTINCT p.* FROM projects p
        LEFT JOIN group_members gm ON p.creator = (SELECT adminId FROM groups WHERE id = gm.groupId)
        WHERE p.creator = ? 
           OR (gm.userId = ? AND p.creator IN (
               SELECT g.adminId FROM groups g 
               INNER JOIN group_members gm2 ON g.id = gm2.groupId 
               WHERE gm2.userId = ?
           ))
    `;
    
    db.all(sql, [userId, userId, userId], (err, rows) => {
        if (err) {
            console.error('获取项目失败:', err);
            res.status(500).json({ error: err.message });
            return;
        }
        console.log('获取项目成功，返回', rows.length, '个项目');
        res.json(rows);
    });
});

// 获取单个项目
app.get('/api/projects/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM projects WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: '项目不存在' });
            return;
        }
        // 确保返回所有字段
        const projectData = {
            id: row.id,
            name: row.name,
            description: row.description,
            deadline: row.deadline,
            weekend: row.weekend,
            cost: row.cost,
            otherCost: row.otherCost,
            accountPeriod: row.accountPeriod,
            settled: row.settled,
            completed: row.completed,
            remark: row.remark,
            负责人: row.负责人,
            estimatedExecutionTime: row.estimatedExecutionTime,
            visitTime: row.visitTime,
            unitPrice: row.unitPrice
        };
        res.json(projectData);
    });
});

// 添加项目
app.post('/api/projects', (req, res) => {
    console.log('添加项目请求:', req.body);
    const { name, description, deadline, weekend, cost, otherCost, accountPeriod, settled, completed, remark, 负责人, estimatedExecutionTime, visitTime, unitPrice, creatorId } = req.body;
    const id = Date.now().toString();
    const sql = 'INSERT INTO projects (id, name, description, deadline, weekend, cost, otherCost, accountPeriod, settled, remark, completed, 负责人, estimatedExecutionTime, visitTime, unitPrice, creator) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    const params = [id, name, description, deadline, weekend ? 1 : 0, cost || 0, otherCost || 0, accountPeriod, settled ? 1 : 0, remark, completed ? 1 : 0, 负责人, estimatedExecutionTime, visitTime, unitPrice || 0, creatorId];
    console.log('执行SQL:', sql);
    console.log('参数:', params);
    db.run(sql, params, function(err) {
        if (err) {
            console.error('添加项目错误:', err);
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ id, name, description, deadline, weekend: weekend ? 1 : 0, cost: cost || 0, otherCost: otherCost || 0, accountPeriod, settled: settled ? 1 : 0, completed: completed ? 1 : 0, remark, 负责人, estimatedExecutionTime, visitTime, unitPrice: unitPrice || 0, creator: creatorId });
    });
});

// 更新项目
app.put('/api/projects/:id', (req, res) => {
    const { id } = req.params;
    const { name, description, deadline, weekend, cost, otherCost, accountPeriod, settled, completed, remark, 负责人, estimatedExecutionTime, visitTime, unitPrice, creatorId } = req.body;
    console.log('更新项目请求:', req.body);
    console.log('请求更新的用户ID:', creatorId);
    
    if (!creatorId) {
        console.error('缺少创建人信息');
        res.status(400).json({ error: '缺少创建人信息' });
        return;
    }
    
    // 先检查项目是否存在并验证权限
    db.get('SELECT * FROM projects WHERE id = ?', [id], (err, project) => {
        if (err) {
            console.error('检查项目失败:', err);
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (!project) {
            console.error('项目不存在:', id);
            res.status(404).json({ error: '项目不存在' });
            return;
        }
        
        // 检查权限
        if (project.creator !== creatorId) {
            console.error('权限不足，只有创建人可以修改项目信息');
            res.status(403).json({ error: '权限不足，只有创建人可以修改项目信息' });
            return;
        }
        
        console.log('项目存在，权限检查通过，开始更新');
        
        // 构建更新语句，只更新提供的字段
        const updates = [];
        const values = [];
        
        if (name !== undefined) {
            updates.push('name = ?');
            values.push(name);
        }
        if (description !== undefined) {
            updates.push('description = ?');
            values.push(description);
        }
        if (deadline !== undefined) {
            updates.push('deadline = ?');
            values.push(deadline);
        }
        if (weekend !== undefined) {
            updates.push('weekend = ?');
            values.push(weekend ? 1 : 0);
        }
        if (cost !== undefined) {
            updates.push('cost = ?');
            values.push(cost || 0);
        }
        if (otherCost !== undefined) {
            updates.push('otherCost = ?');
            values.push(otherCost || 0);
        }
        if (accountPeriod !== undefined) {
            updates.push('accountPeriod = ?');
            values.push(accountPeriod);
        }
        if (settled !== undefined) {
            updates.push('settled = ?');
            values.push(settled ? 1 : 0);
        }
        if (completed !== undefined) {
            updates.push('completed = ?');
            values.push(completed ? 1 : 0);
        }
        if (remark !== undefined) {
            updates.push('remark = ?');
            values.push(remark);
        }
        if (负责人 !== undefined) {
            updates.push('负责人 = ?');
            values.push(负责人);
        }
        if (estimatedExecutionTime !== undefined) {
            updates.push('estimatedExecutionTime = ?');
            values.push(estimatedExecutionTime);
        }
        if (visitTime !== undefined) {
            updates.push('visitTime = ?');
            values.push(visitTime);
        }
        if (unitPrice !== undefined) {
            updates.push('unitPrice = ?');
            values.push(unitPrice || 0);
        }
        
        if (updates.length === 0) {
            res.status(400).json({ error: '没有提供更新字段' });
            return;
        }
        
        values.push(id);
        const sql = `UPDATE projects SET ${updates.join(', ')} WHERE id = ?`;
        
        console.log('执行SQL:', sql);
        console.log('参数:', values);
        
        db.run(sql, values, function(err) {
            if (err) {
                console.error('更新项目错误:', err);
                res.status(500).json({ error: err.message });
                return;
            }
            
            // 更新成功，从数据库中重新查询项目数据
            db.get('SELECT * FROM projects WHERE id = ?', [id], (err, row) => {
                if (err) {
                    console.error('获取更新后项目错误:', err);
                    res.status(500).json({ error: err.message });
                    return;
                }
                
                if (!row) {
                    res.status(404).json({ error: '项目不存在' });
                    return;
                }
                
                console.log('数据库查询结果:', row);
                
                // 确保返回所有字段
                const projectData = {
                    id: row.id,
                    name: row.name,
                    description: row.description,
                    deadline: row.deadline,
                    weekend: row.weekend,
                    cost: row.cost,
                    otherCost: row.otherCost,
                    accountPeriod: row.accountPeriod,
                    settled: row.settled,
                    completed: row.completed,
                    remark: row.remark,
                    负责人: row.负责人,
                    estimatedExecutionTime: row.estimatedExecutionTime,
                    visitTime: row.visitTime,
                    unitPrice: row.unitPrice,
                    creator: row.creator
                };
                
                console.log('返回项目数据:', projectData);
                res.json(projectData);
            });
        });
    });
});

// 删除项目
app.delete('/api/projects/:id', (req, res) => {
    const { id } = req.params;
    const { creatorId } = req.body;
    console.log('=== 收到删除项目请求 ===');
    console.log('删除项目ID:', id);
    console.log('请求删除的用户ID:', creatorId);
    
    if (!id || id === 'undefined') {
        console.error('无效的项目ID:', id);
        res.status(400).json({ error: '无效的项目ID' });
        return;
    }
    
    if (!creatorId) {
        console.error('缺少创建人信息');
        res.status(400).json({ error: '缺少创建人信息' });
        return;
    }
    
    // 开始事务
    db.serialize(() => {
        // 先检查项目是否存在
        console.log('检查项目是否存在:', id);
        db.get('SELECT * FROM projects WHERE id = ?', [id], (err, project) => {
            if (err) {
                console.error('检查项目失败:', err);
                res.status(500).json({ error: err.message });
                return;
            }
            
            if (!project) {
                console.error('项目不存在:', id);
                res.status(404).json({ error: '项目不存在' });
                return;
            }
            
            // 检查权限
            if (project.creator !== creatorId) {
                console.error('权限不足，只有创建人可以删除项目');
                res.status(403).json({ error: '权限不足，只有创建人可以删除项目' });
                return;
            }
            
            console.log('项目存在，权限检查通过，开始删除');
            
            // 先删除关联的门店
            console.log('开始删除关联的门店');
            db.run('DELETE FROM stores WHERE projectId = ?', [id], function(err) {
                if (err) {
                    console.error('删除关联门店失败:', err);
                    res.status(500).json({ error: err.message });
                    return;
                }
                console.log('删除关联门店成功，影响行数:', this.changes);
                
                // 再删除项目
                console.log('开始删除项目');
                db.run('DELETE FROM projects WHERE id = ?', [id], function(err) {
                    if (err) {
                        console.error('删除项目失败:', err);
                        res.status(500).json({ error: err.message });
                        return;
                    }
                    console.log('删除项目成功，影响行数:', this.changes);
                    res.json({ message: '项目删除成功' });
                });
            });
        });
    });
});

// 门店相关API

// 获取所有门店
app.get('/api/stores', (req, res) => {
    const { projectId, creatorId } = req.query;
    if (projectId && creatorId) {
        db.all('SELECT * FROM stores WHERE projectId = ? AND creator = ?', [projectId, creatorId], (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json(rows);
        });
    } else if (projectId) {
        db.all('SELECT * FROM stores WHERE projectId = ?', [projectId], (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json(rows);
        });
    } else if (creatorId) {
        db.all('SELECT * FROM stores WHERE creator = ?', [creatorId], (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json(rows);
        });
    } else {
        db.all('SELECT * FROM stores', [], (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json(rows);
        });
    }
});

// 获取单个门店
app.get('/api/stores/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM stores WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(row);
    });
});

// 添加门店
app.post('/api/stores', (req, res) => {
    const { projectId, name, province, city, district, address, visitor, completed, notExecuted, businessDistrictId, creatorId } = req.body;
    const id = Date.now().toString();
    db.run(
        'INSERT INTO stores (id, projectId, name, province, city, district, address, visitor, completed, notExecuted, businessDistrictId, creator) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [id, projectId, name, province, city, district, address, visitor, completed ? 1 : 0, notExecuted ? 1 : 0, businessDistrictId, creatorId],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id, projectId, name, province, city, district, address, visitor, completed: completed ? 1 : 0, notExecuted: notExecuted ? 1 : 0, businessDistrictId, creator: creatorId });
        }
    );
});

// 更新门店
app.put('/api/stores/:id', (req, res) => {
    const { id } = req.params;
    const { projectId, name, province, city, district, address, visitor, completed, notExecuted, businessDistrictId } = req.body;
    db.run(
        'UPDATE stores SET projectId = ?, name = ?, province = ?, city = ?, district = ?, address = ?, visitor = ?, completed = ?, notExecuted = ?, businessDistrictId = ? WHERE id = ?',
        [projectId, name, province, city, district, address, visitor, completed ? 1 : 0, notExecuted ? 1 : 0, businessDistrictId, id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id, projectId, name, province, city, district, address, visitor, completed: completed ? 1 : 0, notExecuted: notExecuted ? 1 : 0, businessDistrictId });
        }
    );
});

// 删除门店
app.delete('/api/stores/:id', (req, res) => {
    const { id } = req.params;
    const { creatorId } = req.body;
    console.log('=== 收到删除门店请求 ===');
    console.log('删除门店ID:', id);
    console.log('请求删除的用户ID:', creatorId);
    
    if (!id || id === 'undefined') {
        console.error('无效的门店ID:', id);
        res.status(400).json({ error: '无效的门店ID' });
        return;
    }
    
    if (!creatorId) {
        console.error('缺少创建人信息');
        res.status(400).json({ error: '缺少创建人信息' });
        return;
    }
    
    // 先检查门店是否存在
    db.get('SELECT * FROM stores WHERE id = ?', [id], (err, store) => {
        if (err) {
            console.error('检查门店失败:', err);
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (!store) {
            console.error('门店不存在:', id);
            res.status(404).json({ error: '门店不存在' });
            return;
        }
        
        // 检查权限
        if (store.creator !== creatorId) {
            console.error('权限不足，只有创建人可以删除门店');
            res.status(403).json({ error: '权限不足，只有创建人可以删除门店' });
            return;
        }
        
        console.log('门店存在，权限检查通过，开始删除');
        
        db.run('DELETE FROM stores WHERE id = ?', [id], function(err) {
            if (err) {
                console.error('删除门店失败:', err);
                res.status(500).json({ error: err.message });
                return;
            }
            console.log('删除门店成功，影响行数:', this.changes);
            res.json({ message: '门店删除成功' });
        });
    });
});

// 商圈相关API

// 获取所有商圈（只返回当前用户创建的）
app.get('/api/businessDistricts', (req, res) => {
    const { creatorId } = req.query;
    console.log('获取商圈请求，用户ID:', creatorId);
    
    if (!creatorId) {
        console.error('缺少创建人信息');
        res.status(400).json({ error: '缺少创建人信息' });
        return;
    }
    
    db.all('SELECT * FROM businessDistricts WHERE creator = ?', [creatorId], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        console.log('获取商圈成功，返回', rows.length, '个商圈');
        res.json(rows);
    });
});

// 获取单个商圈
app.get('/api/businessDistricts/:id', (req, res) => {
    const { id } = req.params;
    const { creatorId } = req.query;
    console.log('获取商圈请求，商圈ID:', id, '用户ID:', creatorId);
    
    if (!creatorId) {
        console.error('缺少创建人信息');
        res.status(400).json({ error: '缺少创建人信息' });
        return;
    }
    
    db.get('SELECT * FROM businessDistricts WHERE id = ? AND creator = ?', [id, creatorId], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: '商圈不存在或无权限访问' });
            return;
        }
        res.json(row);
    });
});

// 添加商圈
app.post('/api/businessDistricts', (req, res) => {
    const { name, description, creatorId } = req.body;
    console.log('添加商圈请求:', req.body);
    
    if (!creatorId) {
        console.error('缺少创建人信息');
        res.status(400).json({ error: '缺少创建人信息' });
        return;
    }
    
    const id = Date.now().toString();
    db.run(
        'INSERT INTO businessDistricts (id, name, description, creator) VALUES (?, ?, ?, ?)',
        [id, name, description, creatorId],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id, name, description, creator: creatorId });
        }
    );
});

// 更新商圈
app.put('/api/businessDistricts/:id', (req, res) => {
    const { id } = req.params;
    const { name, description, creatorId } = req.body;
    console.log('更新商圈请求:', req.body);
    console.log('请求更新的用户ID:', creatorId);
    
    if (!creatorId) {
        console.error('缺少创建人信息');
        res.status(400).json({ error: '缺少创建人信息' });
        return;
    }
    
    // 先检查商圈是否存在并验证权限
    db.get('SELECT * FROM businessDistricts WHERE id = ?', [id], (err, businessDistrict) => {
        if (err) {
            console.error('检查商圈失败:', err);
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (!businessDistrict) {
            console.error('商圈不存在:', id);
            res.status(404).json({ error: '商圈不存在' });
            return;
        }
        
        // 检查权限
        if (businessDistrict.creator !== creatorId) {
            console.error('权限不足，只有创建人可以修改商圈信息');
            res.status(403).json({ error: '权限不足，只有创建人可以修改商圈信息' });
            return;
        }
        
        console.log('商圈存在，权限检查通过，开始更新');
        
        db.run(
            'UPDATE businessDistricts SET name = ?, description = ? WHERE id = ?',
            [name, description, id],
            function(err) {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }
                res.json({ id, name, description, creator: creatorId });
            }
        );
    });
});

// 删除商圈
app.delete('/api/businessDistricts/:id', (req, res) => {
    const { id } = req.params;
    const { creatorId } = req.body;
    console.log('=== 收到删除商圈请求 ===');
    console.log('删除商圈ID:', id);
    console.log('请求删除的用户ID:', creatorId);
    
    if (!id || id === 'undefined') {
        console.error('无效的商圈ID:', id);
        res.status(400).json({ error: '无效的商圈ID' });
        return;
    }
    
    if (!creatorId) {
        console.error('缺少创建人信息');
        res.status(400).json({ error: '缺少创建人信息' });
        return;
    }
    
    // 先检查商圈是否存在
    db.get('SELECT * FROM businessDistricts WHERE id = ?', [id], (err, businessDistrict) => {
        if (err) {
            console.error('检查商圈失败:', err);
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (!businessDistrict) {
            console.error('商圈不存在:', id);
            res.status(404).json({ error: '商圈不存在' });
            return;
        }
        
        // 检查权限
        if (businessDistrict.creator !== creatorId) {
            console.error('权限不足，只有创建人可以删除商圈');
            res.status(403).json({ error: '权限不足，只有创建人可以删除商圈' });
            return;
        }
        
        console.log('商圈存在，权限检查通过，开始删除');
        
        db.run('DELETE FROM businessDistricts WHERE id = ?', [id], function(err) {
            if (err) {
                console.error('删除商圈失败:', err);
                res.status(500).json({ error: err.message });
                return;
            }
            console.log('删除商圈成功，影响行数:', this.changes);
            res.json({ message: '商圈删除成功' });
        });
    });
});

// 用户相关API

// 注册用户
app.post('/api/auth/register', (req, res) => {
    const { username, password, email, phone, role } = req.body;
    
    if (!username || !password || !email) {
        res.status(400).json({ error: '用户名、密码和邮箱不能为空' });
        return;
    }
    
    const id = Date.now().toString();
    const sql = 'INSERT INTO users (id, username, password, email, phone, role) VALUES (?, ?, ?, ?, ?, ?)';
    const params = [id, username, password, email, phone, role || '访问员'];
    
    db.run(sql, params, function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                res.status(400).json({ error: '用户名或邮箱已存在' });
            } else {
                res.status(500).json({ error: err.message });
            }
            return;
        }
        res.json({ id, username, email, phone, role: role || '访问员', message: '注册成功' });
    });
});

// 用户登录
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        res.status(400).json({ error: '用户名和密码不能为空' });
        return;
    }
    
    db.get('SELECT * FROM users WHERE username = ? AND password = ?', [username, password], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (!row) {
            res.status(401).json({ error: '用户名或密码错误' });
            return;
        }
        
        // 登录成功，返回用户信息
        res.json({ 
            id: row.id, 
            username: row.username, 
            email: row.email, 
            phone: row.phone, 
            role: row.role || '访问员', 
            message: '登录成功' 
        });
    });
});

// 获取用户信息
app.get('/api/auth/user', (req, res) => {
    const { id } = req.query;
    
    if (!id) {
        res.status(400).json({ error: '用户ID不能为空' });
        return;
    }
    
    db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (!row) {
            res.status(404).json({ error: '用户不存在' });
            return;
        }
        
        res.json({ 
            id: row.id, 
            username: row.username, 
            email: row.email, 
            phone: row.phone, 
            role: row.role || '访问员' 
        });
    });
});

// 更新用户信息
app.put('/api/auth/user/:id', (req, res) => {
    const { id } = req.params;
    const { email, password, phone, role } = req.body;
    
    if (!id) {
        res.status(400).json({ error: '用户ID不能为空' });
        return;
    }
    
    // 构建更新语句
    const updates = [];
    const values = [];
    
    if (email !== undefined) {
        updates.push('email = ?');
        values.push(email);
    }
    
    if (password !== undefined && password !== '') {
        updates.push('password = ?');
        values.push(password);
    }
    
    if (phone !== undefined) {
        updates.push('phone = ?');
        values.push(phone);
    }
    
    if (role !== undefined) {
        updates.push('role = ?');
        values.push(role);
    }
    
    if (updates.length === 0) {
        res.status(400).json({ error: '没有提供更新字段' });
        return;
    }
    
    values.push(id);
    const sql = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
    
    db.run(sql, values, function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                res.status(400).json({ error: '邮箱已被使用' });
            } else {
                res.status(500).json({ error: err.message });
            }
            return;
        }
        
        // 更新成功，返回更新后的用户信息
        db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            res.json({ 
                id: row.id, 
                username: row.username, 
                email: row.email, 
                phone: row.phone, 
                role: row.role || '访问员', 
                message: '用户信息更新成功' 
            });
        });
    });
});

// 测试端点
app.get('/api/test', (req, res) => {
    // 检查项目表结构
    db.all('PRAGMA table_info(projects)', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        // 检查项目数据
        db.all('SELECT * FROM projects LIMIT 5', (err, projects) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            res.json({
                tableInfo: rows,
                projects: projects
            });
        });
    });
});

// 批量更新所有项目的总费用
app.post('/api/projects/update-costs', (req, res) => {
    // 获取所有项目
    db.all('SELECT id, cost, otherCost, unitPrice FROM projects', [], (err, projects) => {
        if (err) {
            console.error('获取项目失败:', err);
            res.status(500).json({ error: err.message });
            return;
        }
        
        // 获取所有门店
        db.all('SELECT projectId, notExecuted FROM stores', [], (err, stores) => {
            if (err) {
                console.error('获取门店失败:', err);
                res.status(500).json({ error: err.message });
                return;
            }
            
            // 计算每个项目的门店数量
            const storeCounts = {};
            stores.forEach(store => {
                if (!store.notExecuted) {
                    if (!storeCounts[store.projectId]) {
                        storeCounts[store.projectId] = 0;
                    }
                    storeCounts[store.projectId]++;
                }
            });
            
            console.log('项目数量:', projects.length);
            console.log('门店数量:', stores.length);
            console.log('门店计数:', storeCounts);
            
            // 更新每个项目的总费用
            let updatedCount = 0;
            const updatePromises = [];
            
            projects.forEach(project => {
                const storeCount = storeCounts[project.id] || 0;
                // 使用 unitPrice 作为单价，如果没有则使用 cost 作为单价
                const unitPrice = project.unitPrice || project.cost || 0;
                const totalCost = unitPrice * storeCount + (project.otherCost || 0);
                
                console.log(`项目 ${project.id}: 单价=${unitPrice}, 门店数量=${storeCount}, 其他费用=${project.otherCost}, 总费用=${totalCost}`);
                
                // 使用 Promise 来处理异步操作
                const promise = new Promise((resolve, reject) => {
                    db.run('UPDATE projects SET cost = ? WHERE id = ?', [totalCost, project.id], function(err) {
                        if (err) {
                            console.error('更新项目总费用失败:', err);
                            reject(err);
                        } else {
                            if (this.changes > 0) {
                                updatedCount++;
                            }
                            resolve();
                        }
                    });
                });
                
                updatePromises.push(promise);
            });
            
            // 等待所有更新完成
            Promise.all(updatePromises)
                .then(() => {
                    console.log('总费用更新完成，更新数量:', updatedCount);
                    res.json({ 
                        message: '总费用更新完成',
                        updatedCount: updatedCount,
                        totalProjects: projects.length
                    });
                })
                .catch(err => {
                    console.error('更新总费用时出错:', err);
                    res.status(500).json({ error: err.message });
                });
        });
    });
});

// 群组相关API

// 创建群组
app.post('/api/groups', (req, res) => {
    const { name, description, adminId } = req.body;
    console.log('创建群组请求:', req.body);
    
    if (!name || !adminId) {
        res.status(400).json({ error: '群组名称和管理员ID不能为空' });
        return;
    }
    
    const id = Date.now().toString();
    db.run(
        'INSERT INTO groups (id, name, adminId, description) VALUES (?, ?, ?, ?)',
        [id, name, adminId, description],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            // 管理员自动成为群组成员
            const memberId = Date.now().toString();
            db.run(
                'INSERT INTO group_members (id, groupId, userId) VALUES (?, ?, ?)',
                [memberId, id, adminId],
                function(err) {
                    if (err) {
                        console.error('添加管理员为群组成员失败:', err);
                    }
                }
            );
            
            res.json({ id, name, adminId, description, message: '群组创建成功' });
        }
    );
});

// 获取群组列表（所有群组，同时显示用户是否已加入）
app.get('/api/groups', (req, res) => {
    const { userId } = req.query;
    console.log('获取群组列表请求，用户ID:', userId);
    
    if (!userId) {
        res.status(400).json({ error: '用户ID不能为空' });
        return;
    }
    
    // 先获取所有群组
    db.all('SELECT * FROM groups', [], (err, groups) => {
        if (err) {
            console.error('获取群组失败:', err);
            res.status(500).json({ error: err.message });
            return;
        }
        
        console.log('找到群组数量:', groups.length);
        
        // 获取用户加入的群组ID
        db.all('SELECT groupId FROM group_members WHERE userId = ?', [userId], (err, members) => {
            if (err) {
                console.error('获取群组成员失败:', err);
                // 即使获取成员失败，也返回群组列表
                const result = groups.map(g => ({ ...g, isMember: 0 }));
                res.json(result);
                return;
            }
            
            const memberGroupIds = new Set(members.map(m => m.groupId));
            
            // 标记每个群组用户是否已加入
            const result = groups.map(group => ({
                ...group,
                isMember: memberGroupIds.has(group.id) ? 1 : 0
            }));
            
            console.log('返回群组数据:', result);
            res.json(result);
        });
    });
});

// 获取群组详情
app.get('/api/groups/:id', (req, res) => {
    const { id } = req.params;
    const { userId } = req.query;
    console.log('获取群组详情请求，群组ID:', id, '用户ID:', userId);
    
    if (!userId) {
        res.status(400).json({ error: '用户ID不能为空' });
        return;
    }
    
    // 检查用户是否是群组成员
    const checkMemberSql = `
        SELECT g.* FROM groups g
        LEFT JOIN group_members gm ON g.id = gm.groupId
        WHERE g.id = ? AND (g.adminId = ? OR gm.userId = ?)
    `;
    
    db.get(checkMemberSql, [id, userId, userId], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: '群组不存在或无权限访问' });
            return;
        }
        res.json(row);
    });
});

// 加入群组
app.post('/api/groups/:id/join', (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;
    console.log('加入群组请求，群组ID:', id, '用户ID:', userId);
    
    if (!userId) {
        res.status(400).json({ error: '用户ID不能为空' });
        return;
    }
    
    // 检查群组是否存在
    db.get('SELECT * FROM groups WHERE id = ?', [id], (err, group) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!group) {
            res.status(404).json({ error: '群组不存在' });
            return;
        }
        
        // 检查是否已经是群组成员
        db.get('SELECT * FROM group_members WHERE groupId = ? AND userId = ?', [id, userId], (err, member) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            if (member) {
                res.status(400).json({ error: '已经是群组成员' });
                return;
            }
            
            // 加入群组
            const memberId = Date.now().toString();
            db.run(
                'INSERT INTO group_members (id, groupId, userId) VALUES (?, ?, ?)',
                [memberId, id, userId],
                function(err) {
                    if (err) {
                        res.status(500).json({ error: err.message });
                        return;
                    }
                    res.json({ message: '加入群组成功' });
                }
            );
        });
    });
});

// 退出群组
app.post('/api/groups/:id/leave', (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;
    console.log('退出群组请求，群组ID:', id, '用户ID:', userId);
    
    if (!userId) {
        res.status(400).json({ error: '用户ID不能为空' });
        return;
    }
    
    // 检查是否是群组管理员
    db.get('SELECT * FROM groups WHERE id = ? AND adminId = ?', [id, userId], (err, group) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (group) {
            res.status(400).json({ error: '群组管理员不能退出群组' });
            return;
        }
        
        // 退出群组
        db.run('DELETE FROM group_members WHERE groupId = ? AND userId = ?', [id, userId], function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: '退出群组成功' });
        });
    });
});

// 获取群组成员列表
app.get('/api/groups/:id/members', (req, res) => {
    const { id } = req.params;
    const { userId } = req.query;
    console.log('获取群组成员列表请求，群组ID:', id, '用户ID:', userId);
    
    if (!userId) {
        res.status(400).json({ error: '用户ID不能为空' });
        return;
    }
    
    // 检查用户是否是群组成员
    const checkMemberSql = `
        SELECT gm.id FROM group_members gm
        LEFT JOIN groups g ON gm.groupId = g.id
        WHERE gm.groupId = ? AND (g.adminId = ? OR gm.userId = ?)
        LIMIT 1
    `;
    
    db.get(checkMemberSql, [id, userId, userId], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(403).json({ error: '无权限访问群组成员列表' });
            return;
        }
        
        // 获取群组成员列表
        const sql = `
            SELECT u.id, u.username, u.email, u.phone, u.role, gm.joinedAt
            FROM group_members gm
            LEFT JOIN users u ON gm.userId = u.id
            WHERE gm.groupId = ?
        `;
        
        db.all(sql, [id], (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json(rows);
        });
    });
});

// 删除群组（仅管理员可操作）
app.delete('/api/groups/:id', (req, res) => {
    const { id } = req.params;
    const { adminId } = req.body;
    console.log('删除群组请求，群组ID:', id, '管理员ID:', adminId);
    
    if (!adminId) {
        res.status(400).json({ error: '管理员ID不能为空' });
        return;
    }
    
    // 检查是否是群组管理员
    db.get('SELECT * FROM groups WHERE id = ? AND adminId = ?', [id, adminId], (err, group) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!group) {
            res.status(403).json({ error: '只有群组管理员可以删除群组' });
            return;
        }
        
        // 删除群组成员
        db.run('DELETE FROM group_members WHERE groupId = ?', [id], function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            // 删除群组
            db.run('DELETE FROM groups WHERE id = ?', [id], function(err) {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }
                res.json({ message: '群组删除成功' });
            });
        });
    });
});

// 提供静态文件
app.use(express.static(path.join(__dirname, 'www')));
// 提供APK下载
app.use('/releases', express.static(path.join(__dirname, 'releases')));

// 启动服务器
app.listen(port, '0.0.0.0', () => {
    console.log(`服务器运行在 http://localhost:${port}`);
    console.log(`应用访问地址: http://localhost:${port}`);
    console.log(`网络访问地址: http://192.168.1.7:${port}`);
});
