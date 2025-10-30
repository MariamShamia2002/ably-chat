'use client';

import { useEffect, useRef, useState } from 'react';
import { getAbly } from '@/lib/ably';

export default function ChatPage() {
  const [status, setStatus] = useState('connecting');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [name, setName] = useState('');
  const scrollerRef = useRef(null);
  const channelName = 'public:chat';

  const addMessage = (msg) =>
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });

  useEffect(() => {
    try {
      const saved = localStorage.getItem('chat:name');
      if (saved) setName(saved);
      else {
        const generated = `User-${Math.random().toString(36).slice(2, 6)}`;
        setName(generated);
        localStorage.setItem('chat:name', generated);
      }
    } catch {}
  }, []);

  useEffect(() => {
    let client, channel, listener;
    (async () => {
      try {
        client = await getAbly();
        setStatus(client.connection.state);
        channel = client.channels.get(channelName);
        listener = (msg) => addMessage(msg);
        channel.subscribe('message', listener);

        const history = await channel.history({ limit: 25 });
        const items = history.items.filter(Boolean).reverse();
        if (items.length) setMessages((prev) => [...items, ...prev]);
      } catch (err) {
        console.error(err);
        setStatus('failed');
      }
    })();
    return () => {
      try {
        if (listener) channel.unsubscribe('message', listener);
        if (client && channel) client.channels.release(channelName);
      } catch {}
    };
  }, []);

  useEffect(() => {
    if (scrollerRef.current)
      scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
  }, [messages.length]);

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    try {
      const client = await getAbly();
      const channel = client.channels.get(channelName);
      await channel.publish('message', { text: body, ts: Date.now(), from: name || 'anon' });
      setText('');
    } catch (err) {
      console.error('publish failed', err);
    }
  };

  const statusColor =
    status === 'connected'
      ? 'text-green-600'
      : status === 'disconnected'
      ? 'text-yellow-500'
      : status === 'failed'
      ? 'text-red-600'
      : 'text-gray-500';

  return (
    <div className="flex flex-col items-center min-h-screen bg-gradient-to-br from-indigo-200 via-pink-100 to-yellow-100 py-10">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-xl p-8">
        <div className="flex flex-col items-center gap-3 mb-4">
          <h1 className="text-3xl font-bold text-indigo-900"> TalkFlow </h1>
          <div className={`text-sm font-medium ${statusColor}`}>Status: {status}</div>
          <div className="flex w-full items-center gap-2">
            <label className="text-sm text-gray-600">Your name</label>
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                try {
                  localStorage.setItem('chat:name', e.target.value);
                } catch {}
              }}
              className="ml-auto flex-1 max-w-[60%] border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-800"
              placeholder="Enter a name"
            />
          </div>
        </div>

        {status === 'failed' && (
          <div className="mb-3 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            Failed to connect. Check your ABLY_API_KEY in .env.local and restart the server.
          </div>
        )}

        <div
          ref={scrollerRef}
          className="border border-gray-200 rounded-xl h-[600px] overflow-y-auto p-5 bg-gradient-to-b from-white to-gray-50"
        >
          {messages.map((m, i) => {
            const isOwn = m.data?.from === name;
            return (
              <div
                key={m.id || i}
                className={`mb-3 p-3 rounded-xl shadow-sm max-w-[80%] ${
                  isOwn
                    ? 'ml-auto bg-gradient-to-r from-cyan-100 to-teal-50 border border-cyan-200'
                    : 'mr-auto bg-gradient-to-r from-indigo-50 to-pink-50 border border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span className={`font-medium ${isOwn ? 'text-cyan-700' : 'text-indigo-700'}`}>
                    {m.data?.from || 'anon'}
                  </span>
                  <span>{new Date(m.timestamp || m.data?.ts || Date.now()).toLocaleTimeString()}</span>
                </div>
                <div className="text-gray-800 mt-1 break-words">{m.data?.text ?? JSON.stringify(m.data)}</div>
              </div>
            );
          })}
          {!messages.length && (
            <div className="text-neutral-500 text-sm text-center mt-10">No messages yet. Start chatting!</div>
          )}
        </div>

        <form onSubmit={send} className="mt-5 flex gap-3">
          <input
            className="flex-1 border border-neutral-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-400 text-gray-800"
            placeholder="Type a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button
            type="submit"
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-medium px-8 py-3 rounded-xl shadow-sm transition"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
