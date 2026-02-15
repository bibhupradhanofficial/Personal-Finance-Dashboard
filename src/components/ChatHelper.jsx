import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Settings, Loader2, Minimize2, Sparkles } from 'lucide-react';

const ChatHelper = ({ data }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Hello! I can help you analyze your financial data. Ask me anything about your subscriptions, income, or expenses.' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    // Changed localStorage key to separate from OpenAI key
    const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
    const [showSettings, setShowSettings] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSaveApiKey = (key) => {
        setApiKey(key);
        localStorage.setItem('gemini_api_key', key);
        setShowSettings(false);
    };

    const handleSendMessage = async () => {
        if (!inputValue.trim()) return;
        if (!apiKey) {
            setMessages(prev => [...prev, { role: 'assistant', content: 'Please set your Gemini API key in the settings to use the chat functionality.' }]);
            setShowSettings(true);
            return;
        }

        const newUserMessage = { role: 'user', content: inputValue };
        // Optimistically add user message
        setMessages(prev => [...prev, newUserMessage]);
        setInputValue('');
        setIsLoading(true);

        try {
            // Prepare context from data
            const context = `
Current Financial Data:
- Subscriptions: ${JSON.stringify(data.subscriptions)}
- Income: ${JSON.stringify(data.income)}
- Expenses: ${JSON.stringify(data.expenses)}

You are a financial assistant for a Personal Expense Tracker app.
User is asking about this data. Be helpful, concise, and analytical. Use the data provided to answer questions.
      `;

            // Prepare history for Gemini
            // Gemini requires alternating user/model turns and cannot start with 'model'
            // We filter out the initial greeting if it's the first message
            const validHistory = messages.filter(m => m.role !== 'system');
            let apiHistory = [];

            // If the first message is from assistant (our default greeting), skip it for the API call
            // to avoid "role must be user" error at start of conversation
            if (validHistory.length > 0 && validHistory[0].role === 'assistant') {
                apiHistory = validHistory.slice(1);
            } else {
                apiHistory = validHistory;
            }

            // Map to Gemini format
            const contents = apiHistory.map(m => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }]
            }));

            // Add the current user message
            contents.push({
                role: 'user',
                parts: [{ text: newUserMessage.content }]
            });

            // Using Gemini 1.5 Flash for speed and efficiency
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    system_instruction: {
                        parts: [{ text: context }]
                    },
                    contents: contents
                })
            });

            const json = await response.json();

            if (json.error) {
                throw new Error(json.error.message);
            }

            const responseText = json.candidates?.[0]?.content?.parts?.[0]?.text;

            if (!responseText) {
                throw new Error("No response generated from Gemini.");
            }

            const assistantMessage = { role: 'assistant', content: responseText };
            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${error.message}. Please check your API key.` }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <>
            {/* Launcher Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed bottom-6 right-6 p-4 rounded-full shadow-lg transition-all duration-300 z-50 ${isOpen
                        ? 'bg-brand-surface border border-white/10 text-white rotate-90'
                        : 'bg-brand-primary text-black hover:scale-110'
                    }`}
            >
                {isOpen ? <X size={24} /> : <Sparkles size={28} className="fill-current" />}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 w-96 max-w-[calc(100vw-3rem)] h-[500px] max-h-[calc(100vh-8rem)] bg-brand-surface border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-10 fade-in duration-300">

                    {/* Header */}
                    <div className="p-4 border-b border-white/5 bg-brand-surface-highlight flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary">
                                <Sparkles size={18} />
                            </div>
                            <div>
                                <h3 className="font-bold text-white text-sm">Finance Assistant</h3>
                                <p className="text-xs text-brand-text-secondary">Powered by Google Gemini</p>
                            </div>
                        </div>
                        <div className="flex gap-1">
                            <button
                                onClick={() => setShowSettings(!showSettings)}
                                className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
                                title="Settings"
                            >
                                <Settings size={18} />
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors"
                            >
                                <Minimize2 size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Settings Overlay */}
                    {showSettings ? (
                        <div className="flex-1 p-6 flex flex-col justify-center bg-brand-surface z-10">
                            <h4 className="text-lg font-bold text-white mb-2">Configuration</h4>
                            <p className="text-sm text-gray-400 mb-4">
                                To chat with your data, you need to provide your own Google Gemini API Key. It is stored locally in your browser.
                            </p>
                            <label className="text-xs font-semibold text-gray-500 uppercase mb-1">Gemini API Key</label>
                            <input
                                type="password"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="AIza..."
                                className="input-field mb-4"
                            />
                            <div className="flex justify-end gap-2">
                                <button
                                    onClick={() => setShowSettings(false)}
                                    className="px-4 py-2 text-sm text-gray-400 hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleSaveApiKey(apiKey)}
                                    className="btn-primary text-sm py-2"
                                >
                                    Save Key
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Messages Area */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-800">
                                {messages.map((msg, idx) => (
                                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div
                                            className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                                                    ? 'bg-brand-primary text-black rounded-tr-sm'
                                                    : 'bg-white/10 text-white rounded-tl-sm'
                                                }`}
                                        >
                                            {msg.content}
                                        </div>
                                    </div>
                                ))}
                                {isLoading && (
                                    <div className="flex justify-start">
                                        <div className="bg-white/10 p-3 rounded-2xl rounded-tl-sm text-white">
                                            <Loader2 size={16} className="animate-spin" />
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Area */}
                            <div className="p-3 border-t border-white/5 bg-brand-surface-highlight">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Ask Gemini about your finances..."
                                        className="flex-1 bg-brand-surface border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-brand-primary/50 placeholder:text-gray-600"
                                        disabled={isLoading}
                                    />
                                    <button
                                        onClick={handleSendMessage}
                                        disabled={isLoading || !inputValue.trim()}
                                        className="p-2 bg-brand-primary rounded-xl text-black hover:bg-brand-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <Send size={18} />
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}
        </>
    );
};

export default ChatHelper;
