import React, { useState } from "react";
import { askQuestion } from "./api";

function Chat() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!question.trim()) return;

    const userMessage = { type: "user", text: question };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const data = await askQuestion(question);

      const botMessage = { type: "bot", text: data.answer };

      setMessages((prev) => [...prev, botMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { type: "bot", text: "⚠️ Error connecting to backend" }
      ]);
    }

    setQuestion("");
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: "600px", margin: "auto" }}>
      <div style={{ minHeight: "300px", marginBottom: "20px" }}>
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              textAlign: msg.type === "user" ? "right" : "left",
              marginBottom: "10px"
            }}
          >
            <span
              style={{
                background: msg.type === "user" ? "#007bff" : "#f1f1f1",
                color: msg.type === "user" ? "white" : "black",
                padding: "8px 12px",
                borderRadius: "12px",
                display: "inline-block"
              }}
            >
              {msg.text}
            </span>
          </div>
        ))}
      </div>

      <div>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask something..."
          style={{ width: "70%", padding: "8px" }}
        />
        <button
          onClick={handleSend}
          style={{ padding: "8px 12px", marginLeft: "10px" }}
        >
          Send
        </button>
      </div>

      {loading && <p>Generating response...</p>}
    </div>
  );
}

export default Chat;