import { useState } from 'react';
import { Plus } from 'lucide-react';
import CategoriesChip from './CategoriesChip';
import {
  CATEGORIES_ADD_BUTTON_CLASS,
  CATEGORIES_ADD_ICON_SIZE_PX,
  CATEGORIES_CARD_CLASS,
  CATEGORIES_CARD_HEADER_CLASS,
  CATEGORIES_CHIPS_CLASS,
  CATEGORIES_DIVIDER_CLASS,
  CATEGORIES_EMPTY_CLASS,
  CATEGORIES_SECTION_TITLE_CLASS,
} from './categoriesData';

const LEADING_PLUS_PREFIX = /^\+\s*/;

const getVisibleAddLabel = (addLabel) => addLabel.replace(LEADING_PLUS_PREFIX, '');

const SKELETON_CHIP_WIDTHS = ['w-28', 'w-36', 'w-24', 'w-32', 'w-28', 'w-40'];

const CategoriesSectionSkeleton = () => (
  <div className={CATEGORIES_CHIPS_CLASS} aria-busy="true" aria-label="Loading items">
    {SKELETON_CHIP_WIDTHS.map((widthClass, index) => (
      <div
        key={index}
        className={`h-10 ${widthClass} animate-pulse rounded-lg bg-[#e5e7eb]`}
      />
    ))}
  </div>
);

const CategoriesSection = ({
  title,
  addLabel,
  items,
  isLoading = false,
  emptyLabel,
  selectedItemId,
  getDeleteLabel,
  onAdd,
  onSelect,
  onDelete,
  onReorder,
}) => {
  const [draggedId, setDraggedId] = useState(null);
  const [dropTargetId, setDropTargetId] = useState(null);

  const handleDragEnd = () => {
    setDraggedId(null);
    setDropTargetId(null);
  };

  return (
    <section className={CATEGORIES_CARD_CLASS}>
    <div className={CATEGORIES_CARD_HEADER_CLASS}>
      <h2 className={CATEGORIES_SECTION_TITLE_CLASS}>{title}</h2>
      <button
        type="button"
        onClick={onAdd}
        aria-label={addLabel}
        className={CATEGORIES_ADD_BUTTON_CLASS}
      >
        <Plus size={CATEGORIES_ADD_ICON_SIZE_PX} aria-hidden="true" />
        <span>{getVisibleAddLabel(addLabel)}</span>
      </button>
    </div>

    <div className={CATEGORIES_DIVIDER_CLASS} aria-hidden="true" />

    {isLoading ? (
      <CategoriesSectionSkeleton />
    ) : items.length === 0 ? (
      <p className={CATEGORIES_EMPTY_CLASS}>{emptyLabel}</p>
    ) : (
      <div className={CATEGORIES_CHIPS_CLASS}>
        {items.map((item) => (
          <CategoriesChip
            key={item.id}
            item={item}
            deleteLabel={getDeleteLabel(item.name)}
            isSelected={selectedItemId === item.id}
            isDragging={draggedId === item.id}
            isDropTarget={dropTargetId === item.id && draggedId !== item.id}
            onSelect={onSelect}
            onDelete={onDelete}
            onReorder={onReorder}
            onDragStartItem={setDraggedId}
            onDragEndItem={handleDragEnd}
            onDragOverItem={setDropTargetId}
          />
        ))}
      </div>
    )}
    </section>
  );
};

export default CategoriesSection;
