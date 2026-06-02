const router = require('express').Router({ mergeParams: true });
const auth = require('../middleware/auth');
const { getSettlements } = require('../controllers/settlements');

router.use(auth);
router.get('/', getSettlements);

module.exports = router;
