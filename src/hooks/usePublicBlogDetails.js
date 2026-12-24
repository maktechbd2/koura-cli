import { useEffect, useState } from 'react';
import { fetchPublicBlogBySlug, fetchPublicBlogs } from '../services/publicBlogs';

const POPULAR_POST_COUNT = 6;

const usePublicBlogDetails = (slug) => {
  const [post, setPost] = useState(null);
  const [popularPosts, setPopularPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(slug));

  useEffect(() => {
    let isActive = true;

    if (!slug) {
      setPost(null);
      setPopularPosts([]);
      setIsLoading(false);
      return undefined;
    }

    const loadDetails = async () => {
      setIsLoading(true);

      const [detailsResult, listResult] = await Promise.all([
        fetchPublicBlogBySlug(slug),
        fetchPublicBlogs(),
      ]);

      if (!isActive) {
        return;
      }

      setPost(detailsResult.post);
      setPopularPosts(
        listResult.posts
          .filter((item) => item.slug !== slug && item.id !== slug)
          .slice(0, POPULAR_POST_COUNT),
      );
      setIsLoading(false);
    };

    loadDetails();

    return () => {
      isActive = false;
    };
  }, [slug]);

  return { post, popularPosts, isLoading };
};

export default usePublicBlogDetails;
