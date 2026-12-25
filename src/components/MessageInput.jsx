
import { useState } from "react";
import { Send } from "lucide-react";

const MessageInput = ({ onSend, disabled = false }) => {
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || disabled) return;

    onSend(trimmedMessage);
    setMessage("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-3 border-t bg-white p-4"
    >
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type your message..."
        maxLength={2000}
        disabled={disabled}
        className="flex-1 rounded-full border border-slate-300 px-5 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
      />

      <button
        type="submit"
        disabled={disabled || !message.trim()}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        <Send size={19} />
      </button>
    </form>
  );
};

export default MessageInput;
