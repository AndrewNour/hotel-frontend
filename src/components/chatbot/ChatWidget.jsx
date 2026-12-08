import React, { useEffect, useMemo, useState } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useSocketContext } from '../../context/SocketContext';
import { sendChatbotMessage } from '../../services/chatbotApi';
import MessageList from './MessageList';
import QuickReplies from './QuickReplies';

const DEFAULT_QUICK_REPLIES = {
  en: ['Available Rooms Today', 'Suite Prices', 'Check-in & Check-out Times', 'Dining & Spa'],
  ar: ['الغرف المتاحة اليوم', 'أسعار الأجنحة', 'مواعيد تسجيل الدخول', 'المطاعم والسبا'],
};

const getOrCreateSessionId = () => {
  let id = localStorage.getItem('gh_chat_session');
  if (!id) {
    id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('gh_chat_session', id);
  }
  return id;
};

const ChatWidget = () => {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const { socket } = useSocketContext();

  const sessionId = useMemo(getOrCreateSessionId, []);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([{ sender: 'bot', text: t('chatWelcome') }]);
  const [quickReplies, setQuickReplies] = useState(DEFAULT_QUICK_REPLIES[language] || DEFAULT_QUICK_REPLIES.en);

  // Dynamically switch chatbot language (welcome greeting + quick replies) whenever user toggles AR / EN!
  useEffect(() => {
    setQuickReplies(DEFAULT_QUICK_REPLIES[language] || DEFAULT_QUICK_REPLIES.en);
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].sender === 'bot') {
        return [{ sender: 'bot', text: t('chatWelcome') }];
      }
      // Append subtle localized greeting notice if conversation already started
      const switchNotice =
        language === 'ar'
          ? 'تم تحويل لغة مساعد الفندق إلى العربية. كيف يمكنني مساعدتك؟'
          : 'Hotel Assistant language switched to English. How may I assist you?';
      if (prev[prev.length - 1]?.text === switchNotice) return prev;
      return [...prev, { sender: 'bot', text: switchNotice }];
    });
  }, [language]);

  // Listen for live Socket.io chat events
  useEffect(() => {
    if (!socket) return;
    socket.emit('join:chat', sessionId);

    const onTyping = ({ isTyping: typing }) => setIsTyping(typing);
    const onReply = ({ reply, quickReplies: qReplies }) => {
      setIsTyping(false);
      setMessages((prev) => [...prev, { sender: 'bot', text: reply }]);
      if (qReplies?.length) setQuickReplies(qReplies);
    };

    socket.on('chat:typing', onTyping);
    socket.on('chat:reply', onReply);

    return () => {
      socket.off('chat:typing', onTyping);
      socket.off('chat:reply', onReply);
    };
  }, [socket, sessionId]);

  const handleSend = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text || isTyping) return;

    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setInput('');
    setIsTyping(true);

    // Use live Socket.io when connected; otherwise fall back smoothly to REST API
    if (socket?.connected) {
      socket.emit('chat:message', {
        sessionId,
        message: text,
        language,
        userId: user?._id || null,
      });
    } else {
      try {
        const res = await sendChatbotMessage({ sessionId, message: text, language });
        setMessages((prev) => [...prev, { sender: 'bot', text: res.data?.reply || '' }]);
        if (res.data?.quickReplies) setQuickReplies(res.data.quickReplies);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text:
              language === 'ar'
                ? 'تعذّر الاتصال بالخادم حالياً. حاول مرة أخرى.'
                : 'Unable to reach concierge server right now. Please try again.',
          },
        ]);
      } finally {
        setIsTyping(false);
      }
    }
  };

  return (
    <>
      {isOpen && (
        <div className="chatbot-window" role="dialog" aria-label={t('chatTitle')}>
          <div className="chatbot-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '12px',
                  background: 'rgba(200, 162, 83, 0.2)',
                  border: '1px solid var(--gold-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--gold)',
                }}
              >
                <Sparkles size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{t('chatTitle')}</div>
                <div style={{ fontSize: '0.73rem', color: 'var(--gold)' }}>{t('chatSubtitle')}</div>
              </div>
            </div>

            <button
              type="button"
              className="nav-utility-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              style={{ height: '34px', width: '34px', padding: 0, justifyContent: 'center' }}
            >
              <X size={16} />
            </button>
          </div>

          <MessageList messages={messages} isTyping={isTyping} />

          <QuickReplies replies={quickReplies} onSelect={(q) => handleSend(q)} disabled={isTyping} />

          <form
            className="chatbot-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('chatPlaceholder')}
            />
            <button type="submit" className="btn btn-gold btn-sm" disabled={isTyping || !input.trim()} aria-label="Send">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="chatbot-fab"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={t('chatTitle')}
      >
        {isOpen ? <X size={20} color="var(--gold)" /> : <MessageCircle size={20} color="var(--gold)" />}
        <span>{t('chatTitle')}</span>
      </button>
    </>
  );
};

export default ChatWidget;
