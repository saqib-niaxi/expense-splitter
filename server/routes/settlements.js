const router = require('express').Router({ mergeParams: true });
const auth = require('../middleware/auth');
const { createSettlement } = require('../controllers/settlements');

router.use(auth);
router.post('/', createSettlement);

module.exports = router;
