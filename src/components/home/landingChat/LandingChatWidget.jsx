import React, { memo, useEffect, useRef } from 'react';
import { Bot, ImagePlus, Send, X } from 'lucide-react';
import useLandingChatScrollIsolation from '../../../hooks/useLandingChatScrollIsolation';
import { CHAT_IMAGE_ACCEPT } from '../../../services/chat';
import {
  ChatMessageImage,
  ChatPendingImagePreview,
} from '../../chat/ChatImageComponents';
import { LANDING_CHAT_COPY } from './landingChatCopy';
import {
  LANDING_CHAT_ASSISTANT_BUBBLE_CLASS,
  LANDING_CHAT_CLOSE_ICON_SIZE,
  LANDING_CHAT_COMPOSER_ROW_CLASS,
  LANDING_CHAT_COMPOSER_WRAP_CLASS,
  LANDING_CHAT_HEADER_CLASS,
  LANDING_CHAT_HEADER_ICON_SIZE,
  LANDING_CHAT_INPUT_CLASS,
  LANDING_CHAT_MESSAGE_TYPES,
  LANDING_CHAT_MESSAGES_CLASS,
  LANDING_CHAT_PANEL_CLASS,
  LANDING_CHAT_SEND_BUTTON_CLASS,
  LANDING_CHAT_SEND_ICON_SIZE,
  LANDING_CHAT_TIME_CLASS,
  LANDING_CHAT_TITLE_CLASS,
  LANDING_CHAT_USER_BUBBLE_CLASS,
  LANDING_CHAT_USER_TIME_CLASS,
} from './landingChatData';
import LandingChatOfferCard from './LandingChatOfferCard';
import LandingChatProductsMessage from './LandingChatProductsMessage';

const AssistantMessage = memo(({ message }) => (
  <div className="flex justify-start">
    <div className={LANDING_CHAT_ASSISTANT_BUBBLE_CLASS}>
      {message.imageUrl ? (
        <ChatMessageImage src={message.imageUrl} className={message.text ? 'mb-2' : 'mb-1'} />
      ) : null}
      {message.text ? <p>{message.text}</p> : null}
      <p className={LANDING_CHAT_TIME_CLASS}>{message.time}</p>
    </div>
  </div>
));

AssistantMessage.displayName = 'AssistantMessage';

const UserMessage = memo(({ message }) => (
  <div className="flex justify-end">
    <div className={LANDING_CHAT_USER_BUBBLE_CLASS}>
      {message.imageUrl ? (
        <ChatMessageImage src={message.imageUrl} className={message.text ? 'mb-2' : 'mb-1'} />
      ) : null}
      {message.text ? <p>{message.text}</p> : null}
      <p className={LANDING_CHAT_USER_TIME_CLASS}>{message.time}</p>
    </div>
  </div>
));

UserMessage.displayName = 'UserMessage';

const LandingChatMessage = memo(({ message }) => {
  if (message.type === LANDING_CHAT_MESSAGE_TYPES.PRODUCTS) {
    return <LandingChatProductsMessage message={message} />;
  }

  if (message.type === LANDING_CHAT_MESSAGE_TYPES.USER) {
    return <UserMessage message={message} />;
  }

  return <AssistantMessage message={message} />;
});

LandingChatMessage.displayName = 'LandingChatMessage';

const LandingChatMessagesSkeleton = memo(() => (
  <div className="flex flex-col gap-3" aria-busy="true" aria-label={LANDING_CHAT_COPY.loadingMessage}>
    <div className="flex justify-start">
      <div className="w-[72%] animate-pulse rounded-2xl bg-white/80 p-3 shadow-xs">
        <div className="h-3.5 w-5/6 rounded bg-[#eadcc6]" />
        <div className="mt-2 h-3.5 w-3/5 rounded bg-[#f2e8d7]" />
        <div className="mt-2 h-2.5 w-12 rounded bg-[#f2e8d7]" />
      </div>
    </div>
    <div className="flex justify-end">
      <div className="w-[62%] animate-pulse rounded-2xl bg-[#f3d8b3]/70 p-3">
        <div className="h-3.5 w-4/5 rounded bg-[#e8c698]" />
        <div className="mt-2 h-2.5 w-10 rounded bg-[#e8c698]" />
      </div>
    </div>
    <div className="flex justify-start">
      <div className="w-[66%] animate-pulse rounded-2xl bg-white/80 p-3 shadow-xs">
        <div className="h-3.5 w-full rounded bg-[#eadcc6]" />
        <div className="mt-2 h-3.5 w-1/2 rounded bg-[#f2e8d7]" />
        <div className="mt-2 h-2.5 w-12 rounded bg-[#f2e8d7]" />
      </div>
    </div>
  </div>
));

LandingChatMessagesSkeleton.displayName = 'LandingChatMessagesSkeleton';

const LandingChatComposer = memo(
  ({
    inputRef,
    fileInputRef,
    inputValue,
    pendingImageFile,
    pendingImagePreviewUrl,
    isSending = false,
    onChange,
    onKeyDown,
    onSend,
    onOpenImagePicker,
    onImageFileChange,
    onClearSelectedImage,
  }) => (
    <div className={LANDING_CHAT_COMPOSER_WRAP_CLASS}>
      <div className={LANDING_CHAT_COMPOSER_ROW_CLASS}>
        <input
          ref={fileInputRef}
          type="file"
          accept={CHAT_IMAGE_ACCEPT}
          onChange={onImageFileChange}
          className="hidden"
          aria-label="Upload chat photo"
        />
        <button
          type="button"
          onClick={onOpenImagePicker}
          disabled={isSending}
          aria-label="Attach photo"
          title="Attach photo"
          className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#e7d6ba] bg-white text-[#8a6d3b] transition-colors hover:border-[#d68c0f] hover:text-[#d68c0f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d68c0f] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ImagePlus size={18} aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <ChatPendingImagePreview
            previewUrl={pendingImagePreviewUrl}
            fileName={pendingImageFile?.name}
            onRemove={onClearSelectedImage}
            className="border-[#f0dec2] bg-[#fffdf8]"
          />
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            disabled={isSending}
            onChange={onChange}
            onKeyDown={onKeyDown}
            placeholder={LANDING_CHAT_COPY.inputPlaceholder}
            aria-label={LANDING_CHAT_COPY.inputLabel}
            className={`${LANDING_CHAT_INPUT_CLASS} w-full`}
          />
        </div>
        <button
          type="button"
          onClick={onSend}
          disabled={(!inputValue.trim() && !pendingImageFile) || isSending}
          aria-label={LANDING_CHAT_COPY.sendLabel}
          className={LANDING_CHAT_SEND_BUTTON_CLASS}
        >
          <Send size={LANDING_CHAT_SEND_ICON_SIZE} aria-hidden="true" />
        </button>
      </div>
    </div>
  ),
);

LandingChatComposer.displayName = 'LandingChatComposer';

const LandingChatWidget = memo(
  ({
    messages,
    isLoading = false,
    isSending = false,
    offer = null,
    isPayingOffer = false,
    inputValue,
    inputRef,
    fileInputRef,
    pendingImageFile = null,
    pendingImagePreviewUrl = null,
    onClose,
    onInputChange,
    onSend,
    onKeyDown,
    onPayOffer,
    onOpenImagePicker,
    onImageFileChange,
    onClearSelectedImage,
  }) => {
    const panelRef = useRef(null);
    const messagesRef = useRef(null);
    useLandingChatScrollIsolation(panelRef, messagesRef);
    useEffect(() => {
      const messagesElement = messagesRef.current;
      if (!messagesElement) return;
      messagesElement.scrollTop = messagesElement.scrollHeight;
    }, [messages.length, offer?.bookingId, offer?.lineItems?.length]);

    return (
      <section
        ref={panelRef}
        role="region"
        aria-label={LANDING_CHAT_COPY.regionLabel}
        className={LANDING_CHAT_PANEL_CLASS}
      >
        <header className={LANDING_CHAT_HEADER_CLASS}>
          <div className="flex min-w-0 items-center gap-2">
            <Bot size={LANDING_CHAT_HEADER_ICON_SIZE} className="shrink-0 text-white" aria-hidden="true" />
            <h2 className={LANDING_CHAT_TITLE_CLASS}>{LANDING_CHAT_COPY.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={LANDING_CHAT_COPY.closeLabel}
            className="cursor-pointer rounded-md p-1 text-white transition-colors hover:text-[#fef5e7] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X size={LANDING_CHAT_CLOSE_ICON_SIZE} aria-hidden="true" />
          </button>
        </header>

        <div ref={messagesRef} className={LANDING_CHAT_MESSAGES_CLASS}>
          {isLoading ? (
            <LandingChatMessagesSkeleton />
          ) : messages.length === 0 ? (
            <p className="text-sm text-[#898e99]">{LANDING_CHAT_COPY.promptMessage}</p>
          ) : (
            messages.map((message) => (
              <LandingChatMessage key={message.id} message={message} />
            ))
          )}
          {!isLoading && offer ? (
            <LandingChatOfferCard offer={offer} isPaying={isPayingOffer} onPayNow={onPayOffer} />
          ) : null}
        </div>

        <LandingChatComposer
          inputRef={inputRef}
          fileInputRef={fileInputRef}
          inputValue={inputValue}
          pendingImageFile={pendingImageFile}
          pendingImagePreviewUrl={pendingImagePreviewUrl}
          isSending={isSending}
          onChange={onInputChange}
          onKeyDown={onKeyDown}
          onSend={onSend}
          onOpenImagePicker={onOpenImagePicker}
          onImageFileChange={onImageFileChange}
          onClearSelectedImage={onClearSelectedImage}
        />
      </section>
    );
  },
);

LandingChatWidget.displayName = 'LandingChatWidget';

export default LandingChatWidget;
