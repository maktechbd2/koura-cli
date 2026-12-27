import { ADMIN_BLOG_EMPTY_CLASS, ADMIN_BLOG_GRID_CLASS } from './blogData';
import BlogPostCard from './BlogPostCard';

const BLOG_SKELETON_CARDS = [0, 1, 2];

const BlogPostGrid = ({ copy, posts, isLoading = false, onEditPost, onDeletePost }) => {
  if (isLoading) {
    return (
      <section className={ADMIN_BLOG_GRID_CLASS} aria-label={copy.gridRegionLabel}>
        {BLOG_SKELETON_CARDS.map((index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-[#edf0f3] bg-white p-4 shadow-sm"
            aria-hidden="true"
          >
            <div className="h-44 w-full animate-pulse rounded-xl bg-[#eef2f6]" />
            <div className="mt-4 space-y-2.5">
              <div className="h-5 w-4/5 animate-pulse rounded bg-[#eef2f6]" />
              <div className="h-3.5 w-full animate-pulse rounded bg-[#eef2f6]" />
              <div className="h-3.5 w-2/3 animate-pulse rounded bg-[#eef2f6]" />
            </div>
            <div className="mt-5 flex gap-4">
              <div className="h-9 flex-1 animate-pulse rounded-full bg-[#eef2f6]" />
              <div className="h-9 flex-1 animate-pulse rounded-full bg-[#eef2f6]" />
            </div>
          </div>
        ))}
      </section>
    );
  }

  if (posts.length === 0) {
    return <p className={ADMIN_BLOG_EMPTY_CLASS}>{copy.emptyMessage}</p>;
  }

  return (
    <section
      className={ADMIN_BLOG_GRID_CLASS}
      aria-label={copy.gridRegionLabel}
    >
      {posts.map((post) => (
        <BlogPostCard
          key={post.id}
          copy={copy}
          post={post}
          onEditPost={onEditPost}
          onDeletePost={onDeletePost}
        />
      ))}
    </section>
  );
};

export default BlogPostGrid;
