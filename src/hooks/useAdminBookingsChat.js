import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { BOOKINGS_CHAT_COPY } from '../components/admin/bookingsChat/bookingsChatCopy';
import {
  buildBookingsChatOfferFromBooking,
  formatBookingsChatTimestamp,
  getBookingsChatCustomerName,
  mapBookingsChatMessage,
} from '../components/admin/bookingsChat/bookingsChatUtils';
import { fetchChatInbox, fetchChatThread, sendChatMessage } from '../services/chat';
import {
  fetchBookingDetails,
  mapBookingToChatOffer,
  updateAdminBookingMaterials,
} from '../services/bookings';
import { selectUser } from '../store/slices/authSlice';
import { showWarningToast } from '../utils/notify';
import useBodyScrollLock from './useBodyScrollLock';
import useChatImagePicker from './useChatImagePicker';
import useEscapeKey from './useEscapeKey';
import useVisibilityPolling from './useVisibilityPolling';
import { MESSAGE_POLL_MS } from '../components/chat/chatUtils';

const useAdminBookingsChat = ({ bookingId, onClose }) => {
  const currentUser = useSelector(selectUser);
  const currentUserId = currentUser?.id;
  const [booking, setBooking] = useState(null);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [offer, setOffer] = useState(null);
  const [inputValue, setInputValue] = useState('');
  const [isCreateOfferOpen, setIsCreateOfferOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(Boolean(bookingId));
  const [isSending, setIsSending] = useState(false);
  const inputRef = useRef(null);
  const {
    imageFile: pendingImageFile,
    imagePreviewUrl: pendingImagePreviewUrl,
    fileInputRef,
    openImagePicker,
    handleImageFileChange,
    clearSelectedImage,
  } = useChatImagePicker();

  useBodyScrollLock(Boolean(bookingId));

  const session = useMemo(() => {
    if (!bookingId) {
      return null;
    }

    return {
      bookingId: booking?.bookingCode || bookingId,
      customerName: getBookingsChatCustomerName(booking),
      timestamp: formatBookingsChatTimestamp(booking?.updatedAt || booking?.bookedOn),
    };
  }, [booking, bookingId]);

  const loadChat = useCallback(
    async ({ silent = false } = {}) => {
      if (!bookingId) {
        return;
      }

      if (!silent) {
        setIsLoading(true);
      }

      const bookingResult = await fetchBookingDetails(bookingId);
      if (bookingResult.error || !bookingResult.booking) {
        if (!silent) {
          showWarningToast(bookingResult.error || 'Could not load this booking.');
          setIsLoading(false);
        }
        return;
      }

      const nextBooking = bookingResult.booking;
      setBooking(nextBooking);
      setOffer(buildBookingsChatOfferFromBooking(nextBooking) || mapBookingToChatOffer(nextBooking));

      const customerId = nextBooking.userId || nextBooking.customer?.id;
      const inbox = await fetchChatInbox();
      const conversation = (inbox.data?.conversations ?? []).find(
        (entry) => String(entry.user?.id) === String(customerId),
      );
      const nextConversationId = conversation?.id ?? null;
      setConversationId(nextConversationId);

      if (!nextConversationId) {
        setMessages([]);
        if (!silent) {
          setIsLoading(false);
        }
        return;
      }

      const thread = await fetchChatThread(nextConversationId);
      if (thread.error) {
        if (!silent) {
          showWarningToast(thread.error);
        }
      } else {
        setMessages(
          (thread.data?.messages ?? []).map((message) =>
            mapBookingsChatMessage(message, currentUserId),
          ),
        );
      }

      if (!silent) {
        setIsLoading(false);
      }
    },
    [bookingId, currentUserId],
  );

  useEffect(() => {
    loadChat();
  }, [loadChat]);

  useVisibilityPolling(
    () => loadChat({ silent: true }),
    MESSAGE_POLL_MS,
    { enabled: Boolean(bookingId) },
  );

  const handleCloseCreateOffer = useCallback(() => {
    setIsCreateOfferOpen(false);
  }, []);

  const handleEscape = useCallback(() => {
    if (isCreateOfferOpen) {
      handleCloseCreateOffer();
      return;
    }

    onClose();
  }, [handleCloseCreateOffer, isCreateOfferOpen, onClose]);

  useEscapeKey(Boolean(bookingId), handleEscape);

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

    const customerId = booking?.userId || booking?.customer?.id;
    const tempId = `temp-${Date.now()}`;
    setMessages((previousMessages) => [
      ...previousMessages,
      {
        id: tempId,
        type: 'sent',
        text,
        imageUrl: previewUrlToSend,
        position: 'single',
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
      userId: customerId,
    });
    setIsSending(false);

    if (error) {
      if (previewUrlToSend) {
        URL.revokeObjectURL(previewUrlToSend);
      }
      setMessages((previousMessages) =>
        previousMessages.filter((message) => message.id !== tempId),
      );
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
      const real = mapBookingsChatMessage(data.chatMessage, currentUserId);
      setMessages((previousMessages) =>
        previousMessages.map((message) => (message.id === tempId ? real : message)),
      );
    }
  }, [
    booking,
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

  const handleCreateOffer = useCallback(() => {
    setIsCreateOfferOpen(true);
  }, []);

  const handleSendCreateOffer = useCallback(
    async (nextOffer) => {
      const materialItems = (nextOffer.lineItems || []).map((lineItem) => ({
        id: lineItem.id,
        name: lineItem.item,
        qty: lineItem.quantity,
        cost: lineItem.cost,
      }));

      const result = await updateAdminBookingMaterials(bookingId, materialItems);
      if (result.error) {
        showWarningToast(result.error);
        return false;
      }

      const savedOffer =
        buildBookingsChatOfferFromBooking(result.booking) || mapBookingToChatOffer(result.booking);
      setBooking(result.booking);
      setOffer(savedOffer || nextOffer);

      const summary = (savedOffer?.lineItems || nextOffer.lineItems || [])
        .map((lineItem) => `${lineItem.item} (${lineItem.quantity}) ${lineItem.costLabel}`)
        .join(', ');
      const customerId = result.booking?.userId || booking?.userId || booking?.customer?.id;
      await sendChatMessage({
        body: `Material offer for ${result.booking?.bookingCode || bookingId}: ${summary}. Total ${
          savedOffer?.totalLabel || nextOffer.totalLabel
        }.`,
        conversationId,
        userId: customerId,
      });

      return true;
    },
    [booking, bookingId, conversationId],
  );

  const handlePayNow = useCallback(() => {
    showWarningToast('The customer pays this material offer from their order page.');
  }, []);

  return {
    session,
    messages,
    offer,
    inputValue,
    inputRef,
    isCreateOfferOpen,
    isLoading,
    isSending,
    pendingImageFile,
    pendingImagePreviewUrl,
    fileInputRef,
    openImagePicker,
    handleImageFileChange,
    clearSelectedImage,
    copy: BOOKINGS_CHAT_COPY,
    handleInputChange,
    handleSend,
    handleKeyDown,
    handleCreateOffer,
    handleCloseCreateOffer,
    handleSendCreateOffer,
    handlePayNow,
  };
};

export default useAdminBookingsChat;
