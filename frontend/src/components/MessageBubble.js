import React from 'react';

export default function MessageBubble({ message, isMine }) {
  const time = new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <div className={`msg-row ${isMine ? 'mine' : 'other'}`}>
      <div className="bubble">
        {!isMine && <div className="sender">{message.senderName}</div>}
        <div className="text">{message.text}</div>
        <div className="meta">{time}</div>
      </div>
    </div>
  );
}
