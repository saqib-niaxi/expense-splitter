import { getCategoryMeta } from './categories';

export function exportExpensesToCsv(expenses, groupName) {
  const headers = ['Date', 'Description', 'Category', 'Amount', 'Paid By', 'Split Type'];
  const rows = expenses.map((e) => [
    new Date(e.createdAt).toLocaleDateString(),
    `"${e.title.replace(/"/g, '""')}"`,
    getCategoryMeta(e.category || 'OTHER').label,
    e.amount.toFixed(2),
    e.paidBy.name,
    e.splitType,
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${groupName.replace(/\s+/g, '_')}_expenses.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
