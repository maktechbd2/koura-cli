import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ADMIN_SERVICE_DETAILS_COPY } from '../components/admin/serviceDetails/adminServiceDetailsCopy';
import { buildAdminServiceDetailsViewModel } from '../components/admin/serviceDetails/adminServiceDetailsUtils';
import { fetchAdminServiceById } from '../services/adminServices';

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

      const { details: nextDetails, error } = await fetchAdminServiceById(serviceId);

      if (!isActive) {
        return;
      }

      if (error || !nextDetails) {
        setDetails(null);
        setIsLoading(false);
        toast.error(
          error?.data?.message ??
            error?.message ??
            ADMIN_SERVICE_DETAILS_COPY.toasts?.loadFailed ??
            'Failed to load service details.',
        );
        return;
      }

      setDetails(buildAdminServiceDetailsViewModel(nextDetails));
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
