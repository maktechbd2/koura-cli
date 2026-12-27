import { ImagePlus, Send } from 'lucide-react';
import { CHAT_IMAGE_ACCEPT } from '../../../services/chat';
import { ChatPendingImagePreview } from '../../chat/ChatImageComponents';
import {
  BOOKINGS_CHAT_COMPOSER_ROW_CLASS,
  BOOKINGS_CHAT_COMPOSER_WRAP_CLASS,
  BOOKINGS_CHAT_CREATE_OFFER_CLASS,
  BOOKINGS_CHAT_INPUT_CLASS,
  BOOKINGS_CHAT_INPUT_SHELL_CLASS,
  BOOKINGS_CHAT_SEND_BUTTON_CLASS,
  BOOKINGS_CHAT_SEND_ICON_SIZE,
  BOOKINGS_CHAT_SEND_LABEL_CLASS,
} from './bookingsChatData';

const BookingsChatComposer = ({
  copy,
  inputRef,
  fileInputRef,
  inputValue,
  pendingImageFile,
  pendingImagePreviewUrl,
  isSending = false,
  onChange,
  onKeyDown,
  onSend,
  onCreateOffer,
  onOpenImagePicker,
  onImageFileChange,
  onClearSelectedImage,
}) => (
  <div className={BOOKINGS_CHAT_COMPOSER_WRAP_CLASS} data-testid="bookings-chat-composer">
    <ChatPendingImagePreview
      previewUrl={pendingImagePreviewUrl}
      fileName={pendingImageFile?.name}
      onRemove={onClearSelectedImage}
    />
    <div className={BOOKINGS_CHAT_COMPOSER_ROW_CLASS}>
      <div className={BOOKINGS_CHAT_INPUT_SHELL_CLASS}>
        <button type="button" onClick={onCreateOffer} className={BOOKINGS_CHAT_CREATE_OFFER_CLASS}>
          {copy.createOffer}
        </button>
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
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6b7280] transition-colors hover:bg-[#fff3ec] hover:text-[#fc6f32] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ImagePlus size={18} aria-hidden="true" />
        </button>
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          disabled={isSending}
          onChange={onChange}
          onKeyDown={onKeyDown}
          placeholder={copy.inputPlaceholder}
          aria-label={copy.inputLabel}
          className={BOOKINGS_CHAT_INPUT_CLASS}
        />
      </div>
      <button
        type="button"
        onClick={onSend}
        disabled={(!inputValue.trim() && !pendingImageFile) || isSending}
        aria-label={copy.sendLabel}
        className={`${BOOKINGS_CHAT_SEND_BUTTON_CLASS} ${
          (inputValue.trim() || pendingImageFile) && !isSending
            ? 'text-[#FB6500] hover:text-[#e05a00]'
            : 'text-[#98a2b3] hover:text-[#FB6500]'
        }`}
      >
        <Send size={BOOKINGS_CHAT_SEND_ICON_SIZE} aria-hidden="true" />
        <span className={BOOKINGS_CHAT_SEND_LABEL_CLASS}>{copy.sendSmsLabel}</span>
      </button>
    </div>
  </div>
);

export default BookingsChatComposer;
