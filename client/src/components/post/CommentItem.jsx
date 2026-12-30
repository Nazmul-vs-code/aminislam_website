export default function CommentItem({ item, user, lang, onEdit, onDelete }) {
  const canManage = user?.id === item.user_id || user?.role === "admin";
  return (
    <div className="border-b pb-4">
      <p className="font-medium">{item.name}</p>
      <p className="mt-1">{item.content}</p>
      {canManage && (
        <div className="flex gap-4 mt-2">
          {user?.id === item.user_id && (
            <button onClick={() => onEdit(item)} className="text-sm text-gray-600">
              {lang === "en" ? "Edit" : "সম্পাদনা"}
            </button>
          )}
          <button onClick={() => onDelete(item.id)} className="text-sm text-red-600">
            {lang === "en" ? "Delete" : "মুছুন"}
          </button>
        </div>
      )}
    </div>
  );
}
