import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SERVICE_DETAILS_CONTENT } from './serviceDetailsCopy';
import { POSTED_MEDIA_DEFAULT_IMAGE } from '../../services/postedMediaStore';
import {
  FIRST_PHOTO_NUMBER,
  HERO_FRAME_CLASS,
  HERO_IMAGE_CLASS,
  HERO_IMAGE_HEIGHT,
  HERO_IMAGE_WIDTH,
  INITIAL_IMAGE_INDEX,
  THUMBNAIL_IMAGE_CLASS,
  THUMBNAIL_IMAGE_HEIGHT,
  buildGalleryImageList,
} from './serviceDetailsData';

const SELECTED_THUMBNAIL_CLASS =
  'min-w-0 w-full overflow-hidden rounded-lg ring-2 ring-brand-orange focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange';
const IDLE_THUMBNAIL_CLASS =
  'min-w-0 w-full overflow-hidden rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange';

const GalleryThumbnail = memo(({ image, imageAlt, imageIndex, isSelected, onSelectImage }) => {
  const handleSelect = useCallback(() => {
    onSelectImage(imageIndex);
  }, [imageIndex, onSelectImage]);

  return (
    <button
      type="button"
      onClick={handleSelect}
      aria-label={SERVICE_DETAILS_CONTENT.gallery.thumbnailLabel(imageIndex + FIRST_PHOTO_NUMBER)}
      aria-pressed={isSelected}
      className={isSelected ? SELECTED_THUMBNAIL_CLASS : IDLE_THUMBNAIL_CLASS}
    >
      <img
        src={image}
        alt={imageAlt}
        width={HERO_IMAGE_WIDTH}
        height={THUMBNAIL_IMAGE_HEIGHT}
        className={THUMBNAIL_IMAGE_CLASS}
      />
    </button>
  );
});

GalleryThumbnail.displayName = 'GalleryThumbnail';

const ServiceDetailsGallery = memo(({ image, imageAlt, images }) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(INITIAL_IMAGE_INDEX);
  const [failedImages, setFailedImages] = useState(() => new Set());
  const touchStartX = useRef(null);
  const galleryImages = useMemo(() => {
    if (Array.isArray(images) && images.length > 0) {
      return images.filter(Boolean);
    }

    return buildGalleryImageList(image || POSTED_MEDIA_DEFAULT_IMAGE);
  }, [image, images]);
  const activeImageIndex = Math.min(selectedImageIndex, Math.max(galleryImages.length - 1, 0));
  const heroImage = galleryImages[activeImageIndex] ?? image;
  const changePhoto = useCallback(
    (direction) => {
      if (galleryImages.length <= 1) return;
      setSelectedImageIndex(
        (current) => (current + direction + galleryImages.length) % galleryImages.length,
      );
    },
    [galleryImages.length],
  );

  return (
    <div
      className="service-detail-gallery"
      role="region"
      aria-label="Service photos"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          changePhoto(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <div
        className={`service-detail-hero ${HERO_FRAME_CLASS}`}
        onTouchStart={(event) => {
          touchStartX.current = event.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const endX = event.changedTouches[0]?.clientX;
          if (
            touchStartX.current !== null &&
            endX !== undefined &&
            Math.abs(endX - touchStartX.current) > 40
          )
            changePhoto(endX < touchStartX.current ? 1 : -1);
          touchStartX.current = null;
        }}
      >
        <img
          src={
            failedImages.has(heroImage)
              ? POSTED_MEDIA_DEFAULT_IMAGE
              : heroImage || POSTED_MEDIA_DEFAULT_IMAGE
          }
          onError={() =>
            setFailedImages((current) =>
              current.has(heroImage) ? current : new Set([...current, heroImage]),
            )
          }
          alt={imageAlt}
          width={HERO_IMAGE_WIDTH}
          height={HERO_IMAGE_HEIGHT}
          className={HERO_IMAGE_CLASS}
        />
        <button
          type="button"
          className="service-detail-gallery-arrow is-previous"
          aria-label="Previous photo"
          onClick={() => changePhoto(-1)}
          disabled={galleryImages.length <= 1}
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="service-detail-gallery-arrow is-next"
          aria-label="Next photo"
          onClick={() => changePhoto(1)}
          disabled={galleryImages.length <= 1}
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>
        <span className="service-detail-photo-count" aria-live="polite" aria-atomic="true">
          {activeImageIndex + 1} / {galleryImages.length}
        </span>
      </div>
      {galleryImages.length > 0 ? (
        <div className="service-detail-thumbnails">
          {galleryImages.map((galleryImage, imageIndex) => (
            <GalleryThumbnail
              key={`${galleryImage}-${imageIndex}`}
              image={galleryImage}
              imageAlt={imageAlt}
              imageIndex={imageIndex}
              isSelected={activeImageIndex === imageIndex}
              onSelectImage={setSelectedImageIndex}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
});

ServiceDetailsGallery.displayName = 'ServiceDetailsGallery';

export default ServiceDetailsGallery;
