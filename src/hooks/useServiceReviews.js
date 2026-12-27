import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { buildServiceDetailsRoute } from '../config';
import {
  buildRatingDistributionFromStats,
  buildRatingSummaryFromStats,
  fetchServiceReviews,
} from '../services/reviews';

const EMPTY_SUMMARY = buildRatingSummaryFromStats(null);
const EMPTY_BREAKDOWN = buildRatingDistributionFromStats(null);

const useServiceReviews = () => {
  const { serviceId } = useParams();
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [breakdown, setBreakdown] = useState(EMPTY_BREAKDOWN);
  const [feedback, setFeedback] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(serviceId));

  useEffect(() => {
    let isActive = true;

    if (!serviceId) {
      setSummary(EMPTY_SUMMARY);
      setBreakdown(EMPTY_BREAKDOWN);
      setFeedback([]);
      setIsLoading(false);
      return undefined;
    }

    const load = async () => {
      setIsLoading(true);
      const result = await fetchServiceReviews({
        serviceId,
        page: 1,
        limit: 50,
      });

      if (!isActive) {
        return;
      }

      if (!result.error) {
        setSummary(result.ratingSummary);
        setBreakdown(result.ratingDistribution);
        setFeedback(result.reviews);
      } else {
        setSummary(EMPTY_SUMMARY);
        setBreakdown(EMPTY_BREAKDOWN);
        setFeedback([]);
      }
      setIsLoading(false);
    };

    load();

    return () => {
      isActive = false;
    };
  }, [serviceId]);

  const payload = useMemo(() => {
    if (!serviceId) {
      return null;
    }

    return {
      serviceId,
      summary,
      breakdown,
      feedback,
    };
  }, [breakdown, feedback, serviceId, summary]);

  const backPath = useMemo(
    () => (serviceId ? buildServiceDetailsRoute(serviceId) : '/'),
    [serviceId],
  );

  return {
    serviceId,
    payload,
    backPath,
    isLoading,
  };
};

export default useServiceReviews;
