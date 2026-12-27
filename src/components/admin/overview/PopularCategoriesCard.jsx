import { OVERVIEW_CARD_CLASS } from './overviewData';
import CategoryProgressItem from './CategoryProgressItem';

const SKELETON_CATEGORY_WIDTHS = [85, 68, 54, 42, 30, 20];

const PopularCategoriesSkeleton = () => (
  <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading categories">
    {SKELETON_CATEGORY_WIDTHS.map((width, index) => (
      <div key={index} className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="h-4 w-24 animate-pulse rounded bg-gray-100" />
          <span className="h-4 w-8 animate-pulse rounded bg-gray-100" />
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#f8f9fa]">
          <div
            className="h-full animate-pulse rounded-full bg-gray-200"
            style={{ width: `${width}%` }}
          />
        </div>
      </div>
    ))}
  </div>
);

const PopularCategoriesCard = ({ title, categories, isLoading = false }) => (
  <section className={`${OVERVIEW_CARD_CLASS} min-w-0`} aria-label={title}>
    <h2 className="mb-6 text-lg font-semibold leading-7 text-[#1a1a2e]">{title}</h2>
    {isLoading ? (
      <PopularCategoriesSkeleton />
    ) : categories.length === 0 ? (
      <p className="py-4 text-center text-sm text-[#6b7280]">No categories yet.</p>
    ) : (
      <div className="flex flex-col gap-5">
        {categories.map((category) => (
          <CategoryProgressItem
            key={category.id}
            category={category}
            categories={categories}
          />
        ))}
      </div>
    )}
  </section>
);

export default PopularCategoriesCard;
