import { useSearchParams } from 'react-router-dom';

export default function Pagination({ totalPages }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    searchParams.set('page', page.toString());
    setSearchParams(searchParams);
  };

  if (totalPages <= 1) return null;

  // Calcular rango de páginas a mostrar (máximo 5)
  let startPage = Math.max(1, currentPage - 2);
  let endPage = Math.min(totalPages, currentPage + 2);

  // Ajustar si estamos cerca del inicio o del final
  if (endPage - startPage < 4) {
    if (startPage === 1) {
      endPage = Math.min(totalPages, startPage + 4);
    } else {
      startPage = Math.max(1, endPage - 4);
    }
  }

  const pages = [];
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <div className="flex justify-center items-center gap-2 py-4">
      <button
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1 bg-slate-700 rounded disabled:opacity-50 hover:bg-slate-600 transition"
      >
        Anterior
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => goToPage(p)}
          className={`px-3 py-1 rounded transition ${
            p === currentPage
              ? 'bg-cyan-400 text-slate-900'
              : 'bg-slate-700 hover:bg-slate-600'
          }`}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1 bg-slate-700 rounded disabled:opacity-50 hover:bg-slate-600 transition"
      >
        Siguiente
      </button>
    </div>
  );
}