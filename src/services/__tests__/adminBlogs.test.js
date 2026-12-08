import { API_ENDPOINTS } from '../httpEndpoint';
import { httpMethods } from '../httpMethods';
import {
  ADMIN_BLOG_PLACEHOLDER_IMAGE,
  buildAdminBlogFormData,
  createAdminBlog,
  deleteAdminBlog,
  fetchAdminBlogById,
  fetchAdminBlogs,
  mapApiBlogToPost,
  updateAdminBlog,
} from '../adminBlogs';

jest.mock('../httpMethods', () => ({
  httpMethods: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('adminBlogs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('maps API blogs onto the admin card shape', () => {
    expect(
      mapApiBlogToPost({
        id: 'b1',
        title: 'Frozen Pipes',
        slug: 'frozen-pipes',
        shortDescription: 'Winter tips',
        bannerUrl: null,
        readMinutes: 10,
        author: { id: 'a1', fullName: 'Admin', avatarUrl: null },
      }),
    ).toMatchObject({
      id: 'b1',
      title: 'Frozen Pipes',
      body: 'Winter tips',
      longDescription: 'Winter tips',
      image: ADMIN_BLOG_PLACEHOLDER_IMAGE,
      bannerUrl: null,
      readTimeLabel: '10 Minutes',
      author: { id: 'a1', name: 'Admin' },
    });
  });

  it('fetches a blog by id from /api/blogs/:id', async () => {
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        blog: {
          id: 'b1',
          title: 'Frozen Pipes',
          shortDescription: 'Winter tips',
          longDescription: 'Full article body about frozen pipes.',
          bannerUrl: null,
          readMinutes: 10,
          author: { id: 'a1', fullName: 'Admin', avatarUrl: null },
        },
      },
      error: null,
    });

    const result = await fetchAdminBlogById('b1');

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.BLOG.BY_ID('b1'));
    expect(result.error).toBeNull();
    expect(result.post).toMatchObject({
      id: 'b1',
      body: 'Winter tips',
      longDescription: 'Full article body about frozen pipes.',
      bannerUrl: null,
    });
  });

  it('builds multipart form data for blog create', () => {
    const bannerFile = new File(['banner'], 'banner.png', { type: 'image/png' });
    const formData = buildAdminBlogFormData({
      title: 'Frozen Pipes',
      shortDescription: 'Winter tips',
      longDescription: 'Full article body',
      bannerFile,
    });

    expect(formData.get('title')).toBe('Frozen Pipes');
    expect(formData.get('shortDescription')).toBe('Winter tips');
    expect(formData.get('longDescription')).toBe('Full article body');
    expect(formData.get('banner')).toBe(bannerFile);
  });

  it('creates a blog via POST /api/blogs', async () => {
    const bannerFile = new File(['banner'], 'banner.png', { type: 'image/png' });

    httpMethods.post.mockResolvedValue({
      data: {
        success: true,
        blog: {
          id: 'b2',
          title: 'Frozen Pipes',
          shortDescription: 'Winter tips',
          longDescription: 'Full article body',
          bannerUrl: 'https://example.com/banner.png',
          readMinutes: 10,
        },
      },
      error: null,
    });

    const result = await createAdminBlog({
      title: 'Frozen Pipes',
      shortDescription: 'Winter tips',
      longDescription: 'Full article body',
      bannerFile,
    });

    expect(httpMethods.post).toHaveBeenCalledWith(
      API_ENDPOINTS.BLOG.LIST,
      expect.any(FormData),
    );
    expect(result.error).toBeNull();
    expect(result.post).toMatchObject({
      id: 'b2',
      title: 'Frozen Pipes',
      body: 'Winter tips',
      longDescription: 'Full article body',
      bannerUrl: 'https://example.com/banner.png',
    });
  });

  it('updates a blog via PATCH /api/blogs/:id', async () => {
    const bannerFile = new File(['banner'], 'banner.png', { type: 'image/png' });

    httpMethods.patch.mockResolvedValue({
      data: {
        success: true,
        blog: {
          id: 'b1',
          title: 'Updated Title',
          shortDescription: 'Updated short',
          longDescription: 'Updated long',
          bannerUrl: 'https://example.com/new-banner.png',
          readMinutes: 10,
        },
      },
      error: null,
    });

    const result = await updateAdminBlog('b1', {
      title: 'Updated Title',
      shortDescription: 'Updated short',
      longDescription: 'Updated long',
      bannerFile,
    });

    expect(httpMethods.patch).toHaveBeenCalledWith(
      API_ENDPOINTS.BLOG.BY_ID('b1'),
      expect.any(FormData),
    );
    expect(result.error).toBeNull();
    expect(result.post).toMatchObject({
      id: 'b1',
      title: 'Updated Title',
      bannerUrl: 'https://example.com/new-banner.png',
    });
  });

  it('appends removeBanner when clearing an existing banner', () => {
    const formData = buildAdminBlogFormData({
      title: 'Updated Title',
      shortDescription: 'Short',
      longDescription: 'Long',
      removeBanner: true,
    });

    expect(formData.get('removeBanner')).toBe('true');
    expect(formData.get('banner')).toBeNull();
  });

  it('deletes a blog via DELETE /api/blogs/:id', async () => {
    httpMethods.delete.mockResolvedValue({
      data: { success: true },
      error: null,
    });

    const result = await deleteAdminBlog('b1');

    expect(httpMethods.delete).toHaveBeenCalledWith(API_ENDPOINTS.BLOG.BY_ID('b1'));
    expect(result).toEqual({ success: true, error: null });
  });

  it('fetches paginated blogs from /api/blogs', async () => {
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        page: 1,
        limit: 20,
        total: 1,
        blogs: [
          {
            id: 'b1',
            title: 'Frozen Pipes',
            shortDescription: 'Winter tips',
            bannerUrl: 'https://example.com/banner.jpg',
            readMinutes: 8,
          },
        ],
      },
      error: null,
    });

    const result = await fetchAdminBlogs({ page: 1, limit: 20 });

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.BLOG.LIST, {
      params: { page: 1, limit: 20 },
    });
    expect(result.total).toBe(1);
    expect(result.posts[0].image).toBe('https://example.com/banner.jpg');
    expect(result.error).toBeNull();
  });
});
