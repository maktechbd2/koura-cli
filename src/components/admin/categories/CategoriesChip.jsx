import { Trash2 } from 'lucide-react';
import {
  CATEGORIES_CHIP_CLASS,
  CATEGORIES_CHIP_DELETE_CLASS,
  CATEGORIES_CHIP_DRAGGING_CLASS,
  CATEGORIES_CHIP_DROP_TARGET_CLASS,
  CATEGORIES_CHIP_ICON_SIZE_PX,
  CATEGORIES_CHIP_SELECTED_CLASS,
  CATEGORIES_DRAG_MIME_TYPE,
} from './categoriesData';

const CategoriesChip = ({
  item,
  deleteLabel,
  isSelected = false,
  isDragging = false,
  isDropTarget = false,
  onSelect,
  onDelete,
  onReorder,
  onDragStartItem,
  onDragEndItem,
  onDragOverItem,
}) => {
  const chipClassName = [
    CATEGORIES_CHIP_CLASS,
    isSelected ? CATEGORIES_CHIP_SELECTED_CLASS : '',
    isDragging ? CATEGORIES_CHIP_DRAGGING_CLASS : '',
    isDropTarget ? CATEGORIES_CHIP_DROP_TARGET_CLASS : '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleDragStart = (event) => {
    event.dataTransfer.setData(CATEGORIES_DRAG_MIME_TYPE, item.id);
    event.dataTransfer.effectAllowed = 'move';
    onDragStartItem?.(item.id);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    onDragOverItem?.(item.id);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const draggedId = event.dataTransfer.getData(CATEGORIES_DRAG_MIME_TYPE);
    if (draggedId) {
      onReorder(draggedId, item.id);
    }
    onDragEndItem?.();
  };

  const handleDeleteClick = (event) => {
    event.stopPropagation();
    onDelete(item.id);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      data-testid={`category-chip-${item.id}`}
      className={chipClassName}
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragEnd={onDragEndItem}
      onClick={() => onSelect?.(item.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect?.(item.id);
        }
      }}
    >
      <span>{item.name}</span>
      <button
        type="button"
        aria-label={deleteLabel}
        className={CATEGORIES_CHIP_DELETE_CLASS}
        onClick={handleDeleteClick}
      >
        <Trash2 size={CATEGORIES_CHIP_ICON_SIZE_PX} aria-hidden="true" />
      </button>
    </div>
  );
};

export default CategoriesChip;
