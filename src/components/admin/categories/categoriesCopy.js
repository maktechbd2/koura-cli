export const CATEGORIES_COPY = {
  title: 'Categories',
  subtitle:
    'Organise the service categories tradesmen offer. Drag to reorder, create new ones, and manage visibility.',
  categorySection: 'Category',
  subcategorySection: 'Sub-category',
  addCategory: '+ Add Category',
  addSubcategory: '+ Add Sub-category',
  addCategoryModalTitle: 'Add Category',
  addSubcategoryModalTitle: 'Add Sub-category',
  categoryNameLabel: 'Category name',
  categoryNamePlaceholder: 'Category name',
  categorySelectLabel: 'Category',
  categorySelectPlaceholder: 'Select category',
  subcategoryNameLabel: 'Sub-category',
  subcategoryNamePlaceholder: 'Subcategory name',
  saveLabel: 'Save',
  closeLabel: 'Close',
  emptyCategories: 'No categories yet. Add one to get started.',
  emptySubcategories: 'No sub-categories yet. Add one to get started.',
  deleteCategoryLabel: (name) => `Delete category ${name}`,
  deleteSubcategoryLabel: (name) => `Delete sub-category ${name}`,
  errors: {
    required: 'Name is required.',
    categoryRequired: 'Category is required.',
    tooLong: 'Name is too long.',
    duplicate: 'This name already exists.',
  },
  toasts: {
    categoryAdded: 'Category added.',
    subcategoryAdded: 'Sub-category added.',
    categoryDeleted: 'Category deleted.',
    subcategoryDeleted: 'Sub-category deleted.',
    loadFailed: 'Failed to load categories.',
    categorySaveFailed: 'Failed to add category.',
    subcategorySaveFailed: 'Failed to add sub-category.',
    categoryDeleteFailed: 'Failed to delete category.',
    subcategoryDeleteFailed: 'Failed to delete sub-category.',
    categoryReorderFailed: 'Failed to save category order.',
    subcategoryReorderFailed: 'Failed to save sub-category order.',
  },
};

export const CATEGORIES_VALIDATION = {
  REQUIRED: 'required',
  CATEGORY_REQUIRED: 'categoryRequired',
  TOO_LONG: 'tooLong',
  DUPLICATE: 'duplicate',
};

export const getCategoriesValidationMessage = (code) => {
  if (!code) {
    return null;
  }

  return CATEGORIES_COPY.errors[code] ?? null;
};
