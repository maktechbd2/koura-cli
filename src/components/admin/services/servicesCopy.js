export const SERVICES_COPY = {
  title: 'Service Management',
  gridLabel: 'Services grid',
  addNewService: '+ Add new service',
  sortByLabel: 'Sort by:',
  categoryFilterLabel: 'Filter services by category',
  subcategoryFilterLabel: 'Filter services by sub-category',
  allCategories: 'All Categories',
  allSubcategories: 'All Sub-Categories',
  edit: 'Edit',
  delete: 'Delete',
  pagination: {
    previous: 'Prev',
    next: 'Next',
    ellipsis: '...',
    pageLabel: (page) => `Go to page ${page}`,
  },
  emptyResults: 'No services found for these filters.',
  toasts: {
    deleteService: 'Service deleted.',
    deleteFailed: 'Failed to delete service.',
    loadFailed: 'Failed to load services.',
  },
};
