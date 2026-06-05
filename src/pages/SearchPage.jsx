import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import FacetSidebar from '../components/FacetSidebar';
import ResultsList from '../components/ResultsList';
import Pagination from '../components/Pagination';
import { useSearch } from '../hooks/useSearch';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const { results, facets, totalPages, loading, search } = useSearch();

  useEffect(() => {
    const params = Object.fromEntries(searchParams.entries());
    search(params);
  }, [searchParams, search]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-indigo-950">
      <Header />
      <div className="flex">
        <FacetSidebar facets={facets} />
        <main className="flex-1 p-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
            </div>
          ) : (
            <>
              <Pagination totalPages={totalPages} />
              <ResultsList results={results} />
            </>
          )}
        </main>
      </div>
    </div>
  );
}