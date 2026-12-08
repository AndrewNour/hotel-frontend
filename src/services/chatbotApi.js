import api from './api';

export const sendChatbotMessage = async ({ sessionId, message, language }) => {
  const res = await api.post('/chatbot/message', { sessionId, message, language });
  return res.data;
};

export const fetchChatHistory = async (sessionId, language = 'en') => {
  const res = await api.get(`/chatbot/history/${sessionId}`, { params: { language } });
  return res.data;
};
