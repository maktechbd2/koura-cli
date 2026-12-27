import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../config';
import { selectIsAuthenticated, selectUser } from '../store/slices/authSlice';
import { clearCart } from '../store/slices/cartSlice';
import useAddService from './useAddService';
import { SERVICE_DETAILS_CONTENT } from '../components/serviceDetails/serviceDetailsCopy';
import {
  CONTACT_METHODS,
  SERVICE_PACKAGES,
  UNSELECTED_CONTACT_METHOD,
  applyRecycleSurchargeToPackages,
  computeRecycleSurcharge,
  createConfirmedCartItem,
  roundMoney,
} from '../components/serviceDetails/serviceDetailsData';
import useAdditionalFeatureQty from '../components/serviceDetails/additionalFeatureQty/useAdditionalFeatureQty';
import { applyAdditionalFeatureSurchargeToPackages } from '../components/serviceDetails/additionalFeatureQty/additionalFeatureQtyUtils';
import { createNeedMaterialsBooking } from '../services/bookings';
import { showSuccessToast, showWarningToast } from '../utils/notify';

const BOOKING_ACTION = {
  SELECT_PACKAGE: 'SELECT_PACKAGE',
  SET_NEEDS_MATERIALS: 'SET_NEEDS_MATERIALS',
  TOGGLE_RECYCLE: 'TOGGLE_RECYCLE',
  OPEN_ZIP_PANEL: 'OPEN_ZIP_PANEL',
  CLOSE_ZIP_PANEL: 'CLOSE_ZIP_PANEL',
  CHANGE_ZIP_CODE: 'CHANGE_ZIP_CODE',
  SELECT_CONTACT_METHOD: 'SELECT_CONTACT_METHOD',
  CLOSE_CHAT: 'CLOSE_CHAT',
  OPEN_ACCOUNT: 'OPEN_ACCOUNT',
  OPEN_MANUAL_SIGN_UP: 'OPEN_MANUAL_SIGN_UP',
  CLOSE_ACCOUNT: 'CLOSE_ACCOUNT',
  COMPLETE_CONFIRMATION: 'COMPLETE_CONFIRMATION',
};

const PENDING_NEED_MATERIALS_KEY = 'koura.needMaterialsBooking';

const createBookingState = () => ({
  selectedPackageId: SERVICE_PACKAGES.STANDARD,
  needsMaterials: true,
  recycleOldMaterials: false,
  isZipPanelOpen: true,
  zipCode: '',
  zipApplied: false,
  isContactMethodVisible: false,
  isChatOpen: false,
  isSignUpMethodsOpen: false,
  isAccountOpen: false,
  selectedContactMethod: UNSELECTED_CONTACT_METHOD,
});

const bookingReducer = (state, action) => {
  switch (action.type) {
    case BOOKING_ACTION.SELECT_PACKAGE:
      return { ...state, selectedPackageId: action.packageId };
    case BOOKING_ACTION.SET_NEEDS_MATERIALS:
      if (action.needsMaterials) {
        return {
          ...state,
          needsMaterials: true,
          isZipPanelOpen: true,
          isAccountOpen: false,
          isSignUpMethodsOpen: false,
        };
      }

      return {
        ...state,
        needsMaterials: false,
        isZipPanelOpen: false,
        zipApplied: false,
        isContactMethodVisible: false,
        isChatOpen: false,
        isSignUpMethodsOpen: false,
        isAccountOpen: false,
        selectedContactMethod: UNSELECTED_CONTACT_METHOD,
      };
    case BOOKING_ACTION.TOGGLE_RECYCLE:
      return { ...state, recycleOldMaterials: !state.recycleOldMaterials };
    case BOOKING_ACTION.OPEN_ZIP_PANEL:
      return { ...state, isZipPanelOpen: true, isAccountOpen: false, isSignUpMethodsOpen: false };
    case BOOKING_ACTION.CLOSE_ZIP_PANEL:
      return { ...state, isZipPanelOpen: false };
    case BOOKING_ACTION.CHANGE_ZIP_CODE:
      return { ...state, zipCode: action.zipCode };
    case BOOKING_ACTION.SELECT_CONTACT_METHOD:
      return {
        ...state,
        selectedContactMethod: action.contactMethod,
        isChatOpen: Boolean(action.openChat) && action.contactMethod === CONTACT_METHODS.CHAT,
        isSignUpMethodsOpen: false,
        isAccountOpen: false,
      };
    case BOOKING_ACTION.CLOSE_CHAT:
      return {
        ...state,
        isChatOpen: false,
        selectedContactMethod: UNSELECTED_CONTACT_METHOD,
      };
    case BOOKING_ACTION.OPEN_ACCOUNT:
      return {
        ...state,
        isAccountOpen: true,
        isSignUpMethodsOpen: false,
        isZipPanelOpen: false,
        isChatOpen: false,
      };
    case BOOKING_ACTION.OPEN_MANUAL_SIGN_UP:
      return {
        ...state,
        isAccountOpen: true,
        isSignUpMethodsOpen: false,
      };
    case BOOKING_ACTION.CLOSE_ACCOUNT:
      return {
        ...state,
        isAccountOpen: false,
        isSignUpMethodsOpen: false,
        selectedContactMethod: UNSELECTED_CONTACT_METHOD,
      };
    case BOOKING_ACTION.COMPLETE_CONFIRMATION:
      return {
        ...state,
        isZipPanelOpen: false,
        zipApplied: true,
        isContactMethodVisible: true,
      };
    default:
      return state;
  }
};

const getCheckoutNavigationState = (location) => ({
  from: `${location.pathname}${location.search}`,
});

const US_ZIP_PATTERN = /^\d{5}(-\d{4})?$/;

const readPendingNeedMaterials = () => {
  try {
    return JSON.parse(sessionStorage.getItem(PENDING_NEED_MATERIALS_KEY) || 'null');
  } catch {
    return null;
  }
};

const writePendingNeedMaterials = (payload) => {
  sessionStorage.setItem(PENDING_NEED_MATERIALS_KEY, JSON.stringify(payload));
};

const clearPendingNeedMaterials = () => {
  sessionStorage.removeItem(PENDING_NEED_MATERIALS_KEY);
};

const useServiceBooking = (
  service,
  packages,
  { additionalFeatures = [], selectedVariantId = '', variantKind = '' } = {},
) => {
  const addService = useAddService();
  const dispatchAuth = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const [state, dispatch] = useReducer(bookingReducer, undefined, createBookingState);
  const creatingRef = useRef(false);

  const selectedPackage =
    packages.find((servicePackage) => servicePackage.id === state.selectedPackageId) ?? packages[0];

  const featureQty = useAdditionalFeatureQty({
    additionalFeatures,
    selectedPackageId: state.selectedPackageId,
    selectedPackagePrice: selectedPackage?.price,
  });

  const laborPrice = useMemo(
    () => roundMoney(Number(selectedPackage?.price || 0) + featureQty.surcharge),
    [featureQty.surcharge, selectedPackage?.price],
  );

  const recycleSurcharge = useMemo(
    () => (state.recycleOldMaterials ? computeRecycleSurcharge(laborPrice) : 0),
    [laborPrice, state.recycleOldMaterials],
  );

  const pricedPackages = useMemo(() => {
    const withFeatureQty = applyAdditionalFeatureSurchargeToPackages(
      packages,
      featureQty.feature,
      featureQty.quantity,
    );
    return applyRecycleSurchargeToPackages(withFeatureQty, state.recycleOldMaterials);
  }, [featureQty.feature, featureQty.quantity, packages, state.recycleOldMaterials]);

  const addConfirmedItem = useCallback(
    (zipCode = '', preferredContact = '') => {
      dispatchAuth(clearCart());
      addService(
        createConfirmedCartItem({
          service,
          selectedPackage,
          needsMaterials: state.needsMaterials,
          recycleOldMaterials: state.recycleOldMaterials,
          additionalFeatureSurcharge: featureQty.surcharge,
          extraQuantity: featureQty.quantity,
          zipCode,
          sizeId: variantKind === 'sizes' ? selectedVariantId : '',
          optionId: variantKind === 'options' ? selectedVariantId : '',
          preferredContact,
        }),
      );
    },
    [
      addService,
      dispatchAuth,
      featureQty.quantity,
      featureQty.surcharge,
      selectedPackage,
      selectedVariantId,
      service,
      state.needsMaterials,
      state.recycleOldMaterials,
      variantKind,
    ],
  );

  const buildNeedMaterialsItem = useCallback(
    (zipCode, preferredContact) =>
      createConfirmedCartItem({
        service,
        selectedPackage,
        needsMaterials: true,
        recycleOldMaterials: state.recycleOldMaterials,
        additionalFeatureSurcharge: featureQty.surcharge,
        extraQuantity: featureQty.quantity,
        zipCode,
        sizeId: variantKind === 'sizes' ? selectedVariantId : '',
        optionId: variantKind === 'options' ? selectedVariantId : '',
        preferredContact,
      }),
    [
      featureQty.quantity,
      featureQty.surcharge,
      selectedPackage,
      selectedVariantId,
      service,
      state.recycleOldMaterials,
      variantKind,
    ],
  );

  const submitNeedMaterialsBooking = useCallback(
    async ({ zipCode, preferredContact, item }) => {
      if (creatingRef.current) {
        return false;
      }

      creatingRef.current = true;
      const result = await createNeedMaterialsBooking({
        user,
        item: item || buildNeedMaterialsItem(zipCode, preferredContact),
        preferredContact,
      });
      creatingRef.current = false;

      if (result.error) {
        showWarningToast(result.error);
        return false;
      }

      clearPendingNeedMaterials();
      dispatchAuth(clearCart());
      showSuccessToast(SERVICE_DETAILS_CONTENT.booking.success);
      return true;
    },
    [buildNeedMaterialsItem, dispatchAuth, user],
  );

  useEffect(() => {
    if (!isAuthenticated || !service?.id) {
      return undefined;
    }

    const pending = readPendingNeedMaterials();
    if (!pending || pending.serviceId !== service.id || !pending.preferredContact) {
      return undefined;
    }

    let cancelled = false;

    const completePendingBooking = async () => {
      const created = await submitNeedMaterialsBooking({
        zipCode: pending.zipCode,
        preferredContact: pending.preferredContact,
        item: pending,
      });
      if (cancelled || !created) {
        return;
      }
      if (pending.preferredContact === CONTACT_METHODS.CHAT) {
        dispatch({
          type: BOOKING_ACTION.SELECT_CONTACT_METHOD,
          contactMethod: CONTACT_METHODS.CHAT,
          openChat: true,
        });
        return;
      }
      navigate(ROUTES.ORDERS);
    };

    completePendingBooking();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, navigate, service?.id, submitNeedMaterialsBooking]);

  const handleSelectPackage = useCallback((packageId) => {
    dispatch({ type: BOOKING_ACTION.SELECT_PACKAGE, packageId });
  }, []);

  const handleNeedMaterials = useCallback(() => {
    dispatch({ type: BOOKING_ACTION.SET_NEEDS_MATERIALS, needsMaterials: true });
  }, []);

  const handleHaveMaterials = useCallback(() => {
    dispatch({ type: BOOKING_ACTION.SET_NEEDS_MATERIALS, needsMaterials: false });
  }, []);

  const handleToggleRecycle = useCallback(() => {
    dispatch({ type: BOOKING_ACTION.TOGGLE_RECYCLE });
  }, []);

  const handleConfirmJob = useCallback(() => {
    if (!state.needsMaterials) {
      addConfirmedItem();
      if (isAuthenticated) {
        navigate(ROUTES.CHECKOUT, { state: getCheckoutNavigationState(location) });
        return;
      }
      dispatch({ type: BOOKING_ACTION.OPEN_ACCOUNT });
      return;
    }

    const zipCode = String(state.zipCode || '').trim();
    if (!US_ZIP_PATTERN.test(zipCode) || !state.zipApplied) {
      showWarningToast('Enter a valid US zip code.');
      dispatch({ type: BOOKING_ACTION.OPEN_ZIP_PANEL });
      return;
    }

    if (!state.selectedContactMethod) {
      showWarningToast('Select a preferred contact method.');
      return;
    }

    const item = buildNeedMaterialsItem(zipCode, state.selectedContactMethod);
    addConfirmedItem(zipCode, state.selectedContactMethod);

    if (!isAuthenticated) {
      writePendingNeedMaterials({
        ...item,
        preferredContact: state.selectedContactMethod,
      });
      navigate(ROUTES.LOGIN, { state: { from: location } });
      return;
    }

    submitNeedMaterialsBooking({
      zipCode,
      preferredContact: state.selectedContactMethod,
      item,
    }).then((created) => {
      if (!created) {
        return;
      }
      if (state.selectedContactMethod === CONTACT_METHODS.CHAT) {
        dispatch({
          type: BOOKING_ACTION.SELECT_CONTACT_METHOD,
          contactMethod: CONTACT_METHODS.CHAT,
          openChat: true,
        });
        return;
      }
      navigate(ROUTES.ORDERS);
    });
  }, [
    addConfirmedItem,
    buildNeedMaterialsItem,
    isAuthenticated,
    location,
    navigate,
    state.needsMaterials,
    state.selectedContactMethod,
    state.zipApplied,
    state.zipCode,
    submitNeedMaterialsBooking,
  ]);

  const handleCloseZipPanel = useCallback(() => {
    dispatch({ type: BOOKING_ACTION.CLOSE_ZIP_PANEL });
  }, []);

  const handleZipCodeChange = useCallback((event) => {
    dispatch({ type: BOOKING_ACTION.CHANGE_ZIP_CODE, zipCode: event.target.value });
  }, []);

  const handleSelectContactMethod = useCallback((contactMethod) => {
    dispatch({ type: BOOKING_ACTION.SELECT_CONTACT_METHOD, contactMethod });
  }, []);

  const handleCloseChat = useCallback(() => {
    dispatch({ type: BOOKING_ACTION.CLOSE_CHAT });
  }, []);

  const handleCloseAccount = useCallback(() => {
    dispatch({ type: BOOKING_ACTION.CLOSE_ACCOUNT });
  }, []);

  const handleManualSignUp = useCallback(() => {
    dispatch({ type: BOOKING_ACTION.OPEN_MANUAL_SIGN_UP });
  }, []);

  const handleAccountComplete = useCallback(() => {
    navigate(ROUTES.LOGIN, { state: { from: location } });
  }, [location, navigate]);

  const handleSubmitZip = useCallback(
    (event) => {
      event.preventDefault();
      const zipCode = String(state.zipCode || '').trim();
      if (!US_ZIP_PATTERN.test(zipCode)) {
        showWarningToast('Enter a valid US zip code.');
        return;
      }

      dispatch({ type: BOOKING_ACTION.COMPLETE_CONFIRMATION });
    },
    [state.zipCode],
  );

  return {
    selectedPackageId: state.selectedPackageId,
    selectedPackage,
    pricedPackages,
    recycleSurcharge,
    featureQty,
    needsMaterials: state.needsMaterials,
    recycleOldMaterials: state.recycleOldMaterials,
    isZipPanelOpen: state.isZipPanelOpen,
    zipCode: state.zipCode,
    isContactMethodVisible: state.isContactMethodVisible,
    canConfirmNeedMaterials: Boolean(state.zipApplied && state.selectedContactMethod),
    isChatOpen: state.isChatOpen,
    isSignUpMethodsOpen: state.isSignUpMethodsOpen,
    isAccountOpen: state.isAccountOpen,
    selectedContactMethod: state.selectedContactMethod,
    handleSelectPackage,
    handleNeedMaterials,
    handleHaveMaterials,
    handleToggleRecycle,
    handleConfirmJob,
    handleCloseZipPanel,
    handleZipCodeChange,
    handleSubmitZip,
    handleSelectContactMethod,
    handleCloseChat,
    handleCloseAccount,
    handleManualSignUp,
    handleAccountComplete,
  };
};

export default useServiceBooking;
