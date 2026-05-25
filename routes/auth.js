const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const router = express.Router();

const JWT_SECRET = 'your-super-secret-jwt-key-change-this';

// Temporary storage (users saved in memory while server runs)
let users = [];

console.log('🔐 Auth routes loaded (in-memory mode)');

// REGISTER endpoint
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        console.log('📝 Register attempt:', { name, email });
        
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }
        
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }
        
        // Check if user already exists
        const existingUser = users.find(u => u.email === email);
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create new user
        const newUser = {
            id: users.length + 1,
            name: name,
            email: email,
            password_hash: hashedPassword,
            role: 'user',
            created_at: new Date()
        };
        
        users.push(newUser);
        console.log('✅ User registered:', email);
        console.log('📋 Total users:', users.length);
        
        // Create JWT token
        const token = jwt.sign(
            { id: newUser.id, email: newUser.email, role: newUser.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        res.json({
            success: true,
            token: token,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });
        
    } catch (error) {
        console.error('❌ Register error:', error);
        res.status(500).json({ error: 'Server error: ' + error.message });
    }
});

// LOGIN endpoint
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        console.log('🔐 Login attempt:', email);
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }
        
        // Find user
        const user = users.find(u => u.email === email);
        
        if (!user) {
            console.log('❌ User not found:', email);
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        
        // Check password
        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) {
            console.log('❌ Invalid password for:', email);
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        
        // Create JWT token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        console.log('✅ User logged in:', user.email);
        
        res.json({
            success: true,
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
        
    } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).json({ error: 'Server error: ' + error.message });
    }
});

// Get all users (for debugging - remove later)
router.get('/users', (req, res) => {
    const safeUsers = users.map(u => ({ id: u.id, name: u.name, email: u.email }));
    res.json({ users: safeUsers, count: users.length });
});

module.exports = router;