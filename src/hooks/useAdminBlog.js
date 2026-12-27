import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { deleteAdminBlog, fetchAdminBlogs } from '../services/adminBlogs';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const cachedBlogPages = new Map();

const useAdminBlog = () => {
  const navigate = useNavigate();
  const initialCache = cachedBlogPages.get(1);
  const [posts, setPosts] = useState(() => initialCache?.posts ?? []);
  const [totalPosts, setTotalPosts] = useState(() => initialCache?.total ?? 0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingDeletePostId, setPendingDeletePostId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(() => !initialCache);

  useEffect(() => {
    let isActive = true;
    const cached = cachedBlogPages.get(currentPage);

    if (cached) {
      setPosts(cached.posts);
      setTotalPosts(cached.total);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }

    const loadPosts = async () => {
      const result = await fetchAdminBlogs({
        page: currentPage,
        limit: ADMIN_BLOG_PAGE_SIZE,
      });

      if (!isActive) {
        return;
      }

      if (result.error) {
        if (!cached) {
          setPosts([]);
          setTotalPosts(0);
          showWarningToast(
            result.error?.data?.message ??
              result.error?.message ??
              ADMIN_BLOG_COPY.toasts.loadFailed,
          );
        }
        setIsLoading(false);
        return;
      }

      cachedBlogPages.set(currentPage, {
        posts: result.posts,
        total: result.total,
      });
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
    () => (isLoading ? ADMIN_BLOG_COPY.loadingCountLabel : formatBlogPostsCount(totalPosts)),
    [isLoading, totalPosts],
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
    if (isDeleting) {
      return;
    }

    setPendingDeletePostId(null);
  }, [isDeleting]);

  const handleConfirmDeletePost = useCallback(async () => {
    if (!pendingDeletePostId || isDeleting) {
      return;
    }

    setIsDeleting(true);

    const { success, error } = await deleteAdminBlog(pendingDeletePostId);

    setIsDeleting(false);

    if (!success || error) {
      showWarningToast(
        error?.data?.message ??
          error?.message ??
          ADMIN_BLOG_COPY.toasts.deleteFailed,
      );
      return;
    }

    const deletedId = pendingDeletePostId;
    const remainingOnPage = posts.filter((post) => post.id !== deletedId).length;
    const nextTotal = Math.max(0, totalPosts - 1);

    cachedBlogPages.clear();
    setPendingDeletePostId(null);
    showSuccessToast(ADMIN_BLOG_COPY.toasts.deleted);

    if (remainingOnPage === 0 && currentPage > 1) {
      setCurrentPage((page) => Math.max(1, page - 1));
      setTotalPosts(nextTotal);
      return;
    }

    setPosts((currentPosts) => removePostById(currentPosts, deletedId));
    setTotalPosts(nextTotal);
  }, [currentPage, isDeleting, pendingDeletePostId, posts, totalPosts]);

  return {
    copy: ADMIN_BLOG_COPY,
    postsCountLabel,
    posts,
    pagination,
    deletePostTitle: pendingDeletePost?.title ?? '',
    isDeleteModalOpen: Boolean(pendingDeletePostId),
    isDeleting,
    onAddBlog: handleAddBlog,
    onEditPost: handleEditPost,
    onDeletePost: handleDeletePost,
    onCloseDeleteModal: handleCloseDeleteModal,
    onConfirmDeletePost: handleConfirmDeletePost,
    isLoading,
  };
};

export default useAdminBlog;
