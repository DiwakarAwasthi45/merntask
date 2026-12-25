
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import socket from "../services/socket";
import { useAuth } from "../context/AuthContext";

const Chat = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const currentUserId = user?._id || user?.id;

  // Get sender ID
  const getSenderId = (msg) => {
    if (typeof msg.sender === "object") {
      return msg.sender?._id || msg.sender?.id;
    }

    return msg.sender || msg.senderId;
  };

  // Get sender name
  const getSenderName = (msg) => {
    if (typeof msg.sender === "object") {
      return msg.sender?.name || "Unknown User";
    }

    return msg.senderName || "Unknown User";
  };

  // Generate avatar initials
  const getInitials = (name = "User") => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  // Format time
  const formatTime = (date) => {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Add message without duplicates
  const addMessage = (newMessage) => {
    if (!newMessage) return;

    setMessages((previous) => {
      if (
        newMessage._id &&
        previous.some((item) => item._id === newMessage._id)
      ) {
        return previous;
      }

      return [...previous, newMessage];
    });
  };

  // Load real messages and users
  useEffect(() => {
    let active = true;

    const fetchChatData = async () => {
      setLoading(true);
      setError("");

      try {
        const results = await Promise.allSettled([
          api.get("/chats/messages"),
          api.get("/users"),
        ]);

        if (!active) return;

        const messagesResult = results[0];
        const usersResult = results[1];

        if (messagesResult.status === "fulfilled") {
          const data = messagesResult.value.data;
          setMessages(data.messages || []);
        } else {
          setError(
            messagesResult.reason?.response?.data?.message ||
              "Unable to load messages."
          );
        }

        if (usersResult.status === "fulfilled") {
          const data = usersResult.value.data;
          setUsers(data.users || []);
        } else {
          console.error("Users loading error:", usersResult.reason);
        }
      } catch (err) {
        if (active) {
          setError("Unable to load chat data.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchChatData();

    return () => {
      active = false;
    };
  }, []);

  // Socket.IO live connection
  useEffect(() => {
    if (!user) return;

    socket.auth = {
      token: localStorage.getItem("token"),
    };

    const handleConnect = () => {
      setConnected(true);
      setError("");
      console.log("Connected to chat:", socket.id);
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleConnectError = (err) => {
      console.error("Socket connection error:", err.message);
      setConnected(false);
      setError("Chat connection failed. Please refresh.");
    };

    // Receive new messages
    const handleMessageReceive = (newMessage) => {
      addMessage(newMessage);
    };

    // User joins
    const handleUserJoined = (joinedUser) => {
      const userId =
        joinedUser.userId || joinedUser._id || joinedUser.id;

      if (!userId) return;

      setUsers((previous) => {
        const exists = previous.some(
          (item) => String(item._id) === String(userId)
        );

        if (exists) {
          return previous.map((item) =>
            String(item._id) === String(userId)
              ? { ...item, isOnline: true }
              : item
          );
        }

        return [
          ...previous,
          {
            _id: userId,
            name: joinedUser.name || "New User",
            isOnline: true,
          },
        ];
      });
    };

    // User leaves
    const handleUserLeft = (leftUser) => {
      const userId =
        leftUser.userId || leftUser._id || leftUser.id;

      if (!userId) return;

      setUsers((previous) =>
        previous.map((item) =>
          String(item._id) === String(userId)
            ? { ...item, isOnline: false }
            : item
        )
      );
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("message:receive", handleMessageReceive);
    socket.on("user:joined", handleUserJoined);
    socket.on("user:left", handleUserLeft);

    socket.connect();

    if (socket.connected) {
      setConnected(true);
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("message:receive", handleMessageReceive);
      socket.off("user:joined", handleUserJoined);
      socket.off("user:left", handleUserLeft);

      socket.disconnect();
    };
  }, [user?._id, user?.id]);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Send message
  const handleSendMessage = (e) => {
    e.preventDefault();

    const content = message.trim();

    if (!content || !connected || sending) return;

    setSending(true);
    setError("");

    socket.emit(
      "message:send",
      { content },
      (response) => {
        setSending(false);

        if (response?.success === false) {
          setError(response.message || "Message sending failed.");
          return;
        }

        if (response?.message) {
          addMessage(response.message);
        }

        setMessage("");
        inputRef.current?.focus();
      }
    );
  };

  // Logout
  const handleLogout = () => {
    socket.disconnect();
    logout();
    navigate("/login", { replace: true });
  };

  const onlineUsers = users.filter(
    (item) => item.isOnline
  ).length;

  const isOwnMessage = (msg) =>
    String(getSenderId(msg)) === String(currentUserId);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100">

      {/* Sidebar */}
      <aside className="hidden w-80 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">

        {/* Logo */}
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-2xl font-bold text-white">
            C
          </div>

          <div>
            <h1 className="text-lg font-bold text-slate-900">
               Chat
            </h1>
            <p className="text-xs text-slate-400">
              Connect with everyone
            </p>
          </div>
        </div>

        {/* Current User */}
        <div className="border-b border-slate-100 p-5">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
              {getInitials(user?.name)}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold text-slate-800">
                {user?.name}
              </h3>
              <p className="text-xs text-green-600">
                {connected ? "Active now" : "Connecting..."}
              </p>
            </div>

            <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
          </div>
        </div>

        {/* Community */}
        <div className="flex items-center justify-between px-5 pb-3 pt-5">
          <h2 className="text-sm font-bold text-slate-800">
            Community
          </h2>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
            {users.length} Members
          </span>
        </div>

        <div className="flex items-center justify-between px-5 pb-3">
          <span className="text-xs font-medium text-slate-400">
            ONLINE MEMBERS
          </span>

          <span className="text-xs font-semibold text-green-600">
            {onlineUsers} Online
          </span>
        </div>

        {/* Members */}
        <div className="flex-1 overflow-y-auto px-3 pb-4">
          {users.map((item) => (
            <div
              key={item._id}
              className="mb-1 flex items-center gap-3 rounded-xl p-3 transition hover:bg-slate-50"
            >
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                {getInitials(item.name)}

                <span
                  className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                    item.isOnline
                      ? "bg-green-500"
                      : "bg-slate-300"
                  }`}
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-700">
                  {item.name}
                  {String(item._id) === String(currentUserId)
                    ? " (You)"
                    : ""}
                </p>

                <p className="text-xs text-slate-400">
                  {item.isOnline ? "Online" : "Offline"}
                </p>
              </div>
            </div>
          ))}

          {!users.length && (
            <p className="p-5 text-center text-sm text-slate-400">
              No members available.
            </p>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="border-t border-slate-100 p-4">
          <button
            onClick={handleLogout}
            className="w-full rounded-xl border border-red-100 px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Chat */}
      <main className="flex min-w-0 flex-1 flex-col">

        {/* Header */}
        <header className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-8">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-xl">
              💬
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                General Chat
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                {onlineUsers} members online
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-slate-50 px-3 py-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  connected ? "bg-green-500" : "bg-red-500"
                }`}
              />

              <span className="text-xs font-medium text-slate-600">
                {connected ? "Live" : "Offline"}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 md:hidden"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Chat Messages */}
        <section className="flex-1 overflow-y-auto bg-slate-50 px-4 py-6 md:px-8">

          <div className="mx-auto max-w-4xl">

            {/* Welcome */}
            <div className="mb-8 text-center">
              <span className="inline-block rounded-full bg-blue-50 px-4 py-2 text-xs font-medium text-blue-600">
                Welcome to  Chat
              </span>
            </div>

            {loading ? (
              <div className="py-20 text-center">
                <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                <p className="text-sm text-slate-400">
                  Loading conversations...
                </p>
              </div>
            ) : messages.length === 0 ? (
              <div className="py-24 text-center">
                <div className="mb-4 text-5xl">💬</div>
                <h3 className="font-bold text-slate-700">
                  No messages yet
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Send the first message and start chatting!
                </p>
              </div>
            ) : (
              <div className="space-y-6">

                {messages.map((msg, index) => {
                  const own = isOwnMessage(msg);
                  const senderName = getSenderName(msg);

                  return (
                    <div
                      key={msg._id || index}
                      className={`flex items-end gap-3 ${
                        own ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!own && (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                          {getInitials(senderName)}
                        </div>
                      )}

                      <div
                        className={`flex max-w-[85%] flex-col ${
                          own ? "items-end" : "items-start"
                        }`}
                      >
                        {!own && (
                          <p className="mb-1 ml-1 text-xs font-semibold text-slate-500">
                            {senderName}
                          </p>
                        )}

                        <div
                          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                            own
                              ? "rounded-br-sm bg-blue-600 text-white"
                              : "rounded-bl-sm border border-slate-200 bg-white text-slate-700"
                          }`}
                        >
                          <p className="break-words whitespace-pre-wrap">
                            {msg.content}
                          </p>
                        </div>

                        <div className="mt-1 flex items-center gap-2 px-1">
                          <span className="text-[11px] text-slate-400">
                            {formatTime(msg.createdAt)}
                          </span>

                          {own && (
                            <span className="text-[11px] text-blue-500">
                              Sent
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div ref={bottomRef} />
              </div>
            )}
          </div>
        </section>

        {/* Error Message */}
        {error && (
          <div className="mx-4 mb-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
            <button
              onClick={() => setError("")}
              className="float-right font-bold"
            >
              ×
            </button>
          </div>
        )}

        {/* Message Input */}
        <footer className="shrink-0 border-t border-slate-200 bg-white p-4 md:px-8 md:py-5">

          <form
            onSubmit={handleSendMessage}
            className="mx-auto flex max-w-4xl items-center gap-3"
          >
            <div className="flex min-w-0 flex-1 items-center rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">

              <input
                ref={inputRef}
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  connected
                    ? "Write your message..."
                    : "Connecting to chat..."
                }
                disabled={!connected || sending}
                className="w-full bg-transparent py-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
              />

              <span className="text-lg text-slate-400">
                ✎
              </span>
            </div>

            <button
              type="submit"
              disabled={!connected || !message.trim() || sending}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending ? "Sending..." : "Send"}
              <span>➤</span>
            </button>
          </form>

          <p className="mt-3 text-center text-[11px] text-slate-400">
            Messages are shared with everyone in the community.
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Chat;
