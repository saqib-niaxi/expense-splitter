const router = require('express').Router();
const auth = require('../middleware/auth');
const { getGroups, createGroup, getGroup, addMember, deleteGroup } = require('../controllers/groups');

router.use(auth);
router.get('/', getGroups);
router.post('/', createGroup);
router.get('/:id', getGroup);
router.post('/:id/members', addMember);
router.delete('/:id', deleteGroup);

module.exports = router;
