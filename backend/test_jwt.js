const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const secret = process.env.JWT_SECRET || 'secret123';
console.log('Using JWT Secret:', secret);

const payload = { id: 'testuser123' };
const token = jwt.sign(payload, secret);
console.log('Generated Token:', token);

try {
    const decoded = jwt.verify(token, secret);
    console.log('Verification SUCCESS:', decoded);
} catch (err) {
    console.error('Verification FAILED:', err.message);
}
