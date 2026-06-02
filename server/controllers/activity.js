const prisma = require('../prisma/client');

const getActivity = async (req, res) => {
  try {
    const group = await prisma.group.findUnique({
      where: { id: req.params.id },
      include: { members: true },
    });
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.some((m) => m.userId === req.user.id);
    if (!isMember) return res.status(403).json({ message: 'Not a member' });

    const [expenses, settlements, members] = await Promise.all([
      prisma.expense.findMany({
        where: { groupId: req.params.id },
        include: { paidBy: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.settlement.findMany({
        where: { groupId: req.params.id },
        include: {
          fromUser: { select: { id: true, name: true } },
          toUser: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.groupMember.findMany({
        where: { groupId: req.params.id },
        include: { user: { select: { id: true, name: true } } },
        orderBy: { joinedAt: 'desc' },
      }),
    ]);

    const feed = [
      ...expenses.map((e) => ({
        id: `expense-${e.id}`,
        type: 'expense',
        date: e.createdAt,
        data: { title: e.title, amount: e.amount, paidBy: e.paidBy, splitType: e.splitType },
      })),
      ...settlements.map((s) => ({
        id: `settlement-${s.id}`,
        type: 'settlement',
        date: s.createdAt,
        data: { fromUser: s.fromUser, toUser: s.toUser, amount: s.amount },
      })),
      ...members.map((m) => ({
        id: `member-${m.id}`,
        type: 'member_joined',
        date: m.joinedAt,
        data: { user: m.user },
      })),
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(feed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getActivity };
