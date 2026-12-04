import { act, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ADMIN_BLOG_FORM_COPY } from '../../components/admin/blogForm/blogFormCopy';
import {
  ADMIN_BLOG_FORM_FIELDS,
  ADMIN_BLOG_FORM_MODE,
} from '../../components/admin/blogForm/blogFormData';
import { ROUTES } from '../../config';
import {
  createAdminBlog,
  fetchAdminBlogById,
  updateAdminBlog,
} from '../../services/adminBlogs';
import useAdminBlogForm from '../useAdminBlogForm';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('../../services/adminBlogs', () => ({
  createAdminBlog: jest.fn(),
  fetchAdminBlogById: jest.fn(),
  updateAdminBlog: jest.fn(),
}));

const apiPost = {
  id: 'cmwx1hgdr000aw5jo3n8n9ny4',
  title: '8 Everyday Habits That Are Ruining Your Drains',
  body: 'Discover the common kitchen and bathroom habits that lead to stubborn clogs.',
  longDescription:
    'Many severe drain clogs are the direct result of everyday routines rather than sudden accidents.',
  bannerUrl: 'https://example.com/banner.png',
  image: 'https://example.com/banner.png',
};

const renderFormHook = (initialPath) =>
  renderHook(() => useAdminBlogForm(), {
    wrapper: ({ children }) => (
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path={ROUTES.ADMIN_BLOG_NEW} element={children} />
          <Route path={ROUTES.ADMIN_BLOG_EDIT} element={children} />
          <Route path={ROUTES.ADMIN_BLOG} element={<div>blog</div>} />
        </Routes>
      </MemoryRouter>
    ),
  });

describe('useAdminBlogForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('starts in create mode on the new route', () => {
    const { result } = renderFormHook(ROUTES.ADMIN_BLOG_NEW);

    expect(result.current.mode).toBe(ADMIN_BLOG_FORM_MODE.CREATE);
    expect(result.current.pageTitle).toBe(ADMIN_BLOG_FORM_COPY.titles.create);
    expect(result.current.isNotFound).toBe(false);
    expect(result.current.isLoadingPost).toBe(false);
    expect(result.current.values[ADMIN_BLOG_FORM_FIELDS.TITLE]).toBe('');
    expect(fetchAdminBlogById).not.toHaveBeenCalled();
  });

  it('creates a blog via POST /api/blogs form-data', async () => {
    const bannerFile = new File(['banner'], 'banner.png', { type: 'image/png' });
    createAdminBlog.mockResolvedValue({
      post: { id: 'new-blog', title: 'New Blog' },
      error: null,
    });

    const { result } = renderFormHook(ROUTES.ADMIN_BLOG_NEW);

    act(() => {
      result.current.onFieldChange(ADMIN_BLOG_FORM_FIELDS.TITLE)({
        target: { value: 'New Blog' },
      });
      result.current.onFieldChange(ADMIN_BLOG_FORM_FIELDS.SHORT_DESCRIPTION)({
        target: { value: 'Short summary' },
      });
      result.current.onFieldChange(ADMIN_BLOG_FORM_FIELDS.LONG_DESCRIPTION)({
        target: { value: 'Full article body' },
      });
    });

    await act(async () => {
      await result.current.onBannerFilesSelected([bannerFile]);
    });

    await act(async () => {
      await result.current.onSubmit({ preventDefault: jest.fn() });
    });

    expect(createAdminBlog).toHaveBeenCalledWith({
      title: 'New Blog',
      shortDescription: 'Short summary',
      longDescription: 'Full article body',
      bannerFile: expect.any(File),
    });
    expect(toast.success).toHaveBeenCalledWith(ADMIN_BLOG_FORM_COPY.toasts.created);
  });

  it('shows an error toast when create fails', async () => {
    const bannerFile = new File(['banner'], 'banner.png', { type: 'image/png' });
    createAdminBlog.mockResolvedValue({
      post: null,
      error: { message: 'Create failed' },
    });

    const { result } = renderFormHook(ROUTES.ADMIN_BLOG_NEW);

    act(() => {
      result.current.onFieldChange(ADMIN_BLOG_FORM_FIELDS.TITLE)({
        target: { value: 'New Blog' },
      });
      result.current.onFieldChange(ADMIN_BLOG_FORM_FIELDS.SHORT_DESCRIPTION)({
        target: { value: 'Short summary' },
      });
      result.current.onFieldChange(ADMIN_BLOG_FORM_FIELDS.LONG_DESCRIPTION)({
        target: { value: 'Full article body' },
      });
    });

    await act(async () => {
      await result.current.onBannerFilesSelected([bannerFile]);
    });

    await act(async () => {
      await result.current.onSubmit({ preventDefault: jest.fn() });
    });

    expect(toast.error).toHaveBeenCalledWith('Create failed');
  });

  it('prefills edit mode from GET /api/blogs/:id', async () => {
    fetchAdminBlogById.mockResolvedValue({ post: apiPost, error: null });

    const { result } = renderFormHook(`/admin/blog/${apiPost.id}/edit`);

    await waitFor(() => expect(result.current.isLoadingPost).toBe(false));

    expect(fetchAdminBlogById).toHaveBeenCalledWith(apiPost.id);
    expect(result.current.mode).toBe(ADMIN_BLOG_FORM_MODE.EDIT);
    expect(result.current.pageTitle).toBe(ADMIN_BLOG_FORM_COPY.titles.edit);
    expect(result.current.values[ADMIN_BLOG_FORM_FIELDS.TITLE]).toBe(apiPost.title);
    expect(result.current.values[ADMIN_BLOG_FORM_FIELDS.SHORT_DESCRIPTION]).toBe(apiPost.body);
    expect(result.current.values[ADMIN_BLOG_FORM_FIELDS.LONG_DESCRIPTION]).toBe(
      apiPost.longDescription,
    );
    expect(result.current.values[ADMIN_BLOG_FORM_FIELDS.BANNER_IMAGE]?.previewUrl).toBe(
      apiPost.bannerUrl,
    );
  });

  it('updates a blog via PATCH /api/blogs/:id form-data', async () => {
    fetchAdminBlogById.mockResolvedValue({ post: apiPost, error: null });
    updateAdminBlog.mockResolvedValue({
      post: { ...apiPost, title: 'Updated Title' },
      error: null,
    });

    const { result } = renderFormHook(`/admin/blog/${apiPost.id}/edit`);

    await waitFor(() => expect(result.current.isLoadingPost).toBe(false));

    act(() => {
      result.current.onFieldChange(ADMIN_BLOG_FORM_FIELDS.TITLE)({
        target: { value: 'Updated Title' },
      });
    });

    await act(async () => {
      await result.current.onSubmit({ preventDefault: jest.fn() });
    });

    expect(updateAdminBlog).toHaveBeenCalledWith(apiPost.id, {
      title: 'Updated Title',
      shortDescription: apiPost.body,
      longDescription: apiPost.longDescription,
      bannerFile: null,
      removeBanner: false,
    });
    expect(toast.success).toHaveBeenCalledWith(ADMIN_BLOG_FORM_COPY.toasts.updated);
  });

  it('sends removeBanner when an existing banner is cleared', async () => {
    fetchAdminBlogById.mockResolvedValue({ post: apiPost, error: null });
    updateAdminBlog.mockResolvedValue({
      post: { ...apiPost, bannerUrl: null },
      error: null,
    });

    const { result } = renderFormHook(`/admin/blog/${apiPost.id}/edit`);

    await waitFor(() => expect(result.current.isLoadingPost).toBe(false));

    act(() => {
      result.current.onBannerRemove();
    });

    await act(async () => {
      await result.current.onSubmit({ preventDefault: jest.fn() });
    });

    expect(updateAdminBlog).toHaveBeenCalledWith(apiPost.id, {
      title: apiPost.title,
      shortDescription: apiPost.body,
      longDescription: apiPost.longDescription,
      bannerFile: null,
      removeBanner: true,
    });
  });

  it('marks missing edit targets as not found', async () => {
    fetchAdminBlogById.mockResolvedValue({
      post: null,
      error: { message: 'Not found' },
    });

    const { result } = renderFormHook('/admin/blog/missing-post/edit');

    await waitFor(() => expect(result.current.isLoadingPost).toBe(false));

    expect(result.current.isNotFound).toBe(true);
    expect(toast.error).toHaveBeenCalledWith('Not found');
  });
});
