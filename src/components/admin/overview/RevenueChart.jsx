import { useId, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import useRevenueChartZoom from '../../../hooks/useRevenueChartZoom';
import {
  OVERVIEW_CHART_COLORS,
  OVERVIEW_CHART_CONTAINER_CLASS,
  OVERVIEW_CHART_LAYOUT,
  OVERVIEW_CHART_ZOOM_BADGE_CLASS,
} from './overviewData';
import {
  buildRevenueYAxisScale,
  formatRevenueYAxisTick,
  formatZoomPercentage,
} from './overviewChartUtils';
import RevenueChartHighlight from './RevenueChartHighlight';

const HiddenTooltip = () => null;

const RevenueChart = ({ months, chartCopy }) => {
  const gradientId = useId().replace(/:/g, '');
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const { containerRef, visibleMonths, zoomLevel, resetZoom, isZoomed, isMobileScroll } =
    useRevenueChartZoom(months);

  const defaultHighlightedPoint = useMemo(
    () => visibleMonths.find((month) => month.highlighted) ?? null,
    [visibleMonths],
  );

  const yAxisScale = useMemo(() => buildRevenueYAxisScale(months), [months]);

  const activePoint = hoveredPoint ?? defaultHighlightedPoint;

  const chartSizeClass = isMobileScroll
    ? 'h-[260px] w-[600px] shrink-0'
    : 'h-[260px] w-full md:h-[300px]';

  const handleMouseMove = (state) => {
    const nextPoint = state?.activePayload?.[0]?.payload ?? null;
    setHoveredPoint(nextPoint);
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
  };

  return (
    <div
      ref={containerRef}
      className={OVERVIEW_CHART_CONTAINER_CLASS}
      aria-label={isMobileScroll ? chartCopy.mobileScrollHint : chartCopy.zoomHint}
      onDoubleClick={resetZoom}
    >
      <div
        role="img"
        aria-label={chartCopy.chartImageLabel}
        className={chartSizeClass}
      >
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 800, height: 300 }}
        >
          <AreaChart
            data={visibleMonths}
            margin={{
              top: OVERVIEW_CHART_LAYOUT.padding.top,
              right: OVERVIEW_CHART_LAYOUT.padding.right,
              bottom: 8,
              left: 4,
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={OVERVIEW_CHART_COLORS.areaGradientStart} />
                <stop offset="100%" stopColor={OVERVIEW_CHART_COLORS.areaGradientEnd} />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke={OVERVIEW_CHART_COLORS.grid}
              strokeWidth={1}
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              tick={{ fill: '#9ca3af', fontSize: 12 }}
            />

            <YAxis
              domain={[0, yAxisScale.max]}
              ticks={yAxisScale.ticks}
              tickFormatter={formatRevenueYAxisTick}
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              width={48}
              tick={{ fill: '#9ca3af', fontSize: 12 }}
            />

            <Tooltip cursor={false} content={HiddenTooltip} />

            <Area
              type="monotone"
              dataKey="value"
              stroke={OVERVIEW_CHART_COLORS.line}
              strokeWidth={2.5}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />

            {activePoint ? (
              <RevenueChartHighlight point={activePoint} chartCopy={chartCopy} />
            ) : null}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {isZoomed ? (
        <span className={OVERVIEW_CHART_ZOOM_BADGE_CLASS} aria-label={chartCopy.zoomLevelLabel}>
          {formatZoomPercentage(zoomLevel)}
        </span>
      ) : null}
    </div>
  );
};

export default RevenueChart;
