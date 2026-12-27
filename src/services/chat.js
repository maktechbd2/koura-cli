import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';
import { formatMsgTime } from '../components/chat/chatUtils';

export const NEW_CONVERSATION_ID = 'new';
export const SUPPORT_DISPLAY_NAME = 'Support';
export const CHAT_IMAGE_ACCEPT =
  'image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml';
export const CHAT_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_CHAT_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
]);

const getErrorMessage = (error, fallback) =>
  error?.data?.message || error?.message || fallback;

export const validateChatImageFile = (file) => {
  if (!file) {
    return 'Please select an image file.';
  }

  if (file.type && !ALLOWED_CHAT_IMAGE_TYPES.has(file.type)) {
    return 'Image must be a JPG, PNG, WEBP, GIF, AVIF, or SVG file.';
  }

  if (file.size > CHAT_IMAGE_MAX_BYTES) {
    return 'Image must be 10 MB or smaller.';
  }

  return null;
};

export const getChatMessageText = (message) =>
  String(message?.content ?? message?.body ?? '').trim();

export const getChatMessageImage = (message) => message?.imageUrl || null;

export const getChatMessagePreview = (message) => {
  const text = getChatMessageText(message);
  if (text) return text;
  if (getChatMessageImage(message)) return 'Photo';
  return '';
};

export const mapChatMessage = (message, currentUserId) => {
  const text = getChatMessageText(message);
  const imageUrl = getChatMessageImage(message);
  const createdAt = message?.createdAt ?? null;

  return {
    id: message?.id,
    type: String(message?.sender?.id) === String(currentUserId) ? 'sent' : 'received',
    text,
    imageUrl,
    time: formatMsgTime(createdAt),
    createdAt,
    senderId: message?.sender?.id ?? null,
    isRead: Boolean(message?.isRead ?? message?.readAt),
    sender: message?.sender ?? null,
  };
};

export const mapAdminConversation = (conversation) => {
  const lastMessage = conversation?.lastMessage;
  const lastText =
    typeof lastMessage === 'string'
      ? lastMessage
      : getChatMessagePreview(lastMessage);

  return {
    id: conversation.id,
    otherUser: {
      id: conversation.user?.id ?? null,
      name: conversation.user?.fullName || conversation.user?.email || 'User',
      avatar: conversation.user?.avatarUrl ?? null,
    },
    lastMessage: lastText,
    lastMessageTime:
      lastMessage?.createdAt || conversation.lastMessageAt || conversation.createdAt || null,
    hasUnread: Number(conversation.unreadCount) > 0,
    online: false,
  };
};

export const mapUserConversation = (conversation, messages = []) => {
  const last = messages.length > 0 ? messages[messages.length - 1] : null;

  return {
    id: conversation?.id || NEW_CONVERSATION_ID,
    otherUser: {
      id: 'support',
      name: SUPPORT_DISPLAY_NAME,
      avatar: null,
    },
    lastMessage: last ? getChatMessagePreview(last) : '',
    lastMessageTime: last?.createdAt || conversation?.lastMessageAt || null,
    hasUnread: false,
    online: false,
  };
};

export const fetchChatInbox = async () => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.CHAT.LIST, {
    params: { limit: 50 },
  });

  if (error) {
    return { data: null, error: getErrorMessage(error, 'Failed to load conversations.') };
  }

  return { data, error: null };
};

export const fetchChatThread = async (conversationId) => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.CHAT.THREAD(conversationId));

  if (error) {
    return { data: null, error: getErrorMessage(error, 'Failed to load messages.') };
  }

  return { data, error: null };
};

export const sendChatMessage = async ({ body = '', imageFile = null, conversationId, userId } = {}) => {
  const trimmedBody = String(body || '').trim();
  let payload;

  if (imageFile instanceof File) {
    const formData = new FormData();
    formData.append('body', trimmedBody);
    formData.append('image', imageFile);
    if (conversationId && conversationId !== NEW_CONVERSATION_ID) {
      formData.append('conversationId', conversationId);
    }
    if (userId) {
      formData.append('userId', userId);
    }
    payload = formData;
  } else {
    payload = { body: trimmedBody };
    if (conversationId && conversationId !== NEW_CONVERSATION_ID) {
      payload.conversationId = conversationId;
    }
    if (userId) {
      payload.userId = userId;
    }
  }

  const { data, error } = await httpMethods.post(API_ENDPOINTS.CHAT.SEND, payload);

  if (error) {
    return { data: null, error: getErrorMessage(error, 'Failed to send message.') };
  }

  return { data, error: null };
};

export const deleteChatConversation = async (conversationId) => {
  const { data, error } = await httpMethods.delete(API_ENDPOINTS.CHAT.DELETE(conversationId));

  if (error) {
    return { data: null, error: getErrorMessage(error, 'Failed to delete conversation.') };
  }

  return { data, error: null };
};
