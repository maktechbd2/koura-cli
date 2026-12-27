import ServiceCard, { SERVICE_CARD_VARIANTS } from '../../home/ServiceCard';
import { ADS_EMPTY_CLASS, ADS_GRID_CLASS } from './adsData';

const SKELETON_CARD_COUNT = 4;

const AdsGridSkeleton = ({ gridLabel }) => (
  <div
    role="region"
    aria-label={gridLabel}
    aria-busy="true"
    className={ADS_GRID_CLASS}
  >
    {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
      <article
        key={index}
        className="flex h-full animate-pulse flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
      >
        <div className="h-52 w-full bg-[#e5e7eb]" />
        <div className="flex flex-1 flex-col gap-2.5 p-4">
          <div className="h-5 w-3/4 rounded bg-[#e5e7eb]" />
          <div className="h-3.5 w-full rounded bg-[#f1f5f9]" />
          <div className="h-3.5 w-5/6 rounded bg-[#f1f5f9]" />
          <div className="mt-1 h-3.5 w-24 rounded bg-[#f1f5f9]" />
          <div className="mt-auto flex flex-col gap-2 pt-3">
            <div className="h-6 w-32 rounded bg-[#e5e7eb]" />
            <div className="h-3.5 w-24 rounded bg-[#f1f5f9]" />
            <div className="mt-2 flex w-full gap-5">
              <div className="h-9 flex-1 rounded-full bg-[#e5e7eb]" />
              <div className="h-9 flex-1 rounded-full bg-[#e5e7eb]" />
            </div>
          </div>
        </div>
      </article>
    ))}
  </div>
);

const AdsGrid = ({ copy, ads, isLoading = false, onEditAd, onDeleteAd }) => {
  if (isLoading) {
    return <AdsGridSkeleton gridLabel={copy.gridLabel} />;
  }

  if (ads.length === 0) {
    return <p className={ADS_EMPTY_CLASS}>{copy.emptyResults}</p>;
  }

  return (
    <div role="region" aria-label={copy.gridLabel} className={ADS_GRID_CLASS}>
      {ads.map((ad) => (
        <ServiceCard
          key={ad.id}
          service={ad}
          variant={SERVICE_CARD_VARIANTS.ADMIN}
          onEdit={onEditAd}
          onDelete={onDeleteAd}
          editLabel={copy.edit}
          deleteLabel={copy.delete}
        />
      ))}
    </div>
  );
};

export default AdsGrid;
