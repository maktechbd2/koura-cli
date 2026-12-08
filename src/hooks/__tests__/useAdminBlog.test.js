import { act, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ADMIN_BLOG_COPY } from '../../components/admin/blog/blogCopy';
import { ADMIN_BLOG_PAGE_SIZE } from '../../components/admin/blog/blogData';
import { buildAdminBlogEditRoute, buildAdminBlogNewRoute } from '../../config';
import { API_ENDPOINTS } from '../../services/httpEndpoint';
import { httpMethods } from '../../services/httpMethods';
import useAdminBlog from '../useAdminBlog';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('../../services/httpMethods', () => ({
  httpMethods: {
    get: jest.fn(),
    delete: jest.fn(),
  },
}));

const API_BLOGS = [
  {
    id: 'cmwx1hgdr000aw5jo3n8n9ny4',
    title: '8 Everyday Habits That Are Ruining Your Drains',
    slug: '8-everyday-habits-that-are-ruining-your-drains',
    shortDescription:
      'Discover the common kitchen and bathroom habits that lead to stubborn clogs.',
    bannerUrl: null,
    readMinutes: 10,
    author: {
      id: 'cmwu8pc3o0000w5dsuysx5f4k',
      fullName: 'Admin',
      avatarUrl: null,
    },
    createdAt: '2026-11-26T04:15:22.672Z',
    updatedAt: '2026-11-26T04:17:59.560Z',
  },
  {
    id: 'cmwx1f7sa0008w5jowxeh55za',
    title: 'How to Prevent Frozen Pipes This Winter',
    slug: 'how-to-prevent-frozen-pipes-this-winter',
    shortDescription: 'Learn how to spot early warning signs.',
    bannerUrl:
      'https://koura-api.maktechgroup.tech/uploads/blogs/1795666418099-1dc2b72b39ab7389.jpg',
    readMinutes: 10,
    author: {
      id: 'cmwu8pc3o0000w5dsuysx5f4k',
      fullName: 'Admin',
      avatarUrl: null,
    },
    createdAt: '2026-11-26T04:13:38.218Z',
    updatedAt: '2026-11-26T04:13:38.218Z',
  },
];

const renderUseAdminBlog = () =>
  renderHook(() => useAdminBlog(), {
    wrapper: ({ children }) => <MemoryRouter>{children}</MemoryRouter>,
  });

describe('useAdminBlog', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        page: 1,
        limit: ADMIN_BLOG_PAGE_SIZE,
        total: 2,
        blogs: API_BLOGS,
      },
      error: null,
    });
  });

  it('loads blog posts from /api/blogs', async () => {
    const { result } = renderUseAdminBlog();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.BLOG.LIST, {
      params: { page: 1, limit: ADMIN_BLOG_PAGE_SIZE },
    });
    expect(result.current.posts).toHaveLength(2);
    expect(result.current.posts[0]).toMatchObject({
      id: 'cmwx1hgdr000aw5jo3n8n9ny4',
      title: '8 Everyday Habits That Are Ruining Your Drains',
      body: 'Discover the common kitchen and bathroom habits that lead to stubborn clogs.',
      readTimeLabel: '10 Minutes',
    });
    expect(result.current.postsCountLabel).toBe('2 posts');
  });

  it('navigates to the add blog form', async () => {
    const { result } = renderUseAdminBlog();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onAddBlog();
    });

    expect(mockNavigate).toHaveBeenCalledWith(buildAdminBlogNewRoute());
  });

  it('navigates to the edit blog form for a card', async () => {
    const { result } = renderUseAdminBlog();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onEditPost('cmwx1hgdr000aw5jo3n8n9ny4');
    });

    expect(mockNavigate).toHaveBeenCalledWith(
      buildAdminBlogEditRoute('cmwx1hgdr000aw5jo3n8n9ny4'),
    );
  });

  it('opens the delete confirmation modal instead of deleting immediately', async () => {
    const { result } = renderUseAdminBlog();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onDeletePost('cmwx1hgdr000aw5jo3n8n9ny4');
    });

    expect(result.current.isDeleteModalOpen).toBe(true);
    expect(result.current.deletePostTitle).toBe(
      '8 Everyday Habits That Are Ruining Your Drains',
    );
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('confirms delete via DELETE /api/blogs/:id', async () => {
    httpMethods.delete.mockResolvedValue({ data: { success: true }, error: null });

    const { result } = renderUseAdminBlog();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onDeletePost('cmwx1hgdr000aw5jo3n8n9ny4');
    });

    await act(async () => {
      await result.current.onConfirmDeletePost();
    });

    expect(httpMethods.delete).toHaveBeenCalledWith(
      API_ENDPOINTS.BLOG.BY_ID('cmwx1hgdr000aw5jo3n8n9ny4'),
    );
    expect(result.current.isDeleteModalOpen).toBe(false);
    expect(toast.success).toHaveBeenCalledWith(ADMIN_BLOG_COPY.toasts.deleted);
    expect(
      result.current.posts.every((post) => post.id !== 'cmwx1hgdr000aw5jo3n8n9ny4'),
    ).toBe(true);
  });

  it('keeps the post and shows an error toast when delete fails', async () => {
    httpMethods.delete.mockResolvedValue({
      data: null,
      error: { message: 'Delete failed' },
    });

    const { result } = renderUseAdminBlog();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onDeletePost('cmwx1hgdr000aw5jo3n8n9ny4');
    });

    await act(async () => {
      await result.current.onConfirmDeletePost();
    });

    expect(result.current.isDeleteModalOpen).toBe(true);
    expect(toast.error).toHaveBeenCalledWith('Delete failed');
    expect(
      result.current.posts.some((post) => post.id === 'cmwx1hgdr000aw5jo3n8n9ny4'),
    ).toBe(true);
  });

  it('closes the delete modal without deleting', async () => {
    const { result } = renderUseAdminBlog();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onDeletePost('cmwx1hgdr000aw5jo3n8n9ny4');
    });

    act(() => {
      result.current.onCloseDeleteModal();
    });

    expect(result.current.isDeleteModalOpen).toBe(false);
    expect(toast.success).not.toHaveBeenCalled();
    expect(
      result.current.posts.some((post) => post.id === 'cmwx1hgdr000aw5jo3n8n9ny4'),
    ).toBe(true);
  });
});
