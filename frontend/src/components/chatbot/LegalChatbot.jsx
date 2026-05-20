import React, { useState, useRef, useEffect } from "react";
import api from "../../api/api.js";

export default function LegalChatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: "assistant",
            content:
                "Hello! I'm your legal assistant. I can help you with queries related to the Indian Penal Code (IPC) and other legal matters. How can I assist you today?",
        },
    ]);
    const [inputMessage, setInputMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    // ✅ FIXED VERSION
    const sendMessage = async () => {
        if (!inputMessage.trim() || isLoading) return;

        const userMessage = {
            role: "user",
            content: inputMessage.trim(),
        };

        // show user message
        setMessages((prev) => [...prev, userMessage]);
        setInputMessage("");
        setIsLoading(true);

        try {
            const response = await api.post("/chatbot/query", {
                message: userMessage.content,
                context: "IPC", // backend will just ignore extra fields
            });

            const data = response?.data;
            let botText =
                "I'm sorry, I couldn't understand the server response. Please try again.";

            // ✅ handle different possible shapes safely
            if (data) {
                if (typeof data === "string") {
                    botText = data;
                } else if (typeof data.reply === "string") {
                    // our Spring backend: { reply: "..." }
                    botText = data.reply;
                } else if (typeof data.response === "string") {
                    // fallback if backend uses `response`
                    botText = data.response;
                } else if (typeof data.error === "string") {
                    // explicit error from backend
                    botText = data.error;
                }
            }

            const assistantMessage = {
                role: "assistant",
                content: botText,
            };
            setMessages((prev) => [...prev, assistantMessage]);
        } catch (error) {
            console.error("Error sending message:", error);
            let errorMsg =
                "I'm sorry, I encountered an error. Please try again later or contact support.";

            if (error.response) {
                if (error.response.status === 503) {
                    errorMsg =
                        "The AI service is currently unavailable. Please ensure the OpenAI/OpenRouter API key is configured in the backend.";
                } else if (error.response.data?.error) {
                    errorMsg = error.response.data.error;
                } else if (typeof error.response.data === "string") {
                    errorMsg = error.response.data;
                }
            } else if (error.message) {
                errorMsg = `Error: ${error.message}`;
            }

            const errorMessage = {
                role: "assistant",
                content: errorMsg,
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const clearChat = () => {
        setMessages([
            {
                role: "assistant",
                content:
                    "Hello! I'm your legal assistant. I can help you with queries related to the Indian Penal Code (IPC) and other legal matters. How can I assist you today?",
            },
        ]);
    };

    return (
        <>
            {/* Chatbot Toggle Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    style={{
                        position: "fixed",
                        bottom: "30px",
                        right: "30px",
                        width: "60px",
                        height: "60px",
                        borderRadius: "50%",
                        backgroundColor: "#1a237e",
                        color: "white",
                        border: "none",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                        cursor: "pointer",
                        zIndex: 1000,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "24px",
                        transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.1)";
                        e.currentTarget.style.boxShadow =
                            "0 6px 25px rgba(0,0,0,0.4)";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                        e.currentTarget.style.boxShadow =
                            "0 4px 20px rgba(0,0,0,0.3)";
                    }}
                >
                    <i className="fas fa-robot"></i>
                </button>
            )}

            {/* Chatbot Window */}
            {isOpen && (
                <div
                    style={{
                        position: "fixed",
                        bottom: "30px",
                        right: "30px",
                        width: "400px",
                        height: "600px",
                        backgroundColor: "white",
                        borderRadius: "20px",
                        boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
                        display: "flex",
                        flexDirection: "column",
                        zIndex: 1001,
                        overflow: "hidden",
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            backgroundColor: "#1a237e",
                            color: "white",
                            padding: "20px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            borderTopLeftRadius: "20px",
                            borderTopRightRadius: "20px",
                        }}
                    >
                        <div>
                            <h6
                                className="mb-0"
                                style={{ fontWeight: "600" }}
                            >
                                <i className="fas fa-robot me-2"></i>
                                Legal AI Assistant
                            </h6>
                            <small style={{ opacity: 0.9 }}>
                                IPC & Legal Queries
                            </small>
                        </div>
                        <div style={{ display: "flex", gap: "10px" }}>
                            <button
                                onClick={clearChat}
                                style={{
                                    background: "rgba(255,255,255,0.2)",
                                    border: "none",
                                    color: "white",
                                    borderRadius: "8px",
                                    padding: "5px 10px",
                                    cursor: "pointer",
                                    fontSize: "12px",
                                }}
                                title="Clear Chat"
                            >
                                <i className="fas fa-trash"></i>
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                style={{
                                    background: "rgba(255,255,255,0.2)",
                                    border: "none",
                                    color: "white",
                                    borderRadius: "8px",
                                    padding: "5px 10px",
                                    cursor: "pointer",
                                }}
                            >
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div
                        style={{
                            flex: 1,
                            overflowY: "auto",
                            padding: "20px",
                            backgroundColor: "#f5f5f5",
                        }}
                    >
                        {messages.map((message, index) => (
                            <div
                                key={index}
                                style={{
                                    display: "flex",
                                    justifyContent:
                                        message.role === "user"
                                            ? "flex-end"
                                            : "flex-start",
                                    marginBottom: "15px",
                                }}
                            >
                                <div
                                    style={{
                                        maxWidth: "75%",
                                        padding: "12px 16px",
                                        borderRadius: "18px",
                                        backgroundColor:
                                            message.role === "user"
                                                ? "#1a237e"
                                                : "#e0e0e0",
                                        color:
                                            message.role === "user"
                                                ? "white"
                                                : "#333",
                                        wordWrap: "break-word",
                                        lineHeight: "1.5",
                                    }}
                                >
                                    {message.content}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "flex-start",
                                    marginBottom: "15px",
                                }}
                            >
                                <div
                                    style={{
                                        padding: "12px 16px",
                                        borderRadius: "18px",
                                        backgroundColor: "#e0e0e0",
                                        color: "#333",
                                    }}
                                >
                                    <i className="fas fa-spinner fa-spin me-2"></i>
                                    Thinking...
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div
                        style={{
                            padding: "15px",
                            backgroundColor: "white",
                            borderTop: "1px solid #e0e0e0",
                            display: "flex",
                            gap: "10px",
                        }}
                    >
                        <input
                            ref={inputRef}
                            type="text"
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Ask about IPC or legal matters..."
                            disabled={isLoading}
                            style={{
                                flex: 1,
                                padding: "12px 16px",
                                border: "1px solid #e0e0e0",
                                borderRadius: "25px",
                                outline: "none",
                                fontSize: "14px",
                            }}
                        />
                        <button
                            onClick={sendMessage}
                            disabled={isLoading || !inputMessage.trim()}
                            style={{
                                backgroundColor: "#1a237e",
                                color: "white",
                                border: "none",
                                borderRadius: "50%",
                                width: "45px",
                                height: "45px",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                opacity:
                                    isLoading || !inputMessage.trim()
                                        ? 0.5
                                        : 1,
                            }}
                        >
                            <i className="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
