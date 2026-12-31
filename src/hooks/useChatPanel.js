import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useSocket } from './useSocket';
import { socket } from '../services/socket';
import {
  NEW_CONVERSATION_ID,
  deleteChatConversation,
  fetchChatInbox,
  fetchChatThread,
  getChatMessagePreview,
  mapAdminConversation,
  mapChatMessage,
  mapUserConversation,
  sendChatMessage,
} from '../services/chat';
import {
  MESSAGE_POLL_MS,
  ROOM_POLL_MS,
  TYPING_STOP_MS,
  formatMsgTime,
  groupMessages,
} from '../components/chat/chatUtils';
import { fetchLatestMaterialOffer, payBooking } from '../services/bookings';
import { showSuccessToast, showWarningToast } from '../utils/notify';
import useChatImagePicker from './useChatImagePicker';
import useVisibilityPolling from './useVisibilityPolling';

const isPersistedConversation = (conversationId) =>
  Boolean(conversationId) && conversationId !== NEW_CONVERSATION_ID;

/**
 * Orchestrates chat rooms, messages, polling, and socket events.
 * Keeps ChatPanel focused on presentation.
 */
export function useChatPanel(mode = 'user') {
  const currentUser = useSelector((state) => state.auth.user);
  const isAdmin = mode === 'admin';
  const currentUserId = currentUser?.id;

  const [rooms, setRooms] = useState([]);
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [showSidebar, setShowSidebar] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [materialOffer, setMaterialOffer] = useState(null);
  const {
    imageFile: pendingImageFile,
    imagePreviewUrl: pendingImagePreviewUrl,
    fileInputRef,
    openImagePicker,
    handleImageFileChange,
    clearSelectedImage,
  } = useChatImagePicker();

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const adminRoomIdsRef = useRef(new Set());
  const justLoadedRef = useRef(false);
  const activeRoomRequestRef = useRef(0);
  const roomsRequestRef = useRef(0);
  const activeRoomIdRef = useRef(activeRoomId);
  const roomsRef = useRef(rooms);

  activeRoomIdRef.current = activeRoomId;
  roomsRef.current = rooms;

  const toMessage = useCallback(
    (msg) => mapChatMessage(msg, currentUserId),
    [currentUserId],
  );

  const loadAdminRooms = useCallback(async ({ silent = false } = {}) => {
    const requestId = ++roomsRequestRef.current;
    if (!silent) setLoadingRooms(true);

    const { data, error } = await fetchChatInbox();
    if (requestId !== roomsRequestRef.current) return [];

    if (error) {
      if (!silent) showWarningToast(error);
      if (!silent) setLoadingRooms(false);
      return [];
    }

    const nextRooms = (data?.conversations ?? []).map(mapAdminConversation);
    adminRoomIdsRef.current = new Set(nextRooms.map((room) => String(room.id)));
    setRooms(nextRooms);
    setActiveRoomId((current) => {
      if (current && nextRooms.some((room) => String(room.id) === String(current))) {
        return current;
      }
      return nextRooms[0]?.id ?? null;
    });
    if (!silent) setLoadingRooms(false);
    return nextRooms;
  }, []);

  const loadUserRoom = useCallback(async ({ silent = false } = {}) => {
    const requestId = ++roomsRequestRef.current;
    if (!silent) setLoadingRooms(true);

    const { data, error } = await fetchChatInbox();
    if (requestId !== roomsRequestRef.current) return null;

    if (error) {
      if (!silent) showWarningToast(error);
      const fallback = mapUserConversation(null, []);
      setRooms([fallback]);
      setActiveRoomId(fallback.id);
      if (!silent) setLoadingRooms(false);
      return fallback;
    }

    const room = mapUserConversation(data?.conversation, data?.messages ?? []);
    setRooms([room]);
    setActiveRoomId(room.id);
    if (!silent) setLoadingRooms(false);
    return room;
  }, []);

  useEffect(() => {
    if (!currentUser) return undefined;

    if (isAdmin) {
      loadAdminRooms();
    } else {
      loadUserRoom();
    }

    return undefined;
  }, [currentUser, isAdmin, loadAdminRooms, loadUserRoom]);

  const loadOffer = useCallback(async () => {
    if (!currentUser || isAdmin) {
      setMaterialOffer(null);
      return;
    }

    const result = await fetchLatestMaterialOffer();
    if (!result.error) {
      setMaterialOffer(result.offer);
    }
  }, [currentUser, isAdmin]);

  useEffect(() => {
    loadOffer();
  }, [loadOffer]);

  useVisibilityPolling(loadOffer, MESSAGE_POLL_MS, {
    enabled: Boolean(currentUser && !isAdmin),
  });

  useVisibilityPolling(() => loadAdminRooms({ silent: true }), ROOM_POLL_MS, {
    enabled: Boolean(isAdmin),
  });

  useEffect(() => {
    if (!isAdmin || adminRoomIdsRef.current.size === 0) return;
    adminRoomIdsRef.current.forEach((id) => {
      socket.emit('conversation:join', id);
    });
  }, [isAdmin, rooms]);

  useEffect(() => {
    if (!isAdmin) return undefined;
    const joinedRoomIds = adminRoomIdsRef.current;
    const rejoinAll = () => {
      joinedRoomIds.forEach((id) => {
        socket.emit('conversation:join', id);
      });
    };
    socket.on('connect', rejoinAll);
    return () => {
      socket.off('connect', rejoinAll);
      joinedRoomIds.forEach((id) => {
        socket.emit('conversation:leave', id);
      });
      joinedRoomIds.clear();
    };
  }, [isAdmin]);

  useEffect(() => {
    if (!activeRoomId) {
      setMessages([]);
      setLoadingMsgs(false);
      return undefined;
    }

    if (!isPersistedConversation(activeRoomId)) {
      justLoadedRef.current = true;
      setMessages([]);
      setLoadingMsgs(false);
      setIsOtherTyping(false);
      return undefined;
    }

    const requestId = ++activeRoomRequestRef.current;
    let cancelled = false;

    const load = async () => {
      setLoadingMsgs(true);
      setMessages([]);
      setIsOtherTyping(false);

      const { data, error } = await fetchChatThread(activeRoomId);
      if (cancelled || requestId !== activeRoomRequestRef.current) return;

      if (error) {
        showWarningToast(error);
      } else {
        const list = data?.messages ?? [];
        justLoadedRef.current = true;
        setMessages(list.map(toMessage));

        const lastMsg = list.length > 0 ? list[list.length - 1] : null;
        setRooms((prev) =>
          prev.map((room) =>
            String(room.id) === String(activeRoomId)
              ? {
                  ...room,
                  hasUnread: false,
                  ...(lastMsg && {
                    lastMessage: getChatMessagePreview(lastMsg),
                    lastMessageTime: lastMsg.createdAt,
                  }),
                }
              : room,
          ),
        );
      }

      if (!cancelled && requestId === activeRoomRequestRef.current) {
        setLoadingMsgs(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [activeRoomId, toMessage]);

  useEffect(() => {
    if (!messagesEndRef.current || messages.length === 0) return;
    const behavior = justLoadedRef.current ? 'instant' : 'smooth';
    justLoadedRef.current = false;
    messagesEndRef.current.scrollIntoView({ behavior });
  }, [messages.length]);

  useEffect(() => () => clearTimeout(typingTimeoutRef.current), []);

  const pollActiveThread = useCallback(async () => {
    if (!isPersistedConversation(activeRoomId)) return;
    const { data } = await fetchChatThread(activeRoomId);
    if (!data) return;
    const incoming = (data.messages ?? []).map(toMessage);
    setMessages((prev) => {
      if (prev.some((message) => String(message.id).startsWith('temp-'))) return prev;
      if (incoming.length === prev.length) return prev;
      return incoming;
    });
  }, [activeRoomId, toMessage]);

  useVisibilityPolling(pollActiveThread, MESSAGE_POLL_MS, {
    enabled: isPersistedConversation(activeRoomId),
  });

  const handleSocketMessage = useCallback(
    (payload) => {
      const conversationId = payload?.conversationId ?? payload?.roomId;
      const message = payload?.message ?? payload?.data;

      if (!message || !conversationId) return;

      const senderId = message?.sender?.id;
      if (
        senderId != null &&
        currentUserId != null &&
        String(senderId) === String(currentUserId)
      ) {
        return;
      }

      const normalized = toMessage(message);
      const sConv = String(conversationId);
      const sActive = String(activeRoomIdRef.current);

      if (sConv === sActive) {
        setMessages((prev) => {
          if (prev.some((item) => String(item.id) === String(normalized.id))) return prev;
          return [...prev, normalized];
        });
        fetchChatThread(conversationId);
      }

      setRooms((prev) => {
        const exists = prev.some((room) => String(room.id) === sConv);
        if (!exists && isAdmin) {
          loadAdminRooms({ silent: true });
          return prev;
        }

        return prev.map((room) =>
          String(room.id) === sConv
            ? {
                ...room,
                lastMessage: getChatMessagePreview(message),
                lastMessageTime: message.createdAt,
                hasUnread: sConv !== sActive,
              }
            : room,
        );
      });
    },
    [currentUserId, isAdmin, loadAdminRooms, toMessage],
  );

  const handleTypingStart = useCallback(({ conversationId }) => {
    if (String(conversationId) === String(activeRoomIdRef.current)) setIsOtherTyping(true);
  }, []);

  const handleTypingStop = useCallback(({ conversationId }) => {
    if (String(conversationId) === String(activeRoomIdRef.current)) setIsOtherTyping(false);
  }, []);

  const handleUserOnline = useCallback(({ userId }) => {
    setRooms((prev) =>
      prev.map((room) =>
        String(room.otherUser.id) === String(userId) ? { ...room, online: true } : room,
      ),
    );
  }, []);

  const handleUserOffline = useCallback(({ userId }) => {
    setRooms((prev) =>
      prev.map((room) =>
        String(room.otherUser.id) === String(userId) ? { ...room, online: false } : room,
      ),
    );
  }, []);

  const applyDeletedConversation = useCallback((conversationId) => {
    const deletedId = String(conversationId);
    const nextRooms = roomsRef.current.filter((room) => String(room.id) !== deletedId);
    setRooms(nextRooms);
    setActiveRoomId((current) =>
      String(current) === deletedId ? (nextRooms[0]?.id ?? null) : current,
    );
    if (String(activeRoomIdRef.current) === deletedId) {
      setMessages([]);
      setIsOtherTyping(false);
      setInputValue('');
    }
    setIsDeleteModalOpen(false);
  }, []);

  const handleConversationDeleted = useCallback(
    ({ conversationId }) => {
      if (!conversationId) return;
      applyDeletedConversation(conversationId);
    },
    [applyDeletedConversation],
  );

  const { sendTyping } = useSocket({
    conversationId: isPersistedConversation(activeRoomId) ? activeRoomId : null,
    onMessage: handleSocketMessage,
    onTypingStart: handleTypingStart,
    onTypingStop: handleTypingStop,
    onUserOnline: handleUserOnline,
    onUserOffline: handleUserOffline,
    onConversationDeleted: handleConversationDeleted,
  });

  const messageGroups = useMemo(() => groupMessages(messages), [messages]);
  const activeRoom = rooms.find((room) => room.id === activeRoomId);

  const handleSelectRoom = useCallback(
    (id) => {
      setActiveRoomId(id);
      setShowSidebar(false);
      setInputValue('');
      clearSelectedImage();
    },
    [clearSelectedImage],
  );

  const handleInputChange = useCallback(
    (event) => {
      setInputValue(event.target.value);
      sendTyping(true);
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => sendTyping(false), TYPING_STOP_MS);
    },
    [sendTyping],
  );

  const handleSend = useCallback(async () => {
    const text = inputValue.trim();
    const fileToSend = pendingImageFile;
    const previewUrlToSend = pendingImagePreviewUrl;

    if ((!text && !fileToSend) || !activeRoomId || isSending) return;

    const createdAt = new Date().toISOString();
    const tempId = `temp-${Date.now()}`;
    const previewLabel = text || 'Photo';
    const optimistic = {
      id: tempId,
      type: 'sent',
      text,
      imageUrl: previewUrlToSend,
      time: formatMsgTime(createdAt),
      createdAt,
      senderId: currentUserId,
      isRead: false,
    };
    setMessages((prev) => [...prev, optimistic]);
    setInputValue('');
    clearSelectedImage({ revoke: false });
    setIsSending(true);
    inputRef.current?.focus();
    sendTyping(false);
    clearTimeout(typingTimeoutRef.current);

    setRooms((prev) =>
      prev.map((room) =>
        room.id === activeRoomId
          ? {
              ...room,
              lastMessage: previewLabel,
              lastMessageTime: createdAt,
            }
          : room,
      ),
    );

    const { data, error } = await sendChatMessage({
      body: text,
      imageFile: fileToSend,
      conversationId: isAdmin || isPersistedConversation(activeRoomId) ? activeRoomId : undefined,
    });
    setIsSending(false);

    if (error) {
      if (previewUrlToSend) {
        URL.revokeObjectURL(previewUrlToSend);
      }
      setMessages((prev) => prev.filter((message) => message.id !== tempId));
      setInputValue(text);
      showWarningToast(error);
      return;
    }

    if (previewUrlToSend) {
      URL.revokeObjectURL(previewUrlToSend);
    }

    const real = toMessage(data?.chatMessage ?? {});
    const confirmed = real.time ? real : { ...real, time: optimistic.time };
    setMessages((prev) => prev.map((message) => (message.id === tempId ? confirmed : message)));

    const nextConversationId = data?.conversationId;
    if (nextConversationId && String(nextConversationId) !== String(activeRoomId)) {
      setActiveRoomId(nextConversationId);
      setRooms((prev) =>
        prev.map((room) =>
          room.id === activeRoomId
            ? {
                ...room,
                id: nextConversationId,
                lastMessage: previewLabel,
                lastMessageTime: data?.chatMessage?.createdAt ?? createdAt,
              }
            : room,
        ),
      );
    } else {
      setRooms((prev) =>
        prev.map((room) =>
          String(room.id) === String(activeRoomId)
            ? {
                ...room,
                lastMessage: previewLabel,
                lastMessageTime: data?.chatMessage?.createdAt ?? createdAt,
              }
            : room,
        ),
      );
    }
  }, [
    activeRoomId,
    clearSelectedImage,
    currentUserId,
    inputValue,
    isAdmin,
    isSending,
    pendingImageFile,
    pendingImagePreviewUrl,
    sendTyping,
    toMessage,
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

  const handleBackToSidebar = useCallback(() => setShowSidebar(true), []);

  const handleRequestDelete = useCallback(() => {
    if (!isAdmin || !isPersistedConversation(activeRoomId)) return;
    setIsDeleteModalOpen(true);
  }, [activeRoomId, isAdmin]);

  const handleCloseDeleteModal = useCallback(() => {
    if (isDeleting) return;
    setIsDeleteModalOpen(false);
  }, [isDeleting]);

  const handleConfirmDelete = useCallback(async () => {
    if (!isAdmin || !isPersistedConversation(activeRoomId) || isDeleting) return;

    setIsDeleting(true);
    const conversationId = activeRoomId;
    const { error } = await deleteChatConversation(conversationId);
    setIsDeleting(false);

    if (error) {
      showWarningToast(error);
      return;
    }

    applyDeletedConversation(conversationId);
    showSuccessToast('Conversation deleted');
  }, [activeRoomId, applyDeletedConversation, isAdmin, isDeleting]);

  return {
    isAdmin,
    rooms,
    activeRoomId,
    activeRoom,
    loadingRooms,
    loadingMsgs,
    isOtherTyping,
    inputValue,
    showSidebar,
    isDeleteModalOpen,
    isDeleting,
    isSending,
    pendingImageFile,
    pendingImagePreviewUrl,
    fileInputRef,
    openImagePicker,
    handleImageFileChange,
    clearSelectedImage,
    messagesEndRef,
    inputRef,
    messageGroups,
    handleSelectRoom,
    handleInputChange,
    handleSend,
    handleKeyDown,
    handleBackToSidebar,
    handleRequestDelete,
    handleCloseDeleteModal,
    handleConfirmDelete,
    materialOffer,
    handlePayMaterialOffer: async () => {
      if (!materialOffer?.recordId) return;
      const result = await payBooking(materialOffer.recordId);
      if (result.redirecting) return;
      if (result.error) {
        showWarningToast(result.error);
        return;
      }
      showSuccessToast('Material payment recorded.');
      setMaterialOffer(null);
    },
  };
}
