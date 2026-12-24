import { useEffect, useState } from 'react';
import { EMPTY_CATALOG_SERVICE_DETAILS } from '../components/serviceDetails/serviceDetailsData';
import { fetchPublicServiceDetails } from '../services/publicServices';

const usePublicServiceDetails = (serviceId) => {
  const [details, setDetails] = useState(EMPTY_CATALOG_SERVICE_DETAILS);
  const [isLoading, setIsLoading] = useState(Boolean(serviceId));

  useEffect(() => {
    let isActive = true;

    const loadDetails = async () => {
      if (!serviceId) {
        setDetails(EMPTY_CATALOG_SERVICE_DETAILS);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const result = await fetchPublicServiceDetails(serviceId);

      if (!isActive) {
        return;
      }

      setDetails(result.details ?? EMPTY_CATALOG_SERVICE_DETAILS);
      setIsLoading(false);
    };

    loadDetails();

    return () => {
      isActive = false;
    };
  }, [serviceId]);

  return { details, isLoading };
};

export default usePublicServiceDetails;
