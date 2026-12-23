import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ROUTES } from '../config';
import { formatMsgTime } from '../components/chat/chatUtils';
import { LANDING_CHAT_COPY } from '../components/home/landingChat/landingChatCopy';
import { LANDING_CHAT_MESSAGE_TYPES } from '../components/home/landingChat/landingChatData';
import { isAdminUser } from '../components/login/loginUtils';
import {
  NEW_CONVERSATION_ID,
  fetchChatInbox,
  fetchChatThread,
  getChatMessageText,
  sendChatMessage,
} from '../services/chat';
import { selectIsAuthenticated, selectUser } from '../store/slices/authSlice';
import { showWarningToast } from '../utils/notify';
import { MESSAGE_POLL_MS } from '../components/chat/chatUtils';
import { useSocket } from './useSocket';
import useEscapeKey from './useEscapeKey';

const mapLandingMessage = (message, currentUserId) => ({
  id: message.id,
  type:
    String(message?.sender?.id) === String(currentUserId)
      ? LANDING_CHAT_MESSAGE_TYPES.USER
      : LANDING_CHAT_MESSAGE_TYPES.ASSISTANT,
  text: getChatMessageText(message),
  time: formatMsgTime(message.createdAt),
});

const useLandingChat = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const currentUserId = user?.id;
  const isAdmin = isAdminUser(user);

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);

  const openChat = useCallback(() => {
    if (!isAuthenticated) {
      navigate(ROUTES.LOGIN, { state: { from: location } });
      return;
    }

    if (isAdmin) {
      navigate(ROUTES.ADMIN_MESSAGES);
      return;
    }

    setIsOpen(true);
  }, [isAuthenticated, isAdmin, location, navigate]);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleChat = useCallback(() => {
    if (isOpen) {
      closeChat();
      return;
    }
    openChat();
  }, [closeChat, isOpen, openChat]);

  useEscapeKey(isOpen, closeChat);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsOpen(false);
    }
  }, [isAuthenticated]);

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
      setMessages((inbox.data?.messages ?? []).map((message) => mapLandingMessage(message, currentUserId)));
    } else {
      setMessages((thread.data?.messages ?? []).map((message) => mapLandingMessage(message, currentUserId)));
    }

    if (!silent) setIsLoading(false);
  }, [currentUserId]);

  useEffect(() => {
    if (!isOpen || !isAuthenticated || isAdmin) return undefined;
    loadThread();
    return undefined;
  }, [isAdmin, isAuthenticated, isOpen, loadThread]);

  useEffect(() => {
    if (!isOpen || !conversationId) return undefined;
    const poll = setInterval(() => {
      loadThread({ silent: true });
    }, MESSAGE_POLL_MS);
    return () => clearInterval(poll);
  }, [conversationId, isOpen, loadThread]);

  const handleSocketMessage = useCallback(
    (payload) => {
      const message = payload?.message ?? payload?.data;
      if (!message) return;
      if (String(message?.sender?.id) === String(currentUserId)) return;

      setMessages((prev) => {
        if (prev.some((item) => String(item.id) === String(message.id))) return prev;
        return [...prev, mapLandingMessage(message, currentUserId)];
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
    conversationId: isOpen ? conversationId : null,
    onMessage: handleSocketMessage,
    onConversationDeleted: handleConversationDeleted,
  });

  const handleInputChange = useCallback((event) => {
    setInputValue(event.target.value);
  }, []);

  const handleSend = useCallback(async () => {
    const text = inputValue.trim();
    if (!text) return;

    const createdAt = new Date().toISOString();
    const tempId = `temp-${Date.now()}`;
    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: tempId,
        type: LANDING_CHAT_MESSAGE_TYPES.USER,
        text,
        time: formatMsgTime(createdAt),
      },
    ]);
    setInputValue('');
    inputRef.current?.focus();

    const { data, error } = await sendChatMessage({
      body: text,
      conversationId: conversationId && conversationId !== NEW_CONVERSATION_ID ? conversationId : undefined,
    });

    if (error) {
      setMessages((currentMessages) => currentMessages.filter((message) => message.id !== tempId));
      setInputValue(text);
      showWarningToast(error);
      return;
    }

    if (data?.conversationId) {
      setConversationId(data.conversationId);
    }

    const real = data?.chatMessage
      ? mapLandingMessage(data.chatMessage, currentUserId)
      : null;
    if (real) {
      setMessages((currentMessages) =>
        currentMessages.map((message) => (message.id === tempId ? real : message)),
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

  const resolvedMessages = useMemo(() => messages, [messages]);

  return {
    isOpen,
    isLoading,
    messages: resolvedMessages,
    inputValue,
    inputRef,
    openChat,
    closeChat,
    toggleChat,
    handleInputChange,
    handleSend,
    handleKeyDown,
    emptyLabel: LANDING_CHAT_COPY.promptMessage,
  };
};

export default useLandingChat;
