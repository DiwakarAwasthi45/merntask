
import { MessageCircle } from "lucide-react";

import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

const ChatWindow = ({
  messages,
  currentUser,
  onSend,
  connected,
}) => {
  return (
    <section className="flex h-full min-w-0 flex-1 flex-col">

      {/* Chat Header */}
      <header className="flex items-center justify-between border-b bg-white px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <MessageCircle size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Global Chat Room
            </h2>

            <p className="text-xs text-slate-500">
              Everyone can join the conversation
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              connected ? "bg-green-500" : "bg-red-500"
            }`}
          />

          <span className="text-xs text-slate-500">
            {connected ? "Connected" : "Disconnected"}
          </span>
        </div>
      </header>

      {/* Messages */}
      <MessageList
        messages={messages}
        currentUser={currentUser}
      />

      {/* Message Input */}
      <MessageInput
        onSend={onSend}
        disabled={!connected}
      />
    </section>
  );
};

export default ChatWindow;
