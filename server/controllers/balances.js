const prisma = require('../prisma/client');

// Greedy debt simplification: reduce N pairwise debts to minimum transactions
function simplifyDebts(netBalances) {
  const creditors = [];
  const debtors = [];

  for (const [userId, amount] of Object.entries(netBalances)) {
    if (amount > 0.01) creditors.push({ userId, amount });
    else if (amount < -0.01) debtors.push({ userId, amount: -amount });
  }

  const transactions = [];
  let i = 0, j = 0;

  while (i < creditors.length && j < debtors.length) {
    const credit = creditors[i];
    const debt = debtors[j];
    const settled = Math.min(credit.amount, debt.amount);

    transactions.push({
      from: debt.userId,
      to: credit.userId,
      amount: parseFloat(settled.toFixed(2)),
    });

    credit.amount -= settled;
    debt.amount -= settled;

    if (credit.amount < 0.01) i++;
    if (debt.amount < 0.01) j++;
  }

  return transactions;
}

const getGroupBalances = async (req, res) => {
  try {
    const group = await prisma.group.findUnique({
      where: { id: req.params.id },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true } } } },
        expenses: { include: { splits: true } },
        settlements: true,
      },
    });
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.some((m) => m.userId === req.user.id);
    if (!isMember) return res.status(403).json({ message: 'Not a member' });

    // net[userId] > 0 means they are owed money, < 0 means they owe money
    const net = {};
    group.members.forEach((m) => (net[m.userId] = 0));

    for (const expense of group.expenses) {
      for (const split of expense.splits) {
        if (split.userId === expense.paidById) continue;
        net[split.userId] = (net[split.userId] || 0) - split.amountOwed;
        net[expense.paidById] = (net[expense.paidById] || 0) + split.amountOwed;
      }
    }

    for (const settlement of group.settlements) {
      net[settlement.fromUserId] = (net[settlement.fromUserId] || 0) + settlement.amount;
      net[settlement.toUserId] = (net[settlement.toUserId] || 0) - settlement.amount;
    }

    const userMap = {};
    group.members.forEach((m) => (userMap[m.userId] = m.user));

    const transactions = simplifyDebts(net).map((t) => ({
      from: userMap[t.from],
      to: userMap[t.to],
      amount: t.amount,
    }));

    const memberBalances = group.members.map((m) => ({
      user: m.user,
      balance: parseFloat((net[m.userId] || 0).toFixed(2)),
    }));

    res.json({ memberBalances, transactions });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const getDashboard = async (req, res) => {
  try {
    const groups = await prisma.group.findMany({
      where: { members: { some: { userId: req.user.id } } },
      include: {
        members: true,
        expenses: { include: { splits: true } },
        settlements: true,
      },
    });

    let totalOwed = 0;    // others owe you
    let totalOwing = 0;   // you owe others

    for (const group of groups) {
      const net = {};
      group.members.forEach((m) => (net[m.userId] = 0));

      for (const expense of group.expenses) {
        for (const split of expense.splits) {
          if (split.userId === expense.paidById) continue;
          net[split.userId] = (net[split.userId] || 0) - split.amountOwed;
          net[expense.paidById] = (net[expense.paidById] || 0) + split.amountOwed;
        }
      }

      for (const settlement of group.settlements) {
        net[settlement.fromUserId] = (net[settlement.fromUserId] || 0) + settlement.amount;
        net[settlement.toUserId] = (net[settlement.toUserId] || 0) - settlement.amount;
      }

      const balance = net[req.user.id] || 0;
      if (balance > 0) totalOwed += balance;
      else totalOwing += Math.abs(balance);
    }

    res.json({
      totalOwed: parseFloat(totalOwed.toFixed(2)),
      totalOwing: parseFloat(totalOwing.toFixed(2)),
      netBalance: parseFloat((totalOwed - totalOwing).toFixed(2)),
    });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getGroupBalances, getDashboard };
