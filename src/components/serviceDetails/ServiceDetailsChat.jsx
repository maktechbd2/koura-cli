import React, { memo, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FileText, MessageCircle, Minus, Send, X, Maximize2, Minimize2 } from 'lucide-react';
import useServiceDetailsChat from '../../hooks/useServiceDetailsChat';
import { SERVICE_CHAT_PRO, SERVICE_CHAT_SEED_MESSAGES } from './serviceDetailsData';

const MessageList = ({ messages }) =>
  messages.map((message) => (
    <div key={message.id} className={`service-chat-message is-${message.type}`}>
      <p>{message.text}</p>
      {message.time ? <time>{message.time}</time> : null}
    </div>
  ));

const OfferCard = ({ offer, copy }) => (
  <article className="service-chat-offer">
    <div className="service-chat-offer-heading">
      <span className="service-chat-offer-icon">
        <FileText size={18} aria-hidden="true" />
      </span>
      <div>
        <h3>{copy.title}</h3>
        <span className="service-chat-offer-status">{copy.status}</span>
      </div>
    </div>
    <div className="service-chat-offer-booking">
      <span>{copy.bookingIdLabel}</span>
      <strong>{offer.bookingId}</strong>
    </div>
    <table>
      <thead>
        <tr>
          <th scope="col">{copy.itemColumn}</th>
          <th scope="col">{copy.qtyColumn}</th>
          <th scope="col">{copy.costColumn}</th>
        </tr>
      </thead>
      <tbody>
        {offer.lineItems.map((item) => (
          <tr key={item.id}>
            <td>{item.item}</td>
            <td>{item.quantity}</td>
            <td>{item.costLabel}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" colSpan={2}>
            {copy.totalLabel}
          </th>
          <td>{offer.totalLabel}</td>
        </tr>
      </tfoot>
    </table>
  </article>
);

const ServiceDetailsChat = memo(({ service, selectedPackage, onClose }) => {
  const chat = useServiceDetailsChat({ service, selectedPackage });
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
            <MessageList messages={chat.messages.slice(0, SERVICE_CHAT_SEED_MESSAGES.length)} />
            <OfferCard offer={chat.offer} copy={chat.copy.offerCard} />
            <MessageList messages={chat.messages.slice(SERVICE_CHAT_SEED_MESSAGES.length)} />
          </div>
          <div className="service-chat-composer">
            <label className="sr-only" htmlFor="service-chat-message">
              {chat.copy.inputLabel}
            </label>
            <textarea
              id="service-chat-message"
              ref={chat.inputRef}
              rows={1}
              value={chat.inputValue}
              onChange={chat.handleInputChange}
              onKeyDown={chat.handleKeyDown}
              placeholder={chat.copy.inputPlaceholder}
            />
            <button
              type="button"
              onClick={chat.handleSend}
              disabled={!chat.inputValue.trim()}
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
