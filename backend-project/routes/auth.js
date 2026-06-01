const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const router = express.Router();

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        console.log('LOGIN ATTEMPT:', username, password);
        
        // Make ANYONE can login with admin/admin1234 - NO DATABASE CHECK
        if (username.trim() === 'admin' && password.trim() === 'admin1234') {
            console.log('SUCCESSFUL LOGIN!');
            const token = jwt.sign(
                { userId: 1, username: 'admin' },
                'super-secret-key-123456',
                { expiresIn: '24h' }
            );
            return res.json({ token, username: 'admin' });
        }
        
        // If not admin, check database
        const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username.trim()]);
        
        if (users.length > 0) {
            const user = users[0];
            const passwordMatch = await bcrypt.compare(password, user.password);
            if (passwordMatch) {
                const token = jwt.sign(
                    { userId: user.id, username: user.username },
                    'super-secret-key-123456',
                    { expiresIn: '24h' }
                );
                return res.json({ token, username: user.username });
            }
        }
        
        return res.status(401).json({ message: 'Invalid credentials' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const hashedPassword = await bcrypt.hash(password, 10);
        
        await pool.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);
        
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
