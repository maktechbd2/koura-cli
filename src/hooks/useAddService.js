import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';

const getCartItem = ({
  id,
  price,
  title,
  serviceId,
  packageId,
  image,
  duration,
  category,
  needsMaterials,
  recycleOldMaterials,
  recycleSurcharge,
  additionalFeatureSurcharge,
  extraQuantity,
  zipCode,
  sizeId,
  optionId,
  preferredContact,
}) => ({
  id,
  price,
  title,
  ...(serviceId !== undefined ? { serviceId } : {}),
  ...(packageId !== undefined ? { packageId } : {}),
  ...(image !== undefined ? { image } : {}),
  ...(duration !== undefined ? { duration } : {}),
  ...(category !== undefined ? { category } : {}),
  ...(needsMaterials !== undefined ? { needsMaterials } : {}),
  ...(recycleOldMaterials !== undefined ? { recycleOldMaterials } : {}),
  ...(recycleSurcharge !== undefined ? { recycleSurcharge } : {}),
  ...(additionalFeatureSurcharge !== undefined ? { additionalFeatureSurcharge } : {}),
  ...(extraQuantity !== undefined ? { extraQuantity } : {}),
  ...(zipCode !== undefined ? { zipCode } : {}),
  ...(sizeId !== undefined ? { sizeId } : {}),
  ...(optionId !== undefined ? { optionId } : {}),
  ...(preferredContact !== undefined ? { preferredContact } : {}),
});

const useAddService = () => {
  const dispatch = useDispatch();

  return useCallback(
    (service) => {
      dispatch(addToCart(getCartItem(service)));
    },
    [dispatch],
  );
};

export default useAddService;
