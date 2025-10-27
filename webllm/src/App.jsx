import { useEffect, useState } from 'react';
import './App.scss';
import * as webllm from "@mlc-ai/web-llm";

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [engine, setEngine] = useState(null);

  useEffect(() => {
    const selectedModel = "RedPajama-INCITE-Chat-3B-v1-q4f16_1-MLC";
    webllm.CreateMLCEngine(selectedModel, {
      initProgressCallback: (progress) => {
        console.log("Model Initialization Progress:", progress);
      },
    })
      .then((engineInstance) => {
        setEngine(engineInstance);
        setMessages([
          { role: "assistant", content: "👋 Hello! How can I help you today?" },
        ]);
      })
      .catch((error) => {
        console.error("Error initializing engine:", error);
      });
  }, []);

  const sendMessageToLlm = async () => {
    if (!input.trim() || !engine) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: input }
    ];
    setMessages(updatedMessages);
    setInput("");

    try {
      const response = await engine.chat.completions.create({
        messages: updatedMessages.filter(msg => msg.role !== "system"),
      });

      const assistantReply = response.choices?.[0]?.message?.content || "⚠️ Sorry, I couldn't understand.";

      setMessages(prevMessages => [
        ...prevMessages,
        { role: "assistant", content: assistantReply }
      ]);
    } catch (error) {
      console.error("LLM Error:", error);
      setMessages(prevMessages => [
        ...prevMessages,
        { role: "assistant", content: "⚠️ Error: Couldn't get response." }
      ]);
    }
  };

  return (
    <main>
      <section className="conversation-area">
        <div className="messages">
          {messages.map((message, index) => (
            <div key={index} className={`message ${message.role}`}>
              {message.content}
            </div>
          ))}
        </div>

        <div className="input_area">
          <input
            type="text"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessageToLlm()}
          />
          <button onClick={sendMessageToLlm}>Send</button>
        </div>
      </section>
    </main>
  );
}

export default App;