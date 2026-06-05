import { useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function useSearch() {
  const { getToken } = useAuth();
  const [results, setResults] = useState([]);
  const [facets, setFacets] = useState({});
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (params) => {
    setLoading(true);
    try {
      const token = await getToken();
      const query = new URLSearchParams(params).toString();
      const res = await fetch(`/api/search?${query}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Error en búsqueda');
      const data = await res.json();
      setResults(data.results || []);
      setFacets(data.facets || {});
      setTotalCount(data.totalCount || 0);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  return { results, facets, totalCount, totalPages, loading, search };
}