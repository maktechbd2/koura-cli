import React, { memo, useCallback } from 'react';
import CheckoutButton from '../common/CheckoutButton';
import { Send, ArrowLeft, Trash2, ImagePlus } from 'lucide-react';
import { useChatPanel } from '../../hooks/useChatPanel';
import { CHAT_IMAGE_ACCEPT } from '../../services/chat';
import ChatDeleteModal from './ChatDeleteModal';
import { ChatMessageImage, ChatPendingImagePreview } from './ChatImageComponents';
import {
  getInitials,
  formatSidebarTime,
  getBubbleCorners,
  CONVERSATION_DAY_TYPE,
} from './chatUtils';

const CONVERSATION_DAY_CLASS =
  'flex flex-wrap items-center justify-center gap-1.5 py-1 text-[11px] font-medium tracking-[0.3px] text-gray-400';

const Avatar = memo(({ src, name, size = 'md', online }) => {
  const sizeClass = size === 'sm' ? 'size-9' : 'size-12';
  const rounded = size === 'sm' ? 'rounded-full' : 'rounded-2xl';
  return (
    <div className={`relative shrink-0 ${sizeClass}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizeClass} ${rounded} object-cover`}
          loading="lazy"
        />
      ) : (
        <div
          className={`${sizeClass} ${rounded} bg-orange-100 flex items-center justify-center text-orange-600 font-semibold text-sm select-none`}
        >
          {getInitials(name)}
        </div>
      )}
      {online === true && (
        <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-white bg-green-500" />
      )}
    </div>
  );
});
Avatar.displayName = 'Avatar';

const ConversationItem = memo(({ room, isActive, onClick, showOnline }) => {
  const handleClick = useCallback(() => onClick(room.id), [room.id, onClick]);
  return (
    <button
      type="button"
      onClick={handleClick}
      className={`w-full flex gap-3 items-start px-4 py-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-500 cursor-pointer ${
        isActive ? 'bg-white' : 'bg-gray-200 hover:bg-gray-100'
      }`}
      aria-pressed={isActive}
    >
      <Avatar
        src={room.otherUser.avatar}
        name={room.otherUser.name}
        online={showOnline ? room.online : undefined}
      />
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-[16px] text-gray-900 tracking-[0.286px] truncate leading-normal">
            {room.otherUser.name}
          </span>
          {room.lastMessageTime && (
            <span className="text-xs text-gray-400 shrink-0">
              {formatSidebarTime(room.lastMessageTime)}
            </span>
          )}
        </div>
        <p
          className={`text-[14px] leading-5 line-clamp-1 ${
            room.hasUnread ? 'font-semibold text-gray-800' : 'text-gray-500'
          }`}
        >
          {room.lastMessage || 'No messages yet'}
        </p>
        {room.hasUnread && <span className="self-end size-2 rounded-full bg-orange-500" />}
      </div>
    </button>
  );
});
ConversationItem.displayName = 'ConversationItem';

const ReceivedGroup = memo(({ messages }) => (
  <div className="flex flex-col gap-1 items-start">
    {messages.map((msg) => (
      <div
        key={msg.id}
        className={`bg-bubble-received px-3.5 py-2 ${getBubbleCorners('received', msg.position)} max-w-[75vw] sm:max-w-[70%] lg:max-w-[65%]`}
      >
        {msg.imageUrl ? (
          <ChatMessageImage src={msg.imageUrl} className={msg.text ? 'mb-2' : 'mb-1'} />
        ) : null}
        <div className="flex items-end justify-end gap-2">
          {msg.text ? (
            <p className="min-w-0 flex-1 text-slate-800 text-sm leading-5 tracking-[0.2px] font-poppins wrap-break-word">
              {msg.text}
            </p>
          ) : null}
          {msg.time && (
            <span className="shrink-0 pb-0.5 text-[10px] leading-none text-gray-400">{msg.time}</span>
          )}
        </div>
      </div>
    ))}
  </div>
));
ReceivedGroup.displayName = 'ReceivedGroup';

const SentGroup = memo(({ messages }) => (
  <div className="flex flex-col gap-1 items-end">
    {messages.map((msg) => (
      <div
        key={msg.id}
        className={`bg-bubble-sent px-3.5 py-2 ${getBubbleCorners('sent', msg.position)} max-w-[75vw] sm:max-w-[70%] lg:max-w-[65%]`}
      >
        {msg.imageUrl ? (
          <ChatMessageImage src={msg.imageUrl} className={msg.text ? 'mb-2' : 'mb-1'} />
        ) : null}
        <div className="flex items-end justify-end gap-2">
          {msg.text ? (
            <p className="min-w-0 flex-1 text-slate-800 text-sm leading-5 tracking-[0.2px] font-poppins wrap-break-word">
              {msg.text}
            </p>
          ) : null}
          {msg.time && (
            <span className="shrink-0 pb-0.5 text-[10px] leading-none text-gray-400">{msg.time}</span>
          )}
        </div>
      </div>
    ))}
  </div>
));
SentGroup.displayName = 'SentGroup';

const ConversationDayStamp = memo(({ dateLabel, timeLabel }) => (
  <div className="flex w-full justify-center" role="separator" aria-label={`${dateLabel}, ${timeLabel}`}>
    <div className={CONVERSATION_DAY_CLASS}>
      <span className="whitespace-nowrap">{dateLabel}</span>
      <span className="size-1 shrink-0 rounded-full bg-gray-400" aria-hidden="true" />
      <span className="whitespace-nowrap">{timeLabel}</span>
    </div>
  </div>
));
ConversationDayStamp.displayName = 'ConversationDayStamp';

const ChatPanel = memo(({ className = '', style, mode = 'user' }) => {
  const {
    isAdmin,
    rooms,
    activeRoomId,
    activeRoom,
    loadingRooms,
    loadingMsgs,
    isOtherTyping,
    inputValue,
    showSidebar,
    messagesEndRef,
    inputRef,
    messageGroups,
    handleSelectRoom,
    handleInputChange,
    handleSend,
    handleKeyDown,
    handleBackToSidebar,
    isDeleteModalOpen,
    isDeleting,
    isSending,
    pendingImageFile,
    pendingImagePreviewUrl,
    fileInputRef,
    openImagePicker,
    handleImageFileChange,
    clearSelectedImage,
    handleRequestDelete,
    handleCloseDeleteModal,
    handleConfirmDelete,
    materialOffer,
    handlePayMaterialOffer,
  } = useChatPanel(mode);

  return (
    <div
      className={`flex min-h-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 shadow-sm ${className}`}
      style={style}
    >
      <aside
        className={`${
          showSidebar ? 'flex' : 'hidden'
        } min-h-0 w-full shrink-0 flex-col border-r border-gray-200 lg:flex lg:w-76.5`}
        aria-label="Conversations"
      >
        <div className="flex h-20 shrink-0 items-center bg-gray-200 px-4">
          <span className="text-base font-medium leading-normal tracking-[0.352px] text-gray-900">
            {isAdmin ? 'All Conversations' : 'Messages'}
          </span>
        </div>

        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain scrollbar-light"
          role="list"
          aria-label="Conversations"
          data-lenis-prevent
        >
          {loadingRooms ? (
            <p className="text-center text-gray-400 py-10 text-sm" role="status">
              Loading…
            </p>
          ) : rooms.length === 0 ? (
            <p className="text-center text-gray-400 py-10 text-sm">No conversations yet.</p>
          ) : (
            rooms.map((room) => (
              <div key={room.id} role="listitem">
                <ConversationItem
                  room={room}
                  isActive={room.id === activeRoomId}
                  onClick={handleSelectRoom}
                  showOnline={!isAdmin}
                />
              </div>
            ))
          )}
        </div>
      </aside>

      <section
        className={`${!showSidebar ? 'flex' : 'hidden'} min-h-0 min-w-0 flex-1 flex-col lg:flex`}
        aria-label={`Conversation with ${activeRoom?.otherUser?.name ?? ''}`}
      >
        <div className="flex h-20 shrink-0 items-center gap-3 border-b border-gray-200 bg-gray-200 px-4">
          <button
            type="button"
            onClick={handleBackToSidebar}
            className="lg:hidden text-gray-900 hover:text-orange-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded cursor-pointer"
            aria-label="Back to conversations"
          >
            <ArrowLeft size={22} />
          </button>

          {activeRoom ? (
            <>
              <Avatar
                src={activeRoom.otherUser.avatar}
                name={activeRoom.otherUser.name}
                size="sm"
                online={isAdmin ? undefined : activeRoom.online}
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium text-lg sm:text-xl text-gray-900 tracking-[0.44px] leading-none">
                  {activeRoom.otherUser.name}
                </span>
                {isAdmin ? (
                  <span className="mt-0.5 text-xs text-gray-400">
                    {isOtherTyping ? 'Typing…' : 'User'}
                  </span>
                ) : (
                  (isOtherTyping || activeRoom.online) && (
                    <span className="mt-0.5 text-xs text-gray-400">
                      {isOtherTyping ? 'Typing…' : 'Online'}
                    </span>
                  )
                )}
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={handleRequestDelete}
                  disabled={isDeleting}
                  aria-label="Delete conversation"
                  className="ml-auto flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-white hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              )}
            </>
          ) : (
            <span className="text-gray-400 text-sm">Select a conversation</span>
          )}
        </div>

        <div
          className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-y-contain px-4 py-3 scrollbar-light sm:px-6"
          aria-live="polite"
          aria-label="Messages"
          data-lenis-prevent
        >
          {loadingMsgs ? (
            <p className="text-center text-gray-400 py-10 text-sm" role="status">
              Loading messages…
            </p>
          ) : !activeRoomId ? (
            <p className="text-center text-gray-400 py-10 text-sm">
              Select a conversation to start chatting.
            </p>
          ) : messageGroups.length === 0 ? (
            <p className="text-center text-gray-400 py-10 text-sm">No messages yet. Say hello!</p>
          ) : (
            messageGroups.map((group, gi) => {
              if (group.type === CONVERSATION_DAY_TYPE) {
                return (
                  <ConversationDayStamp
                    key={group.id ?? `day-${gi}`}
                    dateLabel={group.dateLabel}
                    timeLabel={group.timeLabel}
                  />
                );
              }
              return group.type === 'received' ? (
                <ReceivedGroup key={gi} messages={group.messages} />
              ) : (
                <SentGroup key={gi} messages={group.messages} />
              );
            })
          )}
          {!isAdmin && materialOffer ? (
            <article className="mt-2 rounded-xl border border-orange-200 bg-orange-50 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Offer Card</h3>
                  <p className="text-xs text-gray-500">Pending Response</p>
                </div>
                <p className="text-xs font-semibold text-gray-700">{materialOffer.bookingId}</p>
              </div>
              <table className="mt-3 w-full table-fixed border-collapse text-sm">
                <thead>
                  <tr className="text-xs font-semibold text-gray-500">
                    <th className="w-[58%] py-1 text-left">Item</th>
                    <th className="w-[20%] py-1 text-center">Qty</th>
                    <th className="py-1 text-right">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {materialOffer.lineItems.map((lineItem) => (
                    <tr key={lineItem.id}>
                      <td className="py-1.5 pr-2 text-gray-700">{lineItem.item}</td>
                      <td className="py-1.5 text-center text-gray-700">{lineItem.quantity}</td>
                      <td className="py-1.5 text-right font-semibold text-gray-900">
                        {lineItem.costLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-bold text-gray-900">
                    <th className="pt-2 text-left" colSpan={2}>
                      Total
                    </th>
                    <td className="pt-2 text-right">{materialOffer.totalLabel}</td>
                  </tr>
                </tfoot>
              </table>
              {materialOffer.lineItems.length > 0 ? (
                <CheckoutButton
                  onClick={handlePayMaterialOffer}
                  className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  Pay Now
                </CheckoutButton>
              ) : null}
            </article>
          ) : null}
          <div ref={messagesEndRef} aria-hidden="true" />
        </div>

        <div className="shrink-0 px-4 sm:px-6 py-4 sm:py-5 bg-gray-50">
          <div className="flex gap-2.5 sm:gap-3 items-end">
            <input
              ref={fileInputRef}
              type="file"
              accept={CHAT_IMAGE_ACCEPT}
              onChange={handleImageFileChange}
              className="hidden"
              aria-label="Upload chat photo"
            />
            <button
              type="button"
              onClick={openImagePicker}
              disabled={!activeRoomId || isSending}
              aria-label="Attach photo"
              title="Attach photo"
              className="flex size-13 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-gray-500 shadow-[0px_2px_8px_0px_rgba(0,0,0,0.14)] transition-colors hover:text-brand-orange focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ImagePlus size={20} aria-hidden="true" />
            </button>
            <div className="min-w-0 flex-1">
              <ChatPendingImagePreview
                previewUrl={pendingImagePreviewUrl}
                fileName={pendingImageFile?.name}
                onRemove={() => clearSelectedImage()}
              />
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Type a message…"
                aria-label="Type a message"
                disabled={!activeRoomId || isSending}
                className="h-13 w-full rounded-full bg-white px-5 text-sm tracking-[0.5px] text-slate-800 shadow-[0px_2px_8px_0px_rgba(0,0,0,0.14)] outline-none placeholder-gray-400 transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-orange disabled:opacity-50"
              />
            </div>
            <button
              type="button"
              onClick={handleSend}
              disabled={(!inputValue.trim() && !pendingImageFile) || !activeRoomId || isSending}
              aria-label="Send message"
              className={`flex size-13 shrink-0 cursor-pointer flex-col items-center justify-center rounded-full bg-white shadow-[0px_2px_8px_0px_rgba(0,0,0,0.14)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange disabled:cursor-not-allowed disabled:opacity-40 ${
                (inputValue.trim() || pendingImageFile) && activeRoomId && !isSending
                  ? 'text-[#FB6500] hover:text-[#e05a00]'
                  : 'text-gray-400 hover:text-[#FB6500]'
              }`}
            >
              <Send size={18} aria-hidden="true" />
              <span className="text-[10px] font-semibold tracking-[0.5px] leading-none mt-0.5 select-none">
                SMS
              </span>
            </button>
          </div>
        </div>
      </section>
      {isAdmin && isDeleteModalOpen ? (
        <ChatDeleteModal
          userName={activeRoom?.otherUser?.name}
          isDeleting={isDeleting}
          onClose={handleCloseDeleteModal}
          onConfirm={handleConfirmDelete}
        />
      ) : null}
    </div>
  );
});
ChatPanel.displayName = 'ChatPanel';

export default ChatPanel;
