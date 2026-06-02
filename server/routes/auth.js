const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { register, login, me, updateProfile } = require('../controllers/auth');

router.post('/register', [body('name').notEmpty(), body('email').isEmail(), body('password').isLength({ min: 6 })], validate, register);
router.post('/login', [body('email').isEmail(), body('password').notEmpty()], validate, login);
router.get('/me', auth, me);
router.put('/profile', auth, updateProfile);

module.exports = router;
