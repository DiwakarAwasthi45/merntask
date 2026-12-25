
import {
  MessageCircle,
  Wifi,
  WifiOff,
} from "lucide-react";

const Navbar = ({ currentUser, connected }) => {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
          <MessageCircle size={23} />
        </div>

        <div>
          <h1 className="text-lg font-bold text-slate-800">
             Chat
          </h1>

          <p className="text-xs text-slate-500">
            Real-time messaging
          </p>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2">
          {connected ? (
            <>
              <Wifi size={17} className="text-green-500" />
              <span className="text-sm text-green-600">
                Connected
              </span>
            </>
          ) : (
            <>
              <WifiOff size={17} className="text-red-500" />
              <span className="text-sm text-red-500">
                Disconnected
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 border-l pl-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
            {currentUser?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {currentUser?.name || "User"}
            </p>

            <p className="text-xs text-slate-500">
              {currentUser?.role || "Member"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
