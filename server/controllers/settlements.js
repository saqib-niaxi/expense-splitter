const prisma = require('../prisma/client');
const { notifySettlement } = require('../utils/email');

const createSettlement = async (req, res) => {
  const { groupId, toUserId, amount } = req.body;
  try {
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: { members: true },
    });
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.some((m) => m.userId === req.user.id);
    if (!isMember) return res.status(403).json({ message: 'Not a member' });

    const settlement = await prisma.settlement.create({
      data: { groupId, fromUserId: req.user.id, toUserId, amount },
      include: {
        fromUser: { select: { id: true, name: true, email: true } },
        toUser: { select: { id: true, name: true, email: true } },
      },
    });

    notifySettlement({
      fromUser: settlement.fromUser,
      toUser: settlement.toUser,
      amount: settlement.amount,
      groupName: group.name,
    }).catch(() => {});

    res.status(201).json(settlement);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const getSettlements = async (req, res) => {
  try {
    const settlements = await prisma.settlement.findMany({
      where: { groupId: req.params.id },
      include: {
        fromUser: { select: { id: true, name: true } },
        toUser: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(settlements);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createSettlement, getSettlements };
