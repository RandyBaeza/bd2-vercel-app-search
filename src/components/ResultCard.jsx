import { Link, useSearchParams } from 'react-router-dom';

export default function ResultCard({ document }) {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';

  const titleHtml = document.highlight?.title?.[0];
  const descHtml = document.highlight?.short_description?.[0];

  return (
    <Link to={`/document/${document.id}${q ? `?q=${encodeURIComponent(q)}` : ''}`} className="block">
      <div className="bg-slate-800/80 backdrop-blur-lg p-4 rounded-xl border border-slate-700 hover:border-cyan-400 transition transform hover:scale-[1.02] h-full">
        {titleHtml ? (
          <h3 className="text-lg font-semibold text-cyan-400 mb-2" dangerouslySetInnerHTML={{ __html: titleHtml }} />
        ) : (
          <h3 className="text-lg font-semibold text-cyan-400 mb-2">{document.title}</h3>
        )}

        {descHtml ? (
          <p className="text-slate-400 text-sm mb-3 line-clamp-3" dangerouslySetInnerHTML={{ __html: descHtml }} />
        ) : (
          <p className="text-slate-400 text-sm mb-3 line-clamp-3">{document.short_description}</p>
        )}

        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500">{document.category}</span>
          <span className="text-violet-400 font-bold">${document.price}</span>
        </div>
      </div>
    </Link>
  );
}