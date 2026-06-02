export default function MemberList({ members }) {
  return (
    <div className="flex flex-wrap gap-2">
      {members.map((m) => (
        <span key={m.id} className="bg-indigo-50 text-indigo-700 text-sm px-3 py-1 rounded-full">
          {m.user.name}
        </span>
      ))}
    </div>
  );
}
