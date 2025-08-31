import React, { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import api from '../api';
import { getUser, logout } from '../auth';
import MessageBubble from '../components/MessageBubble';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export default function Chat(){
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState(''); 
  const scrollRef = useRef(null);
  const socketRef = useRef(null);
  const user = getUser();

  useEffect(() => {
    let mounted = true;
    api.get('/messages').then(res => {
      if (mounted) setMessages(res.data);
    }).catch(err => {
      console.error(err);
    });
    return () => mounted = false;
  }, []);



  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    const socket = io(SOCKET_URL, {
      auth: { token }
    });
    socketRef.current = socket;

    socket.on('connect_error', (err) => {
      console.error('Socket connect_error', err.message);
      setStatus('Socket error: ' + err.message);
    });

    socket.on('message:new', (msg) => {
      setMessages(prev => [...prev, msg]);
    });



    socket.on('user:joined', (data) => {
      // you could show system message
    });

    return () => {
      socket.disconnect();
    };
  }, []);



  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const send = () => {
    const text = input.trim();
    if (!text) return setStatus('Cannot send empty message');
    if (text.length > 500) return setStatus('Message too long (max 500 chars)');
    setStatus('');
    socketRef.current?.emit('message:send', { text });
    setInput('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-header">
        <div className="title">Chat App</div>
        <div className="right">
          <div className="username">{user?.name}</div>
          <button className="btn small" onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="chat-area">
        {messages.length === 0 ? (
          <div className="empty">Lte's Talk</div>
        ) : (
          messages.map(msg => (
            <MessageBubble key={msg._id} message={msg} isMine={msg.senderId === user?.id} />
          ))
        )}
        <div ref={scrollRef} />
      </div>

      <div className="composer">
        {status && <div className="status">{status}</div>}
        <textarea
          placeholder="Type a message..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          maxLength={500}
          rows={1}
        />
        <button className="btn send" onClick={send}>Send</button>
      </div>
    </div>
  );
}
