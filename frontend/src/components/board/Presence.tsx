import { activeUsers } from "../../signals/presence";

export function Presence() {
  const users = activeUsers.value;
  if (users.length === 0) return null;

  return (
    <div class="flex items-center gap-1">
      <span class="text-xs text-surface-200/40 mr-1">Viewing:</span>
      <div class="flex -space-x-2">
        {users.slice(0, 5).map((user) => (
          <div
            key={user.id}
            title={user.display_name}
            class="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-medium border-2 border-surface-800"
          >
            {user.avatar ? (
              <img src={user.avatar} alt={user.display_name} class="w-full h-full rounded-full" />
            ) : (
              user.display_name.charAt(0).toUpperCase()
            )}
          </div>
        ))}
        {users.length > 5 && (
          <div class="w-7 h-7 rounded-full bg-surface-700 flex items-center justify-center text-white text-xs border-2 border-surface-800">
            +{users.length - 5}
          </div>
        )}
      </div>
    </div>
  );
}
