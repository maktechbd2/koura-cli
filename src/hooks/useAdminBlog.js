import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { buildAdminBlogEditRoute, buildAdminBlogNewRoute } from '../config';
import { ADMIN_BLOG_COPY } from '../components/admin/blog/blogCopy';
import { ADMIN_BLOG_PAGE_SIZE } from '../components/admin/blog/blogData';
import {
  clampPage,
  formatBlogPostsCount,
  getPaginationItems,
  getTotalPages,
  removePostById,
  shouldShowBlogPagination,
} from '../components/admin/blog/blogUtils';
import { fetchAdminBlogs } from '../services/adminBlogs';

const useAdminBlog = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [totalPosts, setTotalPosts] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingDeletePostId, setPendingDeletePostId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const loadPosts = async () => {
      setIsLoading(true);

      const result = await fetchAdminBlogs({
        page: currentPage,
        limit: ADMIN_BLOG_PAGE_SIZE,
      });

      if (!isActive) {
        return;
      }

      if (result.error) {
        setPosts([]);
        setTotalPosts(0);
        toast.error(
          result.error?.data?.message ??
            result.error?.message ??
            ADMIN_BLOG_COPY.toasts.loadFailed,
        );
        setIsLoading(false);
        return;
      }

      setPosts(result.posts);
      setTotalPosts(result.total);
      setIsLoading(false);
    };

    loadPosts();

    return () => {
      isActive = false;
    };
  }, [currentPage]);

  const totalPages = useMemo(
    () => getTotalPages(totalPosts, ADMIN_BLOG_PAGE_SIZE),
    [totalPosts],
  );

  const activePage = useMemo(
    () => clampPage(currentPage, totalPages),
    [currentPage, totalPages],
  );

  const postsCountLabel = useMemo(
    () => formatBlogPostsCount(totalPosts),
    [totalPosts],
  );

  const pendingDeletePost = useMemo(
    () => posts.find((post) => post.id === pendingDeletePostId) ?? null,
    [pendingDeletePostId, posts],
  );

  const pagination = useMemo(
    () => ({
      isVisible: shouldShowBlogPagination(totalPosts, ADMIN_BLOG_PAGE_SIZE),
      currentPage: activePage,
      totalPages,
      pageItems: getPaginationItems(activePage, totalPages),
      canGoPrevious: activePage > 1,
      canGoNext: activePage < totalPages,
      onPrevious: () => setCurrentPage((page) => clampPage(page - 1, totalPages)),
      onNext: () => setCurrentPage((page) => clampPage(page + 1, totalPages)),
      onPageChange: (page) => setCurrentPage(clampPage(page, totalPages)),
    }),
    [activePage, totalPages, totalPosts],
  );

  const handleAddBlog = useCallback(() => {
    navigate(buildAdminBlogNewRoute());
  }, [navigate]);

  const handleEditPost = useCallback(
    (postId) => {
      navigate(buildAdminBlogEditRoute(postId));
    },
    [navigate],
  );

  const handleDeletePost = useCallback((postId) => {
    setPendingDeletePostId(postId);
  }, []);

  const handleCloseDeleteModal = useCallback(() => {
    setPendingDeletePostId(null);
  }, []);

  const handleConfirmDeletePost = useCallback(() => {
    if (!pendingDeletePostId) {
      return;
    }

    setPosts((currentPosts) => removePostById(currentPosts, pendingDeletePostId));
    setTotalPosts((count) => Math.max(0, count - 1));
    setPendingDeletePostId(null);
    toast.success(ADMIN_BLOG_COPY.toasts.deleted);
  }, [pendingDeletePostId]);

  return {
    copy: ADMIN_BLOG_COPY,
    postsCountLabel,
    posts,
    pagination,
    deletePostTitle: pendingDeletePost?.title ?? '',
    isDeleteModalOpen: Boolean(pendingDeletePostId),
    onAddBlog: handleAddBlog,
    onEditPost: handleEditPost,
    onDeletePost: handleDeletePost,
    onCloseDeleteModal: handleCloseDeleteModal,
    onConfirmDeletePost: handleConfirmDeletePost,
    isLoading,
  };
};

export default useAdminBlog;
