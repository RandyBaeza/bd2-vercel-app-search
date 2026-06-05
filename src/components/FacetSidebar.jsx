import { useSearchParams } from 'react-router-dom';
import PriceRangeSlider from './PriceRangeSlider';

// Función para formatear nombres de categorías/entidades
const formatLabel = (raw) => {
  if (!raw) return raw;
  // Reemplazar guiones y guiones bajos por espacios
  let pretty = raw.replace(/[-_]/g, ' ');
  // Capitalizar cada palabra
  pretty = pretty.replace(/\b\w/g, (char) => char.toUpperCase());
  return pretty;
};

export default function FacetSidebar({ facets }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const toggleFacet = (key, value) => {
    const current = searchParams.get(key);
    if (current === value) {
      searchParams.delete(key);
    } else {
      searchParams.set(key, value);
    }
    setSearchParams(searchParams);
  };

  const renderFacet = (name, path) => {
    const data = facets?.[name];
    if (!data) return null;
    const buckets = data.buckets || [];
    if (buckets.length === 0) return null;

    return (
      <div key={name} className="mb-6">
        <h3 className="text-sm font-semibold text-cyan-400 uppercase mb-2">
          {name === 'categoryFacet' ? 'Categoría' : name === 'entityLabelFacet' ? 'Entidad' : 'Fecha'}
        </h3>
        <ul className="space-y-1">
          {buckets.map((bucket) => (
            <li key={bucket._id}>
              <button
                onClick={() => toggleFacet(path, bucket._id)}
                className={`w-full flex justify-between px-3 py-2 rounded text-sm hover:bg-slate-700 transition ${
                  searchParams.get(path) === bucket._id ? 'bg-cyan-400/20 text-cyan-300' : 'text-slate-300'
                }`}
              >
                {/* Mostrar el nombre formateado, pero el valor de filtro sigue siendo el original */}
                <span>{formatLabel(bucket._id)}</span>
                <span className="text-xs bg-slate-600 px-2 py-0.5 rounded-full">{bucket.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <aside className="w-64 bg-slate-800/50 backdrop-blur-lg p-4 border-r border-slate-700 overflow-y-auto">
      <h2 className="text-lg font-bold text-slate-200 mb-4">Filtros</h2>
      
      <PriceRangeSlider />

      {renderFacet('categoryFacet', 'category')}
      {renderFacet('entityLabelFacet', 'entityLabel')}
      {renderFacet('dateFacet', 'date')}
    </aside>
  );
}