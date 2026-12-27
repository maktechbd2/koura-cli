import { ChevronDown } from 'lucide-react';
import {
  OVERVIEW_CARD_SUBTITLE_CLASS,
  OVERVIEW_CARD_TITLE_CLASS,
  OVERVIEW_PERIOD_SELECT_CLASS,
  OVERVIEW_REVENUE_CARD_CLASS,
  OVERVIEW_REVENUE_HEADER_CLASS,
  OVERVIEW_REVENUE_PERIOD_WRAP_CLASS,
} from './overviewData';
import RevenueChart from './RevenueChart';

const SKELETON_BAR_HEIGHTS = [32, 48, 40, 56, 68, 60, 76, 64, 52, 72, 58, 84];

const RevenueChartSkeleton = () => (
  <div
    className="flex h-[260px] w-full flex-col justify-between pt-4 pb-2 md:h-[300px]"
    aria-busy="true"
    aria-label="Loading revenue chart"
  >
    <div className="flex flex-1 items-end gap-3 border-b border-gray-100 px-4 pb-3">
      {SKELETON_BAR_HEIGHTS.map((heightPercent, index) => (
        <div
          key={index}
          className="flex-1 animate-pulse rounded-t-md bg-gray-100"
          style={{ height: `${heightPercent}%` }}
        />
      ))}
    </div>
    <div className="mt-3 flex justify-between px-4">
      {Array.from({ length: 6 }, (_, index) => (
        <span key={index} className="h-3 w-8 animate-pulse rounded bg-gray-100" />
      ))}
    </div>
  </div>
);

const RevenueOverviewCard = ({
  copy,
  chartCopy,
  months,
  periodOptions,
  selectedPeriodId,
  onPeriodChange,
  isLoading = false,
  isPeriodSwitching = false,
}) => (
  <section className={OVERVIEW_REVENUE_CARD_CLASS} aria-label={copy.title}>
    <div className={OVERVIEW_REVENUE_HEADER_CLASS}>
      <div className="min-w-0 flex flex-col gap-0.5">
        <h2 className={OVERVIEW_CARD_TITLE_CLASS}>{copy.title}</h2>
        <p className={OVERVIEW_CARD_SUBTITLE_CLASS}>{copy.subtitle}</p>
      </div>
      <div className={OVERVIEW_REVENUE_PERIOD_WRAP_CLASS}>
        <select
          id="overview-revenue-period"
          value={selectedPeriodId}
          onChange={onPeriodChange}
          aria-label={copy.periodLabel}
          className={OVERVIEW_PERIOD_SELECT_CLASS}
        >
          {periodOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[#4a5154]"
          aria-hidden="true"
        />
      </div>
    </div>
    {isLoading ? (
      <RevenueChartSkeleton />
    ) : (
      <div
        className={`transition-opacity duration-200 ${isPeriodSwitching ? 'opacity-50' : 'opacity-100'}`}
      >
        <RevenueChart months={months} chartCopy={chartCopy} />
      </div>
    )}
  </section>
);

export default RevenueOverviewCard;
