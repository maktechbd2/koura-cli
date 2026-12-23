import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { formatMsgTime, MESSAGE_POLL_MS } from '../components/chat/chatUtils';
import { SERVICE_DETAILS_CONTENT } from '../components/serviceDetails/serviceDetailsCopy';
import { formatServiceChatTimestamp } from '../components/serviceDetails/serviceDetailsData';
import {
  fetchChatInbox,
  fetchChatThread,
  getChatMessageText,
  sendChatMessage,
} from '../services/chat';
import { selectUser } from '../store/slices/authSlice';
import { showWarningToast } from '../utils/notify';
import { useSocket } from './useSocket';

const mapServiceMessage = (message, currentUserId) => ({
  id: message.id,
  type: String(message?.sender?.id) === String(currentUserId) ? 'sent' : 'received',
  text: getChatMessageText(message),
  time: formatMsgTime(message.createdAt),
});

const useServiceDetailsChat = () => {
  const user = useSelector(selectUser);
  const currentUserId = user?.id;
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const inputRef = useRef(null);

  const timestamp = useMemo(() => formatServiceChatTimestamp(), []);

  const loadThread = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setIsLoading(true);

    const inbox = await fetchChatInbox();
    if (inbox.error) {
      if (!silent) showWarningToast(inbox.error);
      if (!silent) setIsLoading(false);
      return;
    }

    const nextConversationId = inbox.data?.conversation?.id ?? null;
    setConversationId(nextConversationId);

    if (!nextConversationId) {
      setMessages([]);
      if (!silent) setIsLoading(false);
      return;
    }

    const thread = await fetchChatThread(nextConversationId);
    if (thread.error) {
      if (!silent) showWarningToast(thread.error);
      setMessages((inbox.data?.messages ?? []).map((message) => mapServiceMessage(message, currentUserId)));
    } else {
      setMessages((thread.data?.messages ?? []).map((message) => mapServiceMessage(message, currentUserId)));
    }

    if (!silent) setIsLoading(false);
  }, [currentUserId]);

  useEffect(() => {
    loadThread();
  }, [loadThread]);

  useEffect(() => {
    if (!conversationId) return undefined;
    const poll = setInterval(() => {
      loadThread({ silent: true });
    }, MESSAGE_POLL_MS);
    return () => clearInterval(poll);
  }, [conversationId, loadThread]);

  const handleSocketMessage = useCallback(
    (payload) => {
      const message = payload?.message ?? payload?.data;
      if (!message) return;
      if (String(message?.sender?.id) === String(currentUserId)) return;

      setMessages((previousMessages) => {
        if (previousMessages.some((item) => String(item.id) === String(message.id))) {
          return previousMessages;
        }
        return [...previousMessages, mapServiceMessage(message, currentUserId)];
      });
    },
    [currentUserId],
  );

  const conversationIdRef = useRef(conversationId);
  conversationIdRef.current = conversationId;

  const handleConversationDeleted = useCallback(({ conversationId: deletedId }) => {
    if (!deletedId || String(conversationIdRef.current) !== String(deletedId)) return;
    setConversationId(null);
    setMessages([]);
  }, []);

  useSocket({
    conversationId,
    onMessage: handleSocketMessage,
    onConversationDeleted: handleConversationDeleted,
  });

  const handleInputChange = useCallback((event) => {
    setInputValue(event.target.value);
  }, []);

  const handleSend = useCallback(async () => {
    const text = inputValue.trim();
    if (!text) {
      return;
    }

    const createdAt = new Date().toISOString();
    const tempId = `sent-${Date.now()}`;
    setMessages((previousMessages) => [
      ...previousMessages,
      {
        id: tempId,
        type: 'sent',
        text,
        time: formatMsgTime(createdAt),
      },
    ]);
    setInputValue('');
    inputRef.current?.focus();

    const { data, error } = await sendChatMessage({
      body: text,
      conversationId,
    });

    if (error) {
      setMessages((previousMessages) => previousMessages.filter((message) => message.id !== tempId));
      setInputValue(text);
      showWarningToast(error);
      return;
    }

    if (data?.conversationId) {
      setConversationId(data.conversationId);
    }

    if (data?.chatMessage) {
      const real = mapServiceMessage(data.chatMessage, currentUserId);
      setMessages((previousMessages) =>
        previousMessages.map((message) => (message.id === tempId ? real : message)),
      );
    }
  }, [conversationId, currentUserId, inputValue]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  return {
    messages,
    isLoading,
    inputValue,
    inputRef,
    timestamp,
    copy: SERVICE_DETAILS_CONTENT.chat,
    handleInputChange,
    handleSend,
    handleKeyDown,
  };
};

export default useServiceDetailsChat;
