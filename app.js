const express = require('express');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

// Disable CSP for development (allows images, CSS, JS to load)
app.use(helmet({
    contentSecurityPolicy: false,
}));

// Rate limiting to prevent attacks
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use('/api/', limiter);

// Parse data from forms
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve images and CSS from public folder
app.use(express.static('public'));

// Set EJS as template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Log all requests
app.use((req, res, next) => {
    console.log(`📡 ${req.method} ${req.url}`);
    next();
});

// ============ API ROUTES ============
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// ============ PAGE ROUTES ============
app.get('/', (req, res) => {
    res.render('index', { title: 'FoodieDash - Home' });
});

app.get('/menu', (req, res) => {
    res.render('menu', { title: 'Our Menu - FoodieDash' });
});

app.get('/cart', (req, res) => {
    res.render('cart', { title: 'Your Cart - FoodieDash' });
});

app.get('/login', (req, res) => {
    res.render('login', { title: 'Login - FoodieDash' });
});

app.get('/register', (req, res) => {
    res.render('register', { title: 'Register - FoodieDash' });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Press Ctrl+C to stop\n`);
});