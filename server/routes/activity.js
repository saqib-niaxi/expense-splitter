const router = require('express').Router({ mergeParams: true });
const auth = require('../middleware/auth');
const { getActivity } = require('../controllers/activity');

router.use(auth);
router.get('/', getActivity);

module.exports = router;
