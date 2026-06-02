const router = require('express').Router({ mergeParams: true });
const auth = require('../middleware/auth');
const { getGroupBalances, getDashboard } = require('../controllers/balances');

router.use(auth);
router.get('/groups/:id/balances', getGroupBalances);
router.get('/dashboard', getDashboard);

module.exports = router;
