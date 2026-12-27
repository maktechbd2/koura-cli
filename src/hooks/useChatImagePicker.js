import { useCallback, useEffect, useRef, useState } from 'react';
import { validateChatImageFile } from '../services/chat';
import { showWarningToast } from '../utils/notify';

const useChatImagePicker = () => {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const fileInputRef = useRef(null);
  const previewUrlRef = useRef(null);

  previewUrlRef.current = imagePreviewUrl;

  useEffect(
    () => () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    },
    [],
  );

  const openImagePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const clearSelectedImage = useCallback(({ revoke = true } = {}) => {
    if (revoke && previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = null;
    setImageFile(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleImageFileChange = useCallback((event) => {
    const file = event.target?.files?.[0] ?? null;
    if (event.target) {
      event.target.value = '';
    }
    if (!file) return;

    const validationError = validateChatImageFile(file);
    if (validationError) {
      showWarningToast(validationError);
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const nextPreviewUrl = URL.createObjectURL(file);
    previewUrlRef.current = nextPreviewUrl;
    setImageFile(file);
    setImagePreviewUrl(nextPreviewUrl);
  }, []);

  return {
    imageFile,
    imagePreviewUrl,
    fileInputRef,
    openImagePicker,
    handleImageFileChange,
    clearSelectedImage,
  };
};

export default useChatImagePicker;
