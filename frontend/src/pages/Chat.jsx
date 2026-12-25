
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import socket from "../services/socket";
import { useAuth } from "../context/AuthContext";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ChatWindow from "../components/ChatWindow";

const Chat = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);

  const [totalUsers, setTotalUsers] = useState(0);
  const [totalMessages, setTotalMessages] = useState(0);

  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");

  // Fetch initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          messagesRes,
          usersRes,
          usersCountRes,
          messagesCountRes,
        ] = await Promise.all([
          api.get("/chats/messages"),
          api.get("/users"),
          api.get("/users/count"),
          api.get("/chats/count"),
        ]);

        const initialMessages =
          messagesRes.data.messages || [];

        const initialUsers =
          usersRes.data.users || [];

        setMessages(initialMessages);
        setUsers(initialUsers);

        setTotalUsers(
          usersCountRes.data.totalUsers ??
          usersCountRes.data.count ??
          0
        );

        setTotalMessages(
          messagesCountRes.data.totalMessages ??
          messagesCountRes.data.count ??
          initialMessages.length
        );
      } catch (err) {
        console.error("Data loading error:", err);

        setError(
          err.response?.data?.message ||
          "Failed to load chat data."
        );
      }
    };

    loadData();
  }, []);

  // Socket connection
  useEffect(() => {
    if (!user) return;

    socket.auth = {
      token: localStorage.getItem("token"),
    };

    const handleConnect = () => {
      console.log("Socket connected:", socket.id);
      setConnected(true);
      setError("");
    };

    const handleDisconnect = () => {
      console.log("Socket disconnected");
      setConnected(false);
    };

    const handleConnectError = (err) => {
      console.error("Socket error:", err.message);
      setConnected(false);
      setError("Chat server connection failed.");
    };

    // Receive messages
    const handleMessageReceive = (message) => {
      setMessages((previous) => {
        if (previous.some((item) => item._id === message._id)) {
          return previous;
        }

        return [...previous, message];
      });

      setTotalMessages((previous) => previous + 1);
    };

    // User joined
    const handleUserJoined = (joinedUser) => {
      setUsers((previous) => {
        const exists = previous.some(
          (item) => item._id === joinedUser.userId
        );

        if (exists) {
          return previous.map((item) =>
            item._id === joinedUser.userId
              ? { ...item, isOnline: true }
              : item
          );
        }

        return [
          ...previous,
          {
            _id: joinedUser.userId,
            name: joinedUser.name,
            isOnline: true,
          },
        ];
      });
    };

    // User left
    const handleUserLeft = (leftUser) => {
      setUsers((previous) =>
        previous.map((item) =>
          item._id === leftUser.userId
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

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("message:receive", handleMessageReceive);
      socket.off("user:joined", handleUserJoined);
      socket.off("user:left", handleUserLeft);

      socket.disconnect();
    };
  }, [user]);

  // Send message
  const handleSendMessage = (content) => {
    if (!socket.connected) {
      setError("Please wait for the chat connection.");
      return;
    }

    setError("");

    socket.emit(
      "message:send",
      { content },
      (response) => {
        if (response?.success === false) {
          setError(
            response.message || "Message sending failed."
          );
        }
      }
    );
  };

  // Logout
  const handleLogout = () => {
    socket.disconnect();
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="flex h-screen flex-col overflow-hidden bg-slate-100">

      {/* Navbar */}
      <Navbar
        currentUser={user}
        connected={connected}
      />

      <div className="mx-auto flex w-full max-w-[1600px] min-h-0 flex-1 bg-white shadow-xl">

        {/* Sidebar */}
        <div className="hidden w-80 shrink-0 md:block">
          <Sidebar
            currentUser={user}
            users={users}
            totalUsers={totalUsers}
            totalMessages={totalMessages}
            onLogout={handleLogout}
          />
        </div>

        {/* Chat Window */}
        <ChatWindow
          messages={messages}
          currentUser={user}
          onSend={handleSendMessage}
          connected={connected}
        />

      </div>

      {/* Error message */}
      {error && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-red-600 px-5 py-3 text-sm text-white shadow-lg">
          {error}

          <button
            onClick={() => setError("")}
            className="ml-4 font-bold"
          >
            ×
          </button>
        </div>
      )}

    </main>
  );
};

export default Chat;
