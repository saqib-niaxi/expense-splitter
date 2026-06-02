const prisma = require('../prisma/client');
const { notifyExpenseAdded } = require('../utils/email');

const getExpenses = async (req, res) => {
  try {
    const expenses = await prisma.expense.findMany({
      where: { groupId: req.params.id },
      include: {
        paidBy: { select: { id: true, name: true } },
        splits: { include: { user: { select: { id: true, name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(expenses);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const getCategoryBreakdown = async (req, res) => {
  try {
    const group = await prisma.group.findUnique({
      where: { id: req.params.id },
      include: { members: true },
    });
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.some((m) => m.userId === req.user.id);
    if (!isMember) return res.status(403).json({ message: 'Not a member' });

    const expenses = await prisma.expense.findMany({ where: { groupId: req.params.id } });

    const breakdown = {};
    for (const e of expenses) {
      breakdown[e.category] = (breakdown[e.category] || 0) + e.amount;
    }

    const result = Object.entries(breakdown).map(([category, total]) => ({
      category,
      total: parseFloat(total.toFixed(2)),
    })).sort((a, b) => b.total - a.total);

    res.json(result);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const createExpense = async (req, res) => {
  const { title, amount, paidById, splitType, splits, category, note } = req.body;
  const groupId = req.params.id;

  try {
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: { members: { include: { user: { select: { id: true, name: true, email: true } } } } },
    });
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.some((m) => m.userId === req.user.id);
    if (!isMember) return res.status(403).json({ message: 'Not a member' });

    let splitsData;
    if (splitType === 'CUSTOM') {
      const total = splits.reduce((sum, s) => sum + s.amountOwed, 0);
      if (Math.abs(total - amount) > 0.01) {
        return res.status(400).json({ message: 'Custom splits must sum to the total amount' });
      }
      splitsData = splits;
    } else {
      const perPerson = parseFloat((amount / group.members.length).toFixed(2));
      splitsData = group.members.map((m) => ({ userId: m.userId, amountOwed: perPerson }));
    }

    const expense = await prisma.expense.create({
      data: {
        title,
        amount,
        note: note || null,
        splitType: splitType || 'EQUAL',
        category: category || 'OTHER',
        groupId,
        paidById,
        splits: { create: splitsData },
      },
      include: {
        paidBy: { select: { id: true, name: true } },
        splits: { include: { user: { select: { id: true, name: true } } } },
      },
    });
    notifyExpenseAdded({
      members: group.members.map((m) => ({ ...m, user: m.user || { email: '' } })),
      expense: { ...expense, splits: expense.splits },
      paidBy: expense.paidBy,
      groupName: group.name,
    }).catch(() => {});

    res.status(201).json(expense);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const updateExpense = async (req, res) => {
  const { title, amount, paidById, splitType, splits, category, note } = req.body;

  try {
    const existing = await prisma.expense.findUnique({
      where: { id: req.params.expenseId },
      include: { group: { include: { members: true } } },
    });
    if (!existing) return res.status(404).json({ message: 'Expense not found' });

    const isMember = existing.group.members.some((m) => m.userId === req.user.id);
    if (!isMember) return res.status(403).json({ message: 'Not a member' });

    let splitsData;
    if (splitType === 'CUSTOM') {
      splitsData = splits;
    } else {
      const perPerson = parseFloat((amount / existing.group.members.length).toFixed(2));
      splitsData = existing.group.members.map((m) => ({ userId: m.userId, amountOwed: perPerson }));
    }

    await prisma.expenseSplit.deleteMany({ where: { expenseId: req.params.expenseId } });

    const updated = await prisma.expense.update({
      where: { id: req.params.expenseId },
      data: {
        title,
        amount,
        paidById,
        note: note !== undefined ? (note || null) : undefined,
        splitType: splitType || 'EQUAL',
        category: category || 'OTHER',
        splits: { create: splitsData },
      },
      include: {
        paidBy: { select: { id: true, name: true } },
        splits: { include: { user: { select: { id: true, name: true } } } },
      },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const expense = await prisma.expense.findUnique({
      where: { id: req.params.expenseId },
      include: { group: { include: { members: true } } },
    });
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    const isMember = expense.group.members.some((m) => m.userId === req.user.id);
    if (!isMember) return res.status(403).json({ message: 'Not a member' });

    await prisma.expense.delete({ where: { id: req.params.expenseId } });
    res.json({ message: 'Expense deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getExpenses, getCategoryBreakdown, createExpense, updateExpense, deleteExpense };
