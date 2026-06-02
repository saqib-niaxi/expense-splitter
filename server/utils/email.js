const nodemailer = require('nodemailer');

const enabled = !!(process.env.SMTP_USER && process.env.SMTP_PASS);

const transporter = enabled
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

async function sendMail({ to, subject, html }) {
  if (!enabled) return;
  try {
    await transporter.sendMail({ from: `"SplitEase" <${process.env.SMTP_USER}>`, to, subject, html });
  } catch (err) {
    console.error('Email send failed:', err.message);
  }
}

async function notifyExpenseAdded({ members, expense, paidBy, groupName }) {
  const recipients = members.filter((m) => m.userId !== paidBy.id);
  for (const member of recipients) {
    await sendMail({
      to: member.user.email,
      subject: `New expense in "${groupName}"`,
      html: `
        <p>Hi ${member.user.name},</p>
        <p><strong>${paidBy.name}</strong> added a new expense in <strong>${groupName}</strong>:</p>
        <p style="font-size:18px"><strong>${expense.title}</strong> — $${expense.amount.toFixed(2)}</p>
        <p>Your share: <strong>$${expense.splits.find((s) => s.userId === member.userId)?.amountOwed?.toFixed(2) || '—'}</strong></p>
        <p>Log in to SplitEase to view details.</p>
      `,
    });
  }
}

async function notifySettlement({ fromUser, toUser, amount, groupName }) {
  await sendMail({
    to: toUser.email,
    subject: `Payment received in "${groupName}"`,
    html: `
      <p>Hi ${toUser.name},</p>
      <p><strong>${fromUser.name}</strong> recorded a payment to you in <strong>${groupName}</strong>:</p>
      <p style="font-size:18px"><strong>$${amount.toFixed(2)}</strong></p>
      <p>Log in to SplitEase to view your updated balance.</p>
    `,
  });
}

module.exports = { notifyExpenseAdded, notifySettlement };
