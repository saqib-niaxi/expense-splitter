const prisma = require('../prisma/client');

const getGroups = async (req, res) => {
  try {
    const groups = await prisma.group.findMany({
      where: { members: { some: { userId: req.user.id } } },
      include: { members: { include: { user: { select: { id: true, name: true, email: true } } } }, _count: { select: { expenses: true } } },
    });
    res.json(groups);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const createGroup = async (req, res) => {
  const { name } = req.body;
  try {
    const group = await prisma.group.create({
      data: {
        name,
        createdById: req.user.id,
        members: { create: { userId: req.user.id } },
      },
      include: { members: { include: { user: { select: { id: true, name: true, email: true } } } } },
    });
    res.status(201).json(group);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const getGroup = async (req, res) => {
  try {
    const group = await prisma.group.findUnique({
      where: { id: req.params.id },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true } } } },
        expenses: { include: { paidBy: { select: { id: true, name: true } }, splits: { include: { user: { select: { id: true, name: true } } } } }, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.some((m) => m.userId === req.user.id);
    if (!isMember) return res.status(403).json({ message: 'Not a member' });

    res.json(group);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const addMember = async (req, res) => {
  const { email } = req.body;
  try {
    const group = await prisma.group.findUnique({
      where: { id: req.params.id },
      include: { members: true },
    });
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (group.createdById !== req.user.id) return res.status(403).json({ message: 'Only creator can add members' });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const already = group.members.some((m) => m.userId === user.id);
    if (already) return res.status(409).json({ message: 'Already a member' });

    const member = await prisma.groupMember.create({
      data: { groupId: group.id, userId: user.id },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    res.status(201).json(member);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteGroup = async (req, res) => {
  try {
    const group = await prisma.group.findUnique({ where: { id: req.params.id } });
    if (!group) return res.status(404).json({ message: 'Group not found' });
    if (group.createdById !== req.user.id) return res.status(403).json({ message: 'Only creator can delete' });

    await prisma.group.delete({ where: { id: req.params.id } });
    res.json({ message: 'Group deleted' });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getGroups, createGroup, getGroup, addMember, deleteGroup };
