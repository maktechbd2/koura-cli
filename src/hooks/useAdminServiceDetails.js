import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ADMIN_SERVICE_DETAILS_COPY } from '../components/admin/serviceDetails/adminServiceDetailsCopy';
import { buildAdminServiceDetailsViewModel } from '../components/admin/serviceDetails/adminServiceDetailsUtils';
import { fetchAdminServiceById } from '../services/adminServices';
import { fetchServiceReviews } from '../services/reviews';
import { showWarningToast } from '../utils/notify';

const useAdminServiceDetails = () => {
  const { serviceId } = useParams();
  const [details, setDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(serviceId));

  useEffect(() => {
    let isActive = true;

    if (!serviceId) {
      setDetails(null);
      setIsLoading(false);
      return undefined;
    }

    const loadDetails = async () => {
      setIsLoading(true);

      const [{ details: nextDetails, error }, reviewsResult] = await Promise.all([
        fetchAdminServiceById(serviceId),
        fetchServiceReviews({ serviceId, page: 1, limit: 50 }),
      ]);

      if (!isActive) {
        return;
      }

      if (error || !nextDetails) {
        setDetails(null);
        setIsLoading(false);
        showWarningToast(
          error?.data?.message ??
            error?.message ??
            ADMIN_SERVICE_DETAILS_COPY.toasts?.loadFailed ??
            'Failed to load service details.',
        );
        return;
      }

      const mergedDetails = reviewsResult.error
        ? nextDetails
        : {
            ...nextDetails,
            ratingSummary: reviewsResult.ratingSummary,
            ratingDistribution: reviewsResult.ratingDistribution,
            reviews: reviewsResult.reviews,
          };

      setDetails(buildAdminServiceDetailsViewModel(mergedDetails));
      setIsLoading(false);
    };

    loadDetails();

    return () => {
      isActive = false;
    };
  }, [serviceId]);

  return {
    copy: ADMIN_SERVICE_DETAILS_COPY,
    details,
    isLoading,
  };
};

export default useAdminServiceDetails;
