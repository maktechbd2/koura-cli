import React, { memo, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, X } from 'lucide-react';

export const ChatImageLightbox = memo(({ src, alt = 'Chat attachment', onClose }) => {
  useEffect(() => {
    if (!src) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose, src]);

  if (!src) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
      className="fixed inset-0 z-[140] flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close image preview"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-black/80 backdrop-blur-xs"
      />
      <div className="relative z-10 flex max-h-[90vh] max-w-[92vw] flex-col items-end gap-2">
        <div className="flex items-center gap-2">
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/25"
          >
            <ExternalLink size={14} aria-hidden="true" />
            Open
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image preview"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <img
          src={src}
          alt={alt}
          className="max-h-[82vh] max-w-[90vw] rounded-xl bg-black/30 object-contain shadow-2xl"
        />
      </div>
    </div>,
    document.body,
  );
});

ChatImageLightbox.displayName = 'ChatImageLightbox';

export const ChatMessageImage = memo(({ src, alt = 'Uploaded chat photo', className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!src) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="View full image"
        className={`group block cursor-pointer overflow-hidden rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange ${className}`}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="max-h-56 w-auto max-w-full rounded-xl object-cover transition-transform duration-150 group-hover:scale-[1.01]"
        />
      </button>
      {isOpen ? (
        <ChatImageLightbox src={src} alt={alt} onClose={() => setIsOpen(false)} />
      ) : null}
    </>
  );
});

ChatMessageImage.displayName = 'ChatMessageImage';

export const ChatPendingImagePreview = memo(({ previewUrl, fileName, onRemove, className = '' }) => {
  if (!previewUrl) return null;

  return (
    <div
      className={`mb-2 flex w-fit max-w-full sm:max-w-[320px] items-center gap-2.5 rounded-xl border border-gray-200 bg-white/95 px-2.5 py-2 shadow-xs ${className}`}
      data-testid="chat-pending-image"
    >
      <img
        src={previewUrl}
        alt={fileName || 'Selected photo preview'}
        className="size-12 shrink-0 rounded-lg object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-gray-800">{fileName || 'Selected photo'}</p>
        <p className="text-[11px] text-gray-400">Ready to send</p>
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove selected image"
        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-red-600"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
});

ChatPendingImagePreview.displayName = 'ChatPendingImagePreview';
