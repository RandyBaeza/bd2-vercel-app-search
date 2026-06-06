import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function DocumentPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const { getToken } = useAuth();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        // Si hay un término de búsqueda, lo pasamos como parámetro a la API
        const query = q ? `?q=${encodeURIComponent(q)}` : '';
        const res = await fetch(`/api/documents/${id}${query}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setDoc(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, q, getToken]);

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div></div>;
  if (!doc) return <p className="text-center text-red-400">Documento no encontrado</p>;

  // Textos resaltados si vienen del backend
  const titleHtml = doc.highlight?.title?.[0];
  const descHtml = doc.highlight?.short_description?.[0];
  const showHighlight = !!titleHtml || !!descHtml;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-indigo-950 p-8">
      <Link to={`/?${q ? `q=${encodeURIComponent(q)}` : ''}`} className="text-cyan-400 hover:underline mb-4 inline-block">&larr; Volver a resultados</Link>
      <div className="max-w-3xl mx-auto bg-slate-800/80 backdrop-blur-lg p-8 rounded-2xl border border-slate-700 mt-4">
        {/* Título */}
        {showHighlight ? (
          <h1 className="text-3xl font-bold text-cyan-400 mb-4" dangerouslySetInnerHTML={{ __html: titleHtml || doc.title }} />
        ) : (
          <h1 className="text-3xl font-bold text-cyan-400 mb-4">{doc.title}</h1>
        )}

        {/* Descripción completa */}
        {showHighlight ? (
          <p className="text-slate-300 mb-6" dangerouslySetInnerHTML={{ __html: descHtml || doc.description }} />
        ) : (
          <p className="text-slate-300 mb-6">{doc.description}</p>
        )}

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-slate-500">Precio:</span> <span className="text-violet-400 font-bold">${doc.price}</span></div>
          <div><span className="text-slate-500">Categoría:</span> {doc.category}</div>
          <div><span className="text-slate-500">Marca:</span> {doc.brand}</div>
          <div><span className="text-slate-500">Stock:</span> {doc.stock}</div>
          <div><span className="text-slate-500">SKU:</span> {doc.sku}</div>
          <div><span className="text-slate-500">Rating:</span> {doc.rating}</div>
        </div>
        {doc.entities && doc.entities.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-cyan-300 mb-2">Entidades detectadas</h3>
            <ul className="flex flex-wrap gap-2">
              {doc.entities.map((e, i) => (
                <li key={i} className="px-3 py-1 bg-slate-700 rounded-full text-xs text-slate-300">
                  {e.text} <span className="text-cyan-400">({e.label})</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}