import React, { memo, useEffect, useRef, useState } from 'react';
import CheckoutButton from '../common/CheckoutButton';
import { createPortal } from 'react-dom';
import { ImagePlus, MessageCircle, Minus, Send, X, Maximize2, Minimize2 } from 'lucide-react';
import useServiceDetailsChat from '../../hooks/useServiceDetailsChat';
import { CHAT_IMAGE_ACCEPT } from '../../services/chat';
import { ChatMessageImage, ChatPendingImagePreview } from '../chat/ChatImageComponents';
import { SERVICE_CHAT_PRO } from './serviceDetailsData';

const MessageList = ({ messages }) =>
  messages.map((message) => (
    <div key={message.id} className={`service-chat-message is-${message.type}`}>
      {message.imageUrl ? (
        <ChatMessageImage src={message.imageUrl} className={message.text ? 'mb-2' : 'mb-1'} />
      ) : null}
      {message.text ? <p>{message.text}</p> : null}
      {message.time ? <time>{message.time}</time> : null}
    </div>
  ));

const ServiceDetailsChat = memo(({ service, selectedPackage, onClose }) => {
  const chat = useServiceDetailsChat();
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const scrollRef = useRef(null);
  useEffect(() => {
    const previousFocus = document.activeElement;
    return () => {
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);
  useEffect(() => {
    if (!isMinimized && scrollRef.current)
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [chat.messages.length, isMinimized]);
  useEffect(() => {
    chat.inputRef.current?.focus();
  }, [chat.inputRef, isMinimized]);
  return createPortal(
    <div
      className={`home-marketplace service-chat-dock${isExpanded && !isMinimized ? ' is-expanded' : ''}`}
      role="region"
      aria-label={chat.copy.regionLabel}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          if (isExpanded) setIsExpanded(false);
          else onClose();
        }
      }}
    >
      {isMinimized ? (
        <div className="service-chat-minimized">
          <button type="button" onClick={() => setIsMinimized(false)}>
            <MessageCircle size={20} aria-hidden="true" />
            Chat with {SERVICE_CHAT_PRO.name}
          </button>
          <button type="button" aria-label={chat.copy.closeLabel} onClick={onClose}>
            <X size={17} />
          </button>
        </div>
      ) : (
        <section className="service-chat-window" id="service-chat-window">
          <header className="service-chat-header">
            <span className="service-chat-avatar" aria-hidden="true">
              {SERVICE_CHAT_PRO.name.charAt(0)}
              <i />
            </span>
            <div className="service-chat-header-copy">
              <h2>{SERVICE_CHAT_PRO.name}</h2>
              <p>
                {chat.copy.activeStatus} <span aria-hidden="true">·</span> Service professional
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsExpanded((current) => !current)}
              aria-label={isExpanded ? 'Restore chat size' : 'Expand chat'}
              aria-expanded={isExpanded}
              aria-controls="service-chat-window"
              title={isExpanded ? 'Restore chat size' : 'Expand chat'}
            >
              {isExpanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
            <button type="button" onClick={() => setIsMinimized(true)} aria-label="Minimize chat">
              <Minus size={18} />
            </button>
            <button type="button" onClick={onClose} aria-label={chat.copy.closeLabel}>
              <X size={18} />
            </button>
          </header>
          <div className="service-chat-context">
            <MessageCircle size={14} aria-hidden="true" />
            <span>{service.title}</span>
            <span>{selectedPackage.title}</span>
          </div>
          <div
            className="service-chat-messages"
            ref={scrollRef}
            role="log"
            aria-label="Conversation"
            aria-live="polite"
          >
            <p className="service-chat-date">
              {chat.timestamp.dateLabel} · {chat.timestamp.timeLabel}
            </p>
            {chat.isLoading ? (
              <p className="service-chat-date">Loading messages…</p>
            ) : chat.messages.length === 0 ? (
              <p className="service-chat-date">No messages yet. Say hello!</p>
            ) : (
              <MessageList messages={chat.messages} />
            )}
            {chat.offer ? (
              <article className="service-chat-offer">
                <div className="service-chat-offer-heading">
                  <div>
                    <h3>{chat.copy.offerCard.title}</h3>
                    <span className="service-chat-offer-status">{chat.copy.offerCard.status}</span>
                  </div>
                </div>
                <div className="service-chat-offer-booking">
                  <span>{chat.copy.offerCard.bookingIdLabel}</span>
                  <strong>{chat.offer.bookingId}</strong>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>{chat.copy.offerCard.itemColumn}</th>
                      <th>{chat.copy.offerCard.qtyColumn}</th>
                      <th>{chat.copy.offerCard.costColumn}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chat.offer.lineItems.map((lineItem) => (
                      <tr key={lineItem.id}>
                        <td>{lineItem.item}</td>
                        <td>{lineItem.quantity}</td>
                        <td>{lineItem.costLabel}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th colSpan={2}>{chat.copy.offerCard.totalLabel}</th>
                      <td>{chat.offer.totalLabel}</td>
                    </tr>
                  </tfoot>
                </table>
                {chat.offer.lineItems.length > 0 ? (
                  <CheckoutButton className="service-chat-offer-pay" onClick={chat.handlePayOffer}>
                    {chat.copy.offerCard.payNow}
                  </CheckoutButton>
                ) : null}
              </article>
            ) : null}
          </div>
          <div className="service-chat-composer">
            <input
              ref={chat.fileInputRef}
              type="file"
              accept={CHAT_IMAGE_ACCEPT}
              onChange={chat.handleImageFileChange}
              className="hidden"
              aria-label="Upload chat photo"
            />
            <button
              type="button"
              onClick={chat.openImagePicker}
              disabled={chat.isSending}
              aria-label="Attach photo"
              title="Attach photo"
            >
              <ImagePlus size={18} aria-hidden="true" />
            </button>
            <div className="min-w-0 flex-1">
              <ChatPendingImagePreview
                previewUrl={chat.pendingImagePreviewUrl}
                fileName={chat.pendingImageFile?.name}
                onRemove={() => chat.clearSelectedImage()}
              />
              <label className="sr-only" htmlFor="service-chat-message">
                {chat.copy.inputLabel}
              </label>
              <textarea
                id="service-chat-message"
                ref={chat.inputRef}
                rows={1}
                value={chat.inputValue}
                disabled={chat.isSending}
                onChange={chat.handleInputChange}
                onKeyDown={chat.handleKeyDown}
                placeholder={chat.copy.inputPlaceholder}
                className="w-full"
              />
            </div>
            <button
              type="button"
              onClick={chat.handleSend}
              disabled={(!chat.inputValue.trim() && !chat.pendingImageFile) || chat.isSending}
              aria-label={chat.copy.sendLabel}
            >
              <Send size={18} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}
    </div>,
    document.body,
  );
});
ServiceDetailsChat.displayName = 'ServiceDetailsChat';
export default ServiceDetailsChat;
