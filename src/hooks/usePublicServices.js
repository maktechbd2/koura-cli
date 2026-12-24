import { useEffect, useState } from 'react';
import { fetchAllPublicServices } from '../services/publicServices';

const usePublicServices = (catalogTitle) => {
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const loadServices = async () => {
      setIsLoading(true);
      const result = await fetchAllPublicServices();

      if (!isActive) {
        return;
      }

      const nextServices = catalogTitle
        ? result.services.filter((service) => service.catalogTitle === catalogTitle)
        : result.services;

      setServices(nextServices);
      setIsLoading(false);
    };

    loadServices();

    return () => {
      isActive = false;
    };
  }, [catalogTitle]);

  return { services, isLoading };
};

export default usePublicServices;
