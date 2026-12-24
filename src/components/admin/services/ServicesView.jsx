import { SERVICES_PAGE_CLASS } from './servicesData';
import ServicesGrid from './ServicesGrid';
import ServicesHeader from './ServicesHeader';
import ServicesPagination from './ServicesPagination';

const ServicesView = ({
  copy,
  services,
  summarySubtitle,
  categoryOptions,
  subcategoryOptions,
  selectedCategoryId,
  selectedSubcategoryId,
  onCategoryFilterChange,
  onSubcategoryFilterChange,
  onAddNewService,
  onEditService,
  onDeleteService,
  pagination,
  isLoading = false,
}) => (
  <div className={SERVICES_PAGE_CLASS}>
    <ServicesHeader
      title={copy.title}
      summarySubtitle={summarySubtitle}
      addNewServiceLabel={copy.addNewService}
      sortByLabel={copy.sortByLabel}
      categoryFilterLabel={copy.categoryFilterLabel}
      subcategoryFilterLabel={copy.subcategoryFilterLabel}
      categoryOptions={categoryOptions}
      subcategoryOptions={subcategoryOptions}
      selectedCategoryId={selectedCategoryId}
      selectedSubcategoryId={selectedSubcategoryId}
      onCategoryFilterChange={onCategoryFilterChange}
      onSubcategoryFilterChange={onSubcategoryFilterChange}
      onAddNewService={onAddNewService}
    />
    {isLoading && services.length === 0 ? (
      <p className="rounded-2xl bg-white px-4 py-10 text-center text-sm text-[#6b7280] min-[426px]:text-base">
        {copy.loading}
      </p>
    ) : (
      <ServicesGrid
        copy={copy}
        services={services}
        onEditService={onEditService}
        onDeleteService={onDeleteService}
      />
    )}
    {pagination.isVisible ? <ServicesPagination copy={copy} {...pagination} /> : null}
  </div>
);

export default ServicesView;
