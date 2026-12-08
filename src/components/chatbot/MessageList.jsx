import React, { useEffect, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';

const MessageList = ({ messages = [], isTyping = false }) => {
  const { t } = useLanguage();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="chatbot-messages">
      {messages.map((msg, idx) => (
        <div key={idx} className={`chat-bubble ${msg.sender === 'user' ? 'user' : 'bot'}`}>
          {msg.text}
        </div>
      ))}

      {isTyping && (
        <div className="chat-bubble bot" style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>
          {t('chatTyping')}
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
