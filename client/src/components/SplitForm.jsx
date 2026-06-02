export default function SplitForm({ splitType, setSplitType, members, splits, setSplits, totalAmount }) {
  const handleCustomChange = (userId, value) => {
    setSplits((prev) => prev.map((s) => (s.userId === userId ? { ...s, amountOwed: parseFloat(value) || 0 } : s)));
  };

  const customTotal = splits.reduce((sum, s) => sum + (s.amountOwed || 0), 0);
  const diff = Math.abs(customTotal - totalAmount);

  return (
    <div>
      <div className="flex gap-4 mb-4">
        {['EQUAL', 'CUSTOM'].map((type) => (
          <label key={type} className="flex items-center gap-2 cursor-pointer">
            <input type="radio" value={type} checked={splitType === type} onChange={() => setSplitType(type)} />
            <span className="text-sm font-medium">{type === 'EQUAL' ? 'Split Equally' : 'Custom Split'}</span>
          </label>
        ))}
      </div>

      {splitType === 'CUSTOM' && (
        <div className="space-y-2">
          {members.map((m) => {
            const split = splits.find((s) => s.userId === m.user.id);
            return (
              <div key={m.user.id} className="flex items-center justify-between gap-3">
                <span className="text-sm text-gray-700 w-32">{m.user.name}</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={split?.amountOwed || ''}
                  onChange={(e) => handleCustomChange(m.user.id, e.target.value)}
                  className="border border-gray-300 rounded px-3 py-1.5 text-sm w-28 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  placeholder="0.00"
                />
              </div>
            );
          })}
          <p className={`text-xs mt-1 ${diff > 0.01 ? 'text-red-500' : 'text-green-600'}`}>
            Total: ${customTotal.toFixed(2)} / ${totalAmount.toFixed(2)}
            {diff > 0.01 ? ' — must equal total amount' : ' ✓'}
          </p>
        </div>
      )}
    </div>
  );
}
