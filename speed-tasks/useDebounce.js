import { useState, useEffect } from 'react';

/**
 * useDebounce Hook
 *
 * Delays updating the returned value until `delay` ms have elapsed
 * since the last change to `value`. Useful for search inputs, API calls,
 * and any scenario where rapid state changes should be batched.
 *
 * @param {*} value - The raw value to debounce
 * @param {number} delay - Debounce window in ms (default: 300)
 * @returns {*} The debounced value
 *
 * @example
 * const [search, setSearch] = useState('');
 * const debouncedSearch = useDebounce(search, 500);
 *
 * useEffect(() => {
 *   if (debouncedSearch) fetchResults(debouncedSearch);
 * }, [debouncedSearch]);
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: cancel pending update if value or delay changes
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
