import { useEffect, useState } from 'react';
import { CATEGORY_ITEMS } from '../components/home/landingData';
import {
  fetchPublicCategories,
  subscribePublicCategories,
} from '../services/publicCategories';

const usePublicCategories = () => {
  const [categories, setCategories] = useState(CATEGORY_ITEMS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const unsubscribe = subscribePublicCategories((nextCategories) => {
      if (isActive) {
        setCategories(nextCategories);
      }
    });

    const loadCategories = async () => {
      const result = await fetchPublicCategories();

      if (!isActive) {
        return;
      }

      if (Array.isArray(result.categories) && result.categories.length > 0) {
        setCategories(result.categories);
      }

      setIsLoading(false);
    };

    loadCategories();

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, []);

  return { categories, isLoading };
};

export default usePublicCategories;
