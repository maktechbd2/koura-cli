import { useCallback, useEffect, useMemo, useState } from 'react';

export const normalizeSearchValue = (value) => String(value ?? '').trim().toLocaleLowerCase();

export const matchesServiceTitle = (service, query) => {
  const normalizedQuery = normalizeSearchValue(query);
  if (!normalizedQuery) {
    return true;
  }

  return String(service?.title ?? '')
    .toLocaleLowerCase()
    .includes(normalizedQuery);
};

const useLandingSearch = (services, { initialQuery = '' } = {}) => {
  const [searchValue, setSearchValue] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(() => normalizeSearchValue(initialQuery));

  useEffect(() => {
    setSearchValue(initialQuery);
    setSubmittedQuery(normalizeSearchValue(initialQuery));
  }, [initialQuery]);

  const filteredServices = useMemo(
    () => services.filter((service) => matchesServiceTitle(service, submittedQuery)),
    [services, submittedQuery],
  );

  const handleSearchChange = useCallback((event) => {
    const nextValue = event.target.value;
    setSearchValue(nextValue);
    if (!nextValue.trim()) {
      setSubmittedQuery('');
    }
  }, []);

  const handleSearchSubmit = useCallback(
    (event) => {
      event.preventDefault();
      setSubmittedQuery(normalizeSearchValue(searchValue));
    },
    [searchValue],
  );

  const clearSearch = useCallback(() => {
    setSearchValue('');
    setSubmittedQuery('');
  }, []);

  return {
    submittedQuery,
    clearSearch,
    filteredServices,
    searchValue,
    handleSearchChange,
    handleSearchSubmit,
  };
};

export default useLandingSearch;
