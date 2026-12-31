import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { formatMsgTime, MESSAGE_POLL_MS } from '../components/chat/chatUtils';
import { SERVICE_DETAILS_CONTENT } from '../components/serviceDetails/serviceDetailsCopy';
import { formatServiceChatTimestamp } from '../components/serviceDetails/serviceDetailsData';
import {
  fetchChatInbox,
  getChatMessageImage,
  getChatMessageText,
  sendChatMessage,
} from '../services/chat';
import { fetchLatestMaterialOffer, payBooking } from '../services/bookings';
import { selectUser } from '../store/slices/authSlice';
import { showSuccessToast, showWarningToast } from '../utils/notify';
import useChatImagePicker from './useChatImagePicker';
import { useSocket } from './useSocket';
import useVisibilityPolling from './useVisibilityPolling';

const mapServiceMessage = (message, currentUserId) => ({
  id: message.id,
  type: String(message?.sender?.id) === String(currentUserId) ? 'sent' : 'received',
  text: getChatMessageText(message),
  imageUrl: getChatMessageImage(message),
  time: formatMsgTime(message.createdAt),
});

const useServiceDetailsChat = () => {
  const user = useSelector(selectUser);
  const currentUserId = user?.id;
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [offer, setOffer] = useState(null);
  const inputRef = useRef(null);
  const {
    imageFile: pendingImageFile,
    imagePreviewUrl: pendingImagePreviewUrl,
    fileInputRef,
    openImagePicker,
    handleImageFileChange,
    clearSelectedImage,
  } = useChatImagePicker();

  const timestamp = useMemo(() => formatServiceChatTimestamp(), []);

  const loadThread = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setIsLoading(true);

    const [inbox, offerResult] = await Promise.all([
      fetchChatInbox(),
      fetchLatestMaterialOffer(),
    ]);

    if (inbox.error) {
      if (!silent) showWarningToast(inbox.error);
    } else {
      const nextConversationId = inbox.data?.conversation?.id ?? null;
      setConversationId(nextConversationId);
      setMessages(
        (inbox.data?.messages ?? []).map((message) => mapServiceMessage(message, currentUserId)),
      );
    }

    if (!offerResult.error) {
      setOffer(offerResult.offer);
    }

    if (!silent) setIsLoading(false);
  }, [currentUserId]);

  useEffect(() => {
    loadThread();
  }, [loadThread]);

  useVisibilityPolling(() => loadThread({ silent: true }), MESSAGE_POLL_MS);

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

      fetchLatestMaterialOffer().then((offerResult) => {
        if (!offerResult.error) {
          setOffer(offerResult.offer);
        }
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
    const fileToSend = pendingImageFile;
    const previewUrlToSend = pendingImagePreviewUrl;

    if ((!text && !fileToSend) || isSending) {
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
      conversationId,
    });
    setIsSending(false);

    if (error) {
      if (previewUrlToSend) {
        URL.revokeObjectURL(previewUrlToSend);
      }
      setMessages((previousMessages) => previousMessages.filter((message) => message.id !== tempId));
      setInputValue(text);
      showWarningToast(error);
      return;
    }

    if (previewUrlToSend) {
      URL.revokeObjectURL(previewUrlToSend);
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
  }, [
    clearSelectedImage,
    conversationId,
    currentUserId,
    inputValue,
    isSending,
    pendingImageFile,
    pendingImagePreviewUrl,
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
    if (!offer?.recordId) {
      return;
    }

    const result = await payBooking(offer.recordId);
    if (result.redirecting) return;
    if (result.error) {
      showWarningToast(result.error);
      return;
    }

    showSuccessToast('Material payment recorded.');
    setOffer(null);
  }, [offer?.recordId]);

  return {
    messages,
    isLoading,
    isSending,
    inputValue,
    inputRef,
    pendingImageFile,
    pendingImagePreviewUrl,
    fileInputRef,
    openImagePicker,
    handleImageFileChange,
    clearSelectedImage,
    timestamp,
    offer,
    copy: SERVICE_DETAILS_CONTENT.chat,
    handleInputChange,
    handleSend,
    handleKeyDown,
    handlePayOffer,
  };
};

export default useServiceDetailsChat;
