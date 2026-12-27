export const MESSAGE_POLL_MS = 20000;
export const ROOM_POLL_MS = 30000;
export const ORDER_POLL_MS = 30000;
export const TYPING_STOP_MS = 1500;

export const getInitials = (name = '') =>
  name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

export const formatMsgTime = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatSidebarTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

export const normalizeRoom = (room) => ({
  id: room.id,
  otherUser: {
    id: room.otherUser?.id ?? room.user?.id ?? null,
    name: room.otherUser?.name ?? room.user?.fullName ?? 'Unknown',
    avatar: room.otherUser?.avatar ?? room.user?.avatarUrl ?? null,
  },
  lastMessage: room.lastMessage ?? '',
  lastMessageTime: room.lastMessageTime ?? room.lastMessageAt ?? null,
  hasUnread: Boolean(room.hasUnread),
  online: Boolean(room.online),
});

export const normalizeMessage = (msg, currentUserId) => ({
  id: msg.id,
  type: String(msg.sender?.id) === String(currentUserId) ? 'sent' : 'received',
  text: msg.text ?? msg.content ?? msg.body ?? '',
  time: formatMsgTime(msg.createdAt),
  createdAt: msg.createdAt ?? null,
  senderId: msg.sender?.id,
  isRead: Boolean(msg.isRead ?? msg.readAt),
});

export const CONVERSATION_DAY_TYPE = 'day';

export const formatConversationTimestamp = (iso) => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  return {
    dateLabel: date.toLocaleDateString([], {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }),
    timeLabel: date.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    }),
  };
};

const conversationDayKey = (iso) => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toDateString();
};

export const computePositions = (messages) =>
  messages.map((msg, i) => {
    const prev = messages[i - 1];
    const next = messages[i + 1];
    const samePrev = prev && prev.type === msg.type;
    const sameNext = next && next.type === msg.type;
    let position;
    if (!samePrev && !sameNext) position = 'single';
    else if (!samePrev && sameNext) position = 'first';
    else if (samePrev && sameNext) position = 'middle';
    else position = 'last';
    return { ...msg, position };
  });

export const getBubbleCorners = (type, position) => {
  if (type === 'received') {
    if (position === 'single') return 'rounded-2xl';
    if (position === 'first') {
      return 'rounded-tl-2xl rounded-tr-2xl rounded-br-2xl rounded-bl-md';
    }
    if (position === 'middle') {
      return 'rounded-tl-md rounded-tr-2xl rounded-br-2xl rounded-bl-md';
    }
    return 'rounded-tl-md rounded-tr-2xl rounded-br-2xl rounded-bl-2xl';
  }
  if (position === 'single') return 'rounded-2xl';
  if (position === 'first') {
    return 'rounded-tl-2xl rounded-tr-2xl rounded-br-md rounded-bl-2xl';
  }
  if (position === 'middle') {
    return 'rounded-tl-2xl rounded-tr-md rounded-br-md rounded-bl-2xl';
  }
  return 'rounded-tl-2xl rounded-tr-md rounded-br-2xl rounded-bl-2xl';
};

/** Groups consecutive bubbles; inserts a centered day stamp when the calendar day changes. */
export const groupMessages = (messages) => {
  const positioned = computePositions(messages);
  const groups = [];
  let current = null;
  let lastDayKey = null;

  for (const msg of positioned) {
    const msgDayKey = conversationDayKey(msg.createdAt);
    if (msgDayKey && msgDayKey !== lastDayKey) {
      const stamp = formatConversationTimestamp(msg.createdAt);
      if (stamp) {
        groups.push({
          type: CONVERSATION_DAY_TYPE,
          id: `day-${msgDayKey}`,
          dateLabel: stamp.dateLabel,
          timeLabel: stamp.timeLabel,
        });
        current = null;
      }
      lastDayKey = msgDayKey;
    }

    if (!current || current.type !== msg.type) {
      current = { type: msg.type, messages: [msg] };
      groups.push(current);
    } else {
      current.messages.push(msg);
    }
  }
  return groups;
};
