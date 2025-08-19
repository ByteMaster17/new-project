require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// إعداد اتصال MySQL
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'solar_management',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// API Endpoints

// جلب جميع المستخدمين
app.get('/api/users', async (req, res) => {
    try {
        const [users] = await pool.query(`
            SELECT u.*, 
                   COUNT(d.id) as total_documents,
                   SUM(d.is_completed) as completed_documents
            FROM users u
            LEFT JOIN documents d ON u.id = d.user_id
            GROUP BY u.id
        `);
        
        const usersWithDocs = await Promise.all(users.map(async user => {
            const [documents] = await pool.query(
                'SELECT * FROM documents WHERE user_id = ? ORDER BY document_number', 
                [user.id]
            );
            return {
                ...user,
                documents: documents.map(doc => doc.is_completed)
            };
        }));
        
        res.json(usersWithDocs);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// إضافة مستخدم جديد
app.post('/api/users', async (req, res) => {
    const { username, password, firstName, lastName, address, systemSize, systemPrice, phoneNumber } = req.body;
    
    try {
        const [result] = await pool.query(
            `INSERT INTO users 
            (username, password, first_name, last_name, address, system_size, system_price, phone_number)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [username, password, firstName, lastName, address, systemSize, systemPrice, phoneNumber]
        );
        
        res.status(201).json({ id: result.insertId });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ error: 'Username already exists' });
        } else {
            res.status(500).json({ error: error.message });
        }
    }
});

// تحديث حالة الوثيقة
app.put('/api/users/:userId/documents/:docNumber', async (req, res) => {
    const { userId, docNumber } = req.params;
    const { isCompleted } = req.body;
    
    try {
        await pool.query(
            'UPDATE documents SET is_completed = ? WHERE user_id = ? AND document_number = ?',
            [isCompleted, userId, docNumber]
        );
        
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// حذف مستخدم
app.delete('/api/users/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// تشغيل الخادم
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});