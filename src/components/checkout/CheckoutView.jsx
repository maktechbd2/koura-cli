import React, { memo } from 'react';
import { Check, Mail, Phone, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import useCheckout from '../../hooks/useCheckout';
import CheckoutDatePicker from './CheckoutDatePicker';
import { formatMoneyAmount } from '../serviceDetails/serviceDetailsData';
import {
  CHECKOUT_ACTIONS_CLASS,
  CHECKOUT_BACK_LINK_CLASS,
  CHECKOUT_CARD_CLASS,
  CHECKOUT_CONFIRM_BUTTON_CLASS,
  CHECKOUT_CONFIRM_ICON_SIZE,
  CHECKOUT_CONTACT_ACTIVE,
  CHECKOUT_CONTACT_CHECK_SIZE,
  CHECKOUT_CONTACT_ICON_SIZE,
  CHECKOUT_CONTACT_ICON_WRAP_ACTIVE,
  CHECKOUT_CONTACT_ICON_WRAP_IDLE,
  CHECKOUT_CONTACT_IDLE,
  CHECKOUT_CONTACT_LABEL_ACTIVE,
  CHECKOUT_CONTACT_LABEL_IDLE,
  CHECKOUT_CONTACT_METHODS,
  CHECKOUT_DATE_HEADING_CLASS,
  CHECKOUT_EMPTY_PLACEHOLDER,
  CHECKOUT_FORM_COLUMN_CLASS,
  CHECKOUT_INPUT_CLASS,
  CHECKOUT_LAYOUT_CLASS,
  CHECKOUT_NESTED_CARD_CLASS,
  CHECKOUT_ORDER_SUMMARY_STICKY_CLASS,
  CHECKOUT_PARAGRAPH_CLASS,
  CHECKOUT_PAYMENT_NOTE_BODY_CLASS,
  CHECKOUT_PAYMENT_NOTE_BOX_CLASS,
  CHECKOUT_PAYMENT_NOTE_LABEL_CLASS,
  CHECKOUT_REVIEW_SURFACE_CLASS,
  CHECKOUT_SECTION_TITLE_CLASS,
  CHECKOUT_SUBHEADING_CLASS,
  CHECKOUT_SUMMARY_COLUMN_CLASS,
  CHECKOUT_THUMBNAIL_SIZE_CLASS,
  CHECKOUT_TIME_BUTTON_ACTIVE,
  CHECKOUT_TIME_BUTTON_IDLE,
  CHECKOUT_UPLOAD_CLASS,
  CHECKOUT_UPLOAD_ICON_SIZE,
} from './checkoutData';

const Field = memo(({ id, label, value, onChange, placeholder, type = 'text' }) => (
  <div className="flex min-w-0 flex-1 flex-col gap-2">
    <label htmlFor={id} className="text-sm text-[#191c1f]">
      {label}
    </label>
    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete={
        id.includes('first-name')
          ? 'given-name'
          : id.includes('email')
            ? 'email'
            : id.includes('phone')
              ? 'tel'
              : id.includes('street')
                ? 'street-address'
                : id.includes('city')
                  ? 'address-level2'
                  : id.includes('zip')
                    ? 'postal-code'
                    : 'on'
      }
      className={CHECKOUT_INPUT_CLASS}
    />
  </div>
));

Field.displayName = 'Field';

const UploadSection = memo(({ copy, photos, onPhotosChange }) => (
  <section className={`checkout-upload-section ${CHECKOUT_NESTED_CARD_CLASS}`}>
    <h2 className={CHECKOUT_SUBHEADING_CLASS}>{copy.uploadTitle}</h2>
    <p className={CHECKOUT_PARAGRAPH_CLASS}>{copy.uploadDescription}</p>
    <label className={`${CHECKOUT_UPLOAD_CLASS} mt-6`}>
      <Upload size={CHECKOUT_UPLOAD_ICON_SIZE} aria-hidden="true" className="mb-3 text-[#99a1af]" />
      <span className="text-base font-semibold leading-6 text-[#6a7282]">{copy.uploadAction}</span>
      <span className="mt-1 text-xs font-medium leading-4 text-[#99a1af]">{copy.uploadTypes}</span>
      <input
        type="file"
        className="sr-only"
        accept="image/jpeg,image/png,video/mp4"
        multiple
        onChange={onPhotosChange}
      />
    </label>
    {photos.length ? (
      <p className="mt-3 text-sm text-[#45556c]">
        {photos.length} file{photos.length === 1 ? '' : 's'} selected
      </p>
    ) : null}
  </section>
));

UploadSection.displayName = 'UploadSection';

const ContactOption = memo(({ icon: Icon, label, isActive, onClick }) => (
  <button
    type="button"
    aria-pressed={isActive}
    onClick={onClick}
    className={isActive ? CHECKOUT_CONTACT_ACTIVE : CHECKOUT_CONTACT_IDLE}
  >
    <span
      className={isActive ? CHECKOUT_CONTACT_ICON_WRAP_ACTIVE : CHECKOUT_CONTACT_ICON_WRAP_IDLE}
    >
      <Icon size={CHECKOUT_CONTACT_ICON_SIZE} aria-hidden="true" />
    </span>
    <span className={isActive ? CHECKOUT_CONTACT_LABEL_ACTIVE : CHECKOUT_CONTACT_LABEL_IDLE}>
      {label}
    </span>
    {isActive ? (
      <Check size={CHECKOUT_CONTACT_CHECK_SIZE} aria-hidden="true" className="text-[#ff6b1a]" />
    ) : null}
  </button>
));

ContactOption.displayName = 'ContactOption';

const ContactMethodSection = memo(({ copy, contactMethod, onSelect }) => (
  <section className={`checkout-contact-section ${CHECKOUT_NESTED_CARD_CLASS}`}>
    <h2 className={CHECKOUT_SUBHEADING_CLASS}>{copy.contactTitle}</h2>
    <p className={CHECKOUT_PARAGRAPH_CLASS}>{copy.contactHint}</p>
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      <ContactOption
        icon={Phone}
        label={copy.phoneSms}
        isActive={contactMethod === CHECKOUT_CONTACT_METHODS.PHONE}
        onClick={() => onSelect(CHECKOUT_CONTACT_METHODS.PHONE)}
      />
      <ContactOption
        icon={Mail}
        label={copy.emailContact}
        isActive={contactMethod === CHECKOUT_CONTACT_METHODS.EMAIL}
        onClick={() => onSelect(CHECKOUT_CONTACT_METHODS.EMAIL)}
      />
    </div>
  </section>
));

ContactMethodSection.displayName = 'ContactMethodSection';

const OrderItemRow = memo(({ item, image }) => (
  <div
    className={`checkout-order-item mt-6 flex items-center gap-3 p-3 ${CHECKOUT_REVIEW_SURFACE_CLASS}`}
  >
    {image.src ? (
      <img
        src={image.src}
        alt={image.alt}
        className={`${CHECKOUT_THUMBNAIL_SIZE_CLASS} shrink-0 rounded-xl object-cover`}
      />
    ) : null}
    <div className="min-w-0 flex-1">
      <p className="text-sm font-semibold leading-5 text-[#0b1e3d]">{item.title}</p>
      <span className="checkout-item-quantity">Qty {item.quantity ?? 1}</span>
    </div>
    <p className="shrink-0 text-base font-bold text-[#0b1e3d]">${item.price}</p>
  </div>
));

OrderItemRow.displayName = 'OrderItemRow';

const PaymentNote = memo(({ label, body }) => (
  <p className={CHECKOUT_PAYMENT_NOTE_BOX_CLASS}>
    <span className={CHECKOUT_PAYMENT_NOTE_LABEL_CLASS}>{label}</span>
    <span className={CHECKOUT_PAYMENT_NOTE_BODY_CLASS}>{body}</span>
  </p>
));

PaymentNote.displayName = 'PaymentNote';

const OrderSummary = memo(({ copy, fields, checkout }) => (
  <aside
    className={`checkout-summary ${CHECKOUT_NESTED_CARD_CLASS} ${CHECKOUT_ORDER_SUMMARY_STICKY_CLASS} ${CHECKOUT_SUMMARY_COLUMN_CLASS}`}
  >
    <h2 className={CHECKOUT_SUBHEADING_CLASS}>{copy.reviewTitle}</h2>
    {checkout.orderItems.length ? (
      checkout.orderItems.map((item) => (
        <OrderItemRow key={item.id} item={item} image={item.image} />
      ))
    ) : (
      <p className="mt-6 text-sm text-gray-500">{copy.emptyCart}</p>
    )}

    <dl
      className={`checkout-review-details mt-6 space-y-1 p-4 text-sm text-[#364153] ${CHECKOUT_REVIEW_SURFACE_CLASS}`}
    >
      <div className="flex justify-between gap-3">
        <dt>{copy.nameLabel}</dt>
        <dd className="font-medium">{fields.firstName || CHECKOUT_EMPTY_PLACEHOLDER}</dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt>{copy.addressLabel}</dt>
        <dd className="min-w-0 text-right font-medium break-words">
          {[fields.street, fields.city, fields.zip].filter(Boolean).join(', ') ||
            CHECKOUT_EMPTY_PLACEHOLDER}
        </dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="shrink-0">{copy.dateTimeLabel}</dt>
        <dd className="min-w-0 text-right font-medium break-words">
          {checkout.selectedDate?.iso} at {checkout.selectedTime}
        </dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt>{copy.contactViaLabel}</dt>
        <dd className="font-medium">{checkout.contactLabel}</dd>
      </div>
    </dl>
    {checkout.orderItems.length ? (
      <div className="checkout-estimated-total">
        <span>{copy.estimatedTotal}</span>
        <strong>${formatMoneyAmount(checkout.orderTotal)}</strong>
      </div>
    ) : null}

    <PaymentNote label={copy.paymentNoteLabel} body={copy.paymentNoteBody} />

    <div className={`checkout-confirm-actions ${CHECKOUT_ACTIONS_CLASS}`}>
      <Link to={checkout.backPath} className={CHECKOUT_BACK_LINK_CLASS}>
        ← {copy.back}
      </Link>
      <button
        type="submit"
        className={CHECKOUT_CONFIRM_BUTTON_CLASS}
        disabled={checkout.isSubmitting}
      >
        <Check size={CHECKOUT_CONFIRM_ICON_SIZE} aria-hidden="true" />
        {checkout.isSubmitting ? 'Confirming...' : copy.confirmPay}
      </button>
    </div>
  </aside>
));

OrderSummary.displayName = 'OrderSummary';

const CheckoutView = memo(() => {
  const checkout = useCheckout();
  const { copy, fields } = checkout;

  return (
    <main className="checkout-main mx-auto min-w-0 max-w-screen-2xl px-4 pb-24 pt-8 sm:px-6 lg:px-8">
      <Link
        to={checkout.backPath}
        className="mb-6 inline-flex items-center text-sm font-medium text-brand-ink hover:text-brand-orange"
      >
        ← {copy.back}
      </Link>
      <div className="checkout-page-heading">
        <span className="home-section-eyebrow">Your booking</span>
        <h1>{copy.seo.title}</h1>
        <p>{copy.seo.description}</p>
      </div>

      <form
        aria-label={copy.formLabel}
        className={`checkout-layout ${CHECKOUT_LAYOUT_CLASS}`}
        onSubmit={checkout.handleConfirm}
      >
        <div
          className={`checkout-form-column ${CHECKOUT_CARD_CLASS} ${CHECKOUT_FORM_COLUMN_CLASS} flex flex-col gap-6`}
        >
          <section className="checkout-personal-section flex flex-col gap-6">
            <h2 className={CHECKOUT_SECTION_TITLE_CLASS}>{copy.personalTitle}</h2>
            <Field
              id="checkout-first-name"
              label={copy.firstName}
              value={fields.firstName}
              onChange={checkout.handleFieldChange('firstName')}
              placeholder={copy.firstNamePlaceholder}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="checkout-email"
                label={copy.email}
                type="email"
                value={fields.email}
                onChange={checkout.handleFieldChange('email')}
                placeholder={copy.emailPlaceholder}
              />
              <Field
                id="checkout-phone"
                type="tel"
                label={copy.phone}
                type="tel"
                value={fields.phone}
                onChange={checkout.handleFieldChange('phone')}
                placeholder={copy.phonePlaceholder}
              />
            </div>
          </section>

          <section className="checkout-schedule-section flex flex-col gap-5">
            <h2 className={CHECKOUT_SECTION_TITLE_CLASS}>{copy.addressTitle}</h2>
            <Field
              id="checkout-street"
              label={copy.street}
              value={fields.street}
              onChange={checkout.handleFieldChange('street')}
              placeholder={copy.streetPlaceholder}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="checkout-city"
                label={copy.city}
                value={fields.city}
                onChange={checkout.handleFieldChange('city')}
                placeholder={copy.cityPlaceholder}
              />
              <Field
                id="checkout-zip"
                label={copy.zip}
                value={fields.zip}
                onChange={checkout.handleFieldChange('zip')}
                placeholder={copy.zipPlaceholder}
              />
            </div>

            <CheckoutDatePicker
              copy={copy}
              dates={checkout.dates}
              bookingFromDate={checkout.bookingFromDate}
              selectedDateId={checkout.selectedDateId}
              monthYearLabel={checkout.monthYearLabel}
              onSelect={checkout.handleSelectDate}
            />

            <div>
              <p className={`${CHECKOUT_DATE_HEADING_CLASS} mb-3`}>{copy.chooseTime}</p>
              <div className="checkout-time-slots flex flex-wrap gap-2">
                {checkout.timeSlots.map((time) => (
                  <button
                    key={time}
                    type="button"
                    aria-pressed={time === checkout.selectedTime}
                    onClick={() => checkout.setSelectedTime(time)}
                    className={
                      time === checkout.selectedTime
                        ? CHECKOUT_TIME_BUTTON_ACTIVE
                        : CHECKOUT_TIME_BUTTON_IDLE
                    }
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <UploadSection
            copy={copy}
            photos={checkout.photos}
            onPhotosChange={checkout.handlePhotosChange}
          />
          <ContactMethodSection
            copy={copy}
            contactMethod={checkout.contactMethod}
            onSelect={checkout.setContactMethod}
          />
        </div>

        <OrderSummary copy={copy} fields={fields} checkout={checkout} />
      </form>
    </main>
  );
});

CheckoutView.displayName = 'CheckoutView';

export default CheckoutView;
