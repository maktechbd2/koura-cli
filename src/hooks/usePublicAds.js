import { useEffect, useState } from 'react';
import { fetchPublicAds } from '../services/publicAds';

const usePublicAds = () => {
  const [ads, setAds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const loadAds = async () => {
      setIsLoading(true);
      const result = await fetchPublicAds();

      if (!isActive) {
        return;
      }

      setAds(result.ads);
      setIsLoading(false);
    };

    loadAds();

    return () => {
      isActive = false;
    };
  }, []);

  return { ads, isLoading };
};

export default usePublicAds;
