import { useEffect, useState } from 'react';
import { fetchPublicBlogs } from '../services/publicBlogs';

const usePublicBlogs = () => {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const loadPosts = async () => {
      setIsLoading(true);
      const result = await fetchPublicBlogs();

      if (!isActive) {
        return;
      }

      setPosts(result.posts);
      setIsLoading(false);
    };

    loadPosts();

    return () => {
      isActive = false;
    };
  }, []);

  return { posts, isLoading };
};

export default usePublicBlogs;
