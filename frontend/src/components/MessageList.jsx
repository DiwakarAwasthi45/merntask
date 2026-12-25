
import { useEffect, useRef } from "react";

const MessageList = ({ messages = [], currentUser }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-5">
      {messages.length === 0 && (
        <div className="flex h-full items-center justify-center">
          <p className="text-sm text-slate-400">
            No messages yet. Start chatting!
          </p>
        </div>
      )}

      {messages.map((message) => {
        const senderId =
          typeof message.sender === "object"
            ? message.sender?._id
            : message.sender;

        const isOwnMessage =
          String(senderId) === String(currentUser?._id);

        return (
          <div
            key={message._id}
            className={`flex ${
              isOwnMessage ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
                isOwnMessage
                  ? "rounded-br-sm bg-blue-600 text-white"
                  : "rounded-bl-sm border bg-white text-slate-800"
              }`}
            >
              {!isOwnMessage && (
                <p className="mb-1 text-xs font-bold text-blue-600">
                  {message.sender?.name || "Unknown User"}
                </p>
              )}

              <p className="break-words text-sm">
                {message.content}
              </p>

              <p
                className={`mt-2 text-right text-[10px] ${
                  isOwnMessage ? "text-blue-100" : "text-slate-400"
                }`}
              >
                {message.createdAt &&
                  new Date(message.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
              </p>
            </div>
          </div>
        );
      })}

      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
