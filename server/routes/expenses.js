const router = require('express').Router({ mergeParams: true });
const auth = require('../middleware/auth');
const { getExpenses, getCategoryBreakdown, createExpense, updateExpense, deleteExpense } = require('../controllers/expenses');

router.use(auth);
router.get('/', getExpenses);
router.get('/breakdown', getCategoryBreakdown);
router.post('/', createExpense);
router.put('/:expenseId', updateExpense);
router.delete('/:expenseId', deleteExpense);

module.exports = router;
