import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getExpenses, getCategoryBreakdown, createExpense, deleteExpense } from '../api/expenses';

export const useExpenses = (groupId) =>
  useQuery({ queryKey: ['expenses', groupId], queryFn: () => getExpenses(groupId), enabled: !!groupId });

export const useCategoryBreakdown = (groupId) =>
  useQuery({ queryKey: ['breakdown', groupId], queryFn: () => getCategoryBreakdown(groupId), enabled: !!groupId });

export const useCreateExpense = (groupId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => createExpense(groupId, data),
    onSuccess: () => {
      qc.invalidateQueries(['expenses', groupId]);
      qc.invalidateQueries(['balances', groupId]);
      qc.invalidateQueries(['dashboard']);
    },
  });
};

export const useDeleteExpense = (groupId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (expenseId) => deleteExpense(groupId, expenseId),
    onSuccess: () => {
      qc.invalidateQueries(['expenses', groupId]);
      qc.invalidateQueries(['balances', groupId]);
      qc.invalidateQueries(['dashboard']);
    },
  });
};
