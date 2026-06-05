import { useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function useAutocomplete() {
  const { getToken } = useAuth();
  const [suggestions, setSuggestions] = useState([]);

  const fetchSuggestions = useCallback(async (q) => {
    if (!q || q.length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const token = await getToken();
      const res = await fetch(`/api/autocomplete?q=${encodeURIComponent(q)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data);
      }
    } catch (err) {
      console.error(err);
    }
  }, [getToken]);

  return { suggestions, fetchSuggestions };
}