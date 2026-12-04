import { LANDING_ASSET_PATH } from '../components/home/landingData';
import {
  ADMIN_BLOG_DEFAULT_READ_MINUTES,
} from '../components/admin/blog/blogData';
import { formatReadMinutesLabel } from '../components/admin/blog/blogUtils';
import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';

export const ADMIN_BLOG_PLACEHOLDER_IMAGE = `${LANDING_ASSET_PATH}/article-repairs.png`;

export const mapApiBlogToPost = (blog) => {
  if (!blog) {
    return null;
  }

  const title = String(blog.title || '').trim();
  const readMinutes = Number(blog.readMinutes) || ADMIN_BLOG_DEFAULT_READ_MINUTES;
  const image = blog.bannerUrl || blog.image || ADMIN_BLOG_PLACEHOLDER_IMAGE;

  return {
    id: blog.id,
    slug: blog.slug || '',
    title,
    body: String(blog.shortDescription || blog.body || '').trim(),
    longDescription: String(blog.longDescription || blog.shortDescription || blog.body || '').trim(),
    image,
    imageAlt: title ? `${title} banner` : 'Blog banner',
    bannerUrl: blog.bannerUrl || null,
    readMinutes,
    readTimeLabel: formatReadMinutesLabel(readMinutes),
    author: blog.author
      ? {
          id: blog.author.id,
          name: String(blog.author.fullName || blog.author.name || '').trim(),
          avatarUrl: blog.author.avatarUrl || null,
        }
      : null,
    createdAt: blog.createdAt || null,
    updatedAt: blog.updatedAt || null,
  };
};

export const fetchAdminBlogs = async ({ page = 1, limit = 12 } = {}) => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.BLOG.LIST, {
    params: { page, limit },
  });

  if (error) {
    return { posts: [], total: 0, page, limit, error };
  }

  const posts = (Array.isArray(data?.blogs) ? data.blogs : [])
    .map(mapApiBlogToPost)
    .filter(Boolean);

  return {
    posts,
    total: Number(data?.total) || posts.length,
    page: Number(data?.page) || page,
    limit: Number(data?.limit) || limit,
    error: null,
  };
};

export const fetchAdminBlogById = async (blogId) => {
  if (!blogId) {
    return { post: null, error: { message: 'Missing blog id' } };
  }

  const { data, error } = await httpMethods.get(API_ENDPOINTS.BLOG.BY_ID(blogId));

  if (error) {
    return { post: null, error };
  }

  return {
    post: mapApiBlogToPost(data?.blog ?? null),
    error: null,
  };
};

export const buildAdminBlogFormData = ({
  title,
  shortDescription,
  longDescription,
  bannerFile,
  removeBanner = false,
} = {}) => {
  const formData = new FormData();

  formData.append('title', String(title || '').trim());
  formData.append('shortDescription', String(shortDescription || '').trim());
  formData.append('longDescription', String(longDescription || '').trim());

  if (bannerFile instanceof File) {
    formData.append('banner', bannerFile);
  } else if (removeBanner) {
    formData.append('removeBanner', 'true');
  }

  return formData;
};

export const createAdminBlog = async ({
  title,
  shortDescription,
  longDescription,
  bannerFile,
} = {}) => {
  const formData = buildAdminBlogFormData({
    title,
    shortDescription,
    longDescription,
    bannerFile,
  });

  const { data, error } = await httpMethods.post(API_ENDPOINTS.BLOG.LIST, formData);

  if (error) {
    return { post: null, error };
  }

  return {
    post: mapApiBlogToPost(data?.blog ?? null),
    error: null,
  };
};

export const updateAdminBlog = async (
  blogId,
  {
    title,
    shortDescription,
    longDescription,
    bannerFile,
    removeBanner = false,
  } = {},
) => {
  if (!blogId) {
    return { post: null, error: { message: 'Missing blog id' } };
  }

  const formData = buildAdminBlogFormData({
    title,
    shortDescription,
    longDescription,
    bannerFile,
    removeBanner,
  });

  const { data, error } = await httpMethods.patch(
    API_ENDPOINTS.BLOG.BY_ID(blogId),
    formData,
  );

  if (error) {
    return { post: null, error };
  }

  return {
    post: mapApiBlogToPost(data?.blog ?? null),
    error: null,
  };
};

export const deleteAdminBlog = async (blogId) => {
  if (!blogId) {
    return { success: false, error: { message: 'Missing blog id' } };
  }

  const { error } = await httpMethods.delete(API_ENDPOINTS.BLOG.BY_ID(blogId));

  if (error) {
    return { success: false, error };
  }

  return { success: true, error: null };
};
