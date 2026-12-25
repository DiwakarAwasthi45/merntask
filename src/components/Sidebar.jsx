
import {
  Users,
  MessageCircle,
  LogOut,
  Circle,
} from "lucide-react";

const Sidebar = ({
  currentUser,
  users = [],
  totalUsers = 0,
  totalMessages = 0,
  onLogout,
}) => {
  return (
    <aside className="flex h-full w-full flex-col border-r bg-white">

      {/* Application Name */}
      <div className="border-b p-5">
        <h2 className="text-xl font-bold text-slate-800">
          Chat Dashboard
        </h2>
        <p className="text-xs text-slate-500">
          Manage conversations
        </p>
      </div>

      {/* Profile */}
      <div className="border-b p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
            {currentUser?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-slate-800">
              {currentUser?.name}
            </h3>

            <p className="truncate text-xs text-slate-500">
              {currentUser?.email}
            </p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 border-b p-4">
        <div className="rounded-xl bg-blue-50 p-3">
          <Users className="mb-2 text-blue-600" size={20} />
          <h3 className="text-xl font-bold">{totalUsers}</h3>
          <p className="text-xs text-slate-500">Total Users</p>
        </div>

        <div className="rounded-xl bg-purple-50 p-3">
          <MessageCircle className="mb-2 text-purple-600" size={20} />
          <h3 className="text-xl font-bold">{totalMessages}</h3>
          <p className="text-xs text-slate-500">Messages</p>
        </div>
      </div>

      {/* Users */}
      <div className="flex-1 overflow-y-auto p-4">
        <h3 className="mb-4 text-sm font-bold text-slate-700">
          All Users ({users.length})
        </h3>

        <div className="space-y-4">
          {users.map((item) => (
            <div key={item._id} className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-700">
                {item.name?.charAt(0)?.toUpperCase() || "U"}

                <Circle
                  size={11}
                  className="absolute bottom-0 right-0"
                  fill={item.isOnline ? "#22c55e" : "#94a3b8"}
                  color="white"
                />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {item.name}
                  {item._id === currentUser?._id && " (You)"}
                </p>

                <p className="text-xs text-slate-400">
                  {item.isOnline ? "Online" : "Offline"}
                </p>
              </div>
            </div>
          ))}

          {users.length === 0 && (
            <p className="text-sm text-slate-400">
              No users available
            </p>
          )}
        </div>
      </div>

      {/* Logout */}
      <div className="border-t p-4">
        <button
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-3 font-medium text-red-600 hover:bg-red-100"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
