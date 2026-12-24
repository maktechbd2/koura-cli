import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';
import { mapApiBlogToPost } from './adminBlogs';

const PUBLIC_BLOGS_PAGE_SIZE = 50;
const DEFAULT_AUTHOR_NAME = 'Admin';

const toParagraphs = (text) => {
  const value = String(text || '').trim();

  if (!value) {
    return [];
  }

  const paragraphs = value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return paragraphs.length > 0 ? paragraphs : [value];
};

export const mapApiBlogToArticle = (blog) => {
  const post = mapApiBlogToPost(blog);

  if (!post) {
    return null;
  }

  return {
    id: post.id,
    slug: post.slug || post.id,
    title: post.title,
    body: post.body,
    image: post.image,
    imageAlt: post.imageAlt,
    readMinutes: post.readMinutes,
    readTimeLabel: post.readTimeLabel,
  };
};

export const mapApiBlogToDetails = (blog) => {
  const post = mapApiBlogToPost(blog);

  if (!post) {
    return null;
  }

  const paragraphs = toParagraphs(post.longDescription || post.body);

  return {
    slug: post.slug || post.id,
    title: post.title,
    summary: post.body,
    featureImage: post.image,
    featureImageAlt: post.imageAlt,
    author: post.author?.name || DEFAULT_AUTHOR_NAME,
    publishedAt: post.createdAt,
    paragraphs,
    readMinutes: post.readMinutes,
  };
};

export const fetchPublicBlogs = async ({ page = 1, limit = PUBLIC_BLOGS_PAGE_SIZE } = {}) => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.BLOG.LIST, {
    params: { page, limit },
  });

  if (error) {
    return { posts: [], total: 0, error };
  }

  const posts = (Array.isArray(data?.blogs) ? data.blogs : [])
    .map(mapApiBlogToArticle)
    .filter(Boolean);

  return {
    posts,
    total: Number(data?.total) || posts.length,
    error: null,
  };
};

export const fetchPublicBlogBySlug = async (slug) => {
  if (!slug) {
    return { post: null, error: { message: 'Missing blog slug' } };
  }

  const { data, error } = await httpMethods.get(API_ENDPOINTS.BLOG.BY_ID(slug));

  if (error) {
    return { post: null, error };
  }

  return {
    post: mapApiBlogToDetails(data?.blog ?? null),
    error: null,
  };
};
