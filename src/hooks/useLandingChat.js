import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ROUTES } from '../config';
import { formatMsgTime, MESSAGE_POLL_MS } from '../components/chat/chatUtils';
import { LANDING_CHAT_COPY } from '../components/home/landingChat/landingChatCopy';
import { LANDING_CHAT_MESSAGE_TYPES } from '../components/home/landingChat/landingChatData';
import { isAdminUser } from '../components/login/loginUtils';
import {
  NEW_CONVERSATION_ID,
  fetchChatInbox,
  getChatMessageImage,
  getChatMessageText,
  sendChatMessage,
} from '../services/chat';
import { fetchLatestMaterialOffer, payBooking } from '../services/bookings';
import { selectIsAuthenticated, selectUser } from '../store/slices/authSlice';
import { showSuccessToast, showWarningToast } from '../utils/notify';
import useChatImagePicker from './useChatImagePicker';
import { useSocket } from './useSocket';
import useEscapeKey from './useEscapeKey';
import useVisibilityPolling from './useVisibilityPolling';

const cachedLandingChatByUser = new Map();

const mapLandingMessage = (message, currentUserId) => ({
  id: message.id,
  type:
    String(message?.sender?.id) === String(currentUserId)
      ? LANDING_CHAT_MESSAGE_TYPES.USER
      : LANDING_CHAT_MESSAGE_TYPES.ASSISTANT,
  text: getChatMessageText(message),
  imageUrl: getChatMessageImage(message),
  time: formatMsgTime(message.createdAt),
});

const useLandingChat = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const currentUserId = user?.id;
  const isAdmin = isAdminUser(user);
  const cacheKey = currentUserId ? String(currentUserId) : null;
  const initialCache = cacheKey ? cachedLandingChatByUser.get(cacheKey) ?? null : null;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => initialCache?.messages ?? []);
  const [conversationId, setConversationId] = useState(
    () => initialCache?.conversationId ?? null,
  );
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [offer, setOffer] = useState(() => initialCache?.offer ?? null);
  const [isPayingOffer, setIsPayingOffer] = useState(false);
  const payingOfferRef = useRef(false);
  const inputRef = useRef(null);
  const {
    imageFile: pendingImageFile,
    imagePreviewUrl: pendingImagePreviewUrl,
    fileInputRef,
    openImagePicker,
    handleImageFileChange,
    clearSelectedImage,
  } = useChatImagePicker();

  const writeCache = useCallback(
    (patch) => {
      if (!cacheKey) return;
      const previous = cachedLandingChatByUser.get(cacheKey) ?? {
        conversationId: null,
        messages: [],
        offer: null,
      };
      cachedLandingChatByUser.set(cacheKey, {
        ...previous,
        ...patch,
      });
    },
    [cacheKey],
  );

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
      setMessages([]);
      setConversationId(null);
      setOffer(null);
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const loadThread = useCallback(
    async ({ silent = false } = {}) => {
      const cached = cacheKey ? cachedLandingChatByUser.get(cacheKey) ?? null : null;

      if (!silent) {
        if (cached) {
          setConversationId(cached.conversationId);
          setMessages(cached.messages);
          setOffer(cached.offer);
          setIsLoading(false);
        } else {
          setIsLoading(true);
        }
      }

      const [inbox, offerResult] = await Promise.all([
        fetchChatInbox(),
        fetchLatestMaterialOffer(),
      ]);

      let nextOffer = cached?.offer ?? null;
      if (!offerResult.error) {
        nextOffer = offerResult.offer;
        setOffer(nextOffer);
      }

      if (inbox.error) {
        if (!silent && !cached) {
          showWarningToast(inbox.error);
        }
        setIsLoading(false);
        return;
      }

      const nextConversationId = inbox.data?.conversation?.id ?? null;
      const nextMessages = (inbox.data?.messages ?? []).map((message) =>
        mapLandingMessage(message, currentUserId),
      );

      setConversationId(nextConversationId);
      setMessages(nextMessages);
      writeCache({
        conversationId: nextConversationId,
        messages: nextMessages,
        offer: nextOffer,
      });
      setIsLoading(false);
    },
    [cacheKey, currentUserId, writeCache],
  );

  // Warm the chat cache quietly in the background once logged in so clicking Chat is instant.
  useEffect(() => {
    if (!isAuthenticated || isAdmin || !cacheKey) return undefined;
    if (cachedLandingChatByUser.has(cacheKey)) return undefined;
    loadThread({ silent: true });
    return undefined;
  }, [cacheKey, isAdmin, isAuthenticated, loadThread]);

  useEffect(() => {
    if (!isOpen || !isAuthenticated || isAdmin) return undefined;
    loadThread();
    return undefined;
  }, [isAdmin, isAuthenticated, isOpen, loadThread]);

  useVisibilityPolling(
    () => loadThread({ silent: true }),
    MESSAGE_POLL_MS,
    { enabled: Boolean(isOpen && isAuthenticated && !isAdmin) },
  );

  const handleSocketMessage = useCallback(
    (payload) => {
      const message = payload?.message ?? payload?.data;
      if (!message) return;
      if (String(message?.sender?.id) === String(currentUserId)) return;

      setMessages((prev) => {
        if (prev.some((item) => String(item.id) === String(message.id))) return prev;
        const next = [...prev, mapLandingMessage(message, currentUserId)];
        writeCache({ messages: next });
        return next;
      });

      fetchLatestMaterialOffer().then((offerResult) => {
        if (!offerResult.error) {
          setOffer(offerResult.offer);
          writeCache({ offer: offerResult.offer });
        }
      });
    },
    [currentUserId, writeCache],
  );

  const conversationIdRef = useRef(conversationId);
  conversationIdRef.current = conversationId;

  const handleConversationDeleted = useCallback(
    ({ conversationId: deletedId }) => {
      if (!deletedId || String(conversationIdRef.current) !== String(deletedId)) return;
      setConversationId(null);
      setMessages([]);
      writeCache({ conversationId: null, messages: [] });
    },
    [writeCache],
  );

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
    const fileToSend = pendingImageFile;
    const previewUrlToSend = pendingImagePreviewUrl;
    if ((!text && !fileToSend) || isSending) return;

    const createdAt = new Date().toISOString();
    const tempId = `temp-${Date.now()}`;
    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: tempId,
        type: LANDING_CHAT_MESSAGE_TYPES.USER,
        text,
        imageUrl: previewUrlToSend,
        time: formatMsgTime(createdAt),
      },
    ]);
    setInputValue('');
    clearSelectedImage({ revoke: false });
    setIsSending(true);
    inputRef.current?.focus();

    const { data, error } = await sendChatMessage({
      body: text,
      imageFile: fileToSend,
      conversationId:
        conversationId && conversationId !== NEW_CONVERSATION_ID ? conversationId : undefined,
    });
    setIsSending(false);

    if (error) {
      if (previewUrlToSend) {
        URL.revokeObjectURL(previewUrlToSend);
      }
      setMessages((currentMessages) =>
        currentMessages.filter((message) => message.id !== tempId),
      );
      setInputValue(text);
      showWarningToast(error);
      return;
    }

    if (previewUrlToSend) {
      URL.revokeObjectURL(previewUrlToSend);
    }

    const nextConvId = data?.conversationId ?? conversationId;
    if (data?.conversationId) {
      setConversationId(data.conversationId);
    }

    const real = data?.chatMessage
      ? mapLandingMessage(data.chatMessage, currentUserId)
      : null;
    if (real) {
      setMessages((currentMessages) => {
        const next = currentMessages.map((message) => (message.id === tempId ? real : message));
        writeCache({ conversationId: nextConvId, messages: next });
        return next;
      });
    }
  }, [
    clearSelectedImage,
    conversationId,
    currentUserId,
    inputValue,
    isSending,
    pendingImageFile,
    pendingImagePreviewUrl,
    writeCache,
  ]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  const handlePayOffer = useCallback(async () => {
    if (!offer?.recordId || !offer.lineItems?.length || payingOfferRef.current) {
      return;
    }

    payingOfferRef.current = true;
    setIsPayingOffer(true);
    const result = await payBooking(offer.recordId);
    payingOfferRef.current = false;
    setIsPayingOffer(false);
    if (result.redirecting) return;

    if (result.error) {
      showWarningToast(result.error);
      return;
    }

    showSuccessToast('Material payment recorded.');
    setOffer(null);
    writeCache({ offer: null });
  }, [offer, writeCache]);

  const resolvedMessages = useMemo(() => messages, [messages]);

  return {
    isOpen,
    isLoading,
    isSending,
    messages: resolvedMessages,
    offer,
    isPayingOffer,
    inputValue,
    inputRef,
    pendingImageFile,
    pendingImagePreviewUrl,
    fileInputRef,
    openImagePicker,
    handleImageFileChange,
    clearSelectedImage,
    openChat,
    closeChat,
    toggleChat,
    handleInputChange,
    handleSend,
    handleKeyDown,
    handlePayOffer,
    emptyLabel: LANDING_CHAT_COPY.promptMessage,
  };
};

export default useLandingChat;
