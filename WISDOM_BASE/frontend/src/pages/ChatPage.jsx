import { useState } from "react";

export default function ChatPage() {

    const [question, setQuestion] = useState("");

    const [messages, setMessages] = useState([
        {
            role: "assistant",
            text: "Hello! What would you like to learn today?"
        }
    ]);

    async function sendMessage() {

        if (!question.trim()) return;

        const userMessage = {
            role: "user",
            text: question
        };

        setMessages(prev => [...prev, userMessage]);

        const currentQuestion = question;

        setQuestion("");

        try {

            const response = await fetch(
                "http://127.0.0.1:8000/chat",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        question: currentQuestion
                    })
                }
            );

            const data = await response.json();

            setMessages(prev => [
                ...prev,
                {
                    role: "assistant",
                    text: data.data.answer
                }
            ]);

        }

        catch {

            setMessages(prev => [
                ...prev,
                {
                    role: "assistant",
                    text: "Server error."
                }
            ]);

        }

    }

    return (

        <div style={{padding:40}}>

            <h1>Wisdom Base</h1>

            <div
                style={{
                    border:"1px solid #ddd",
                    height:500,
                    overflowY:"auto",
                    padding:20,
                    marginBottom:20
                }}
            >

                {messages.map((m,index)=>(

                    <div key={index}>

                        <b>
                            {m.role==="user" ? "You" : "AI"}
                        </b>

                        <p>{m.text}</p>

                    </div>

                ))}

            </div>

            <input

                value={question}

                onChange={(e)=>setQuestion(e.target.value)}

                placeholder="Ask anything..."

                style={{
                    width:"80%",
                    padding:12
                }}

            />

            <button

                onClick={sendMessage}

                style={{
                    padding:12,
                    marginLeft:10
                }}

            >
                Send
            </button>

        </div>

    );

}