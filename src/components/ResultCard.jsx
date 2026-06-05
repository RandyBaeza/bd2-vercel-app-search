import { Link } from 'react-router-dom';

export default function ResultCard({ document }) {
  // Extraer highlighted fields si existen
  const title = document.highlight?.title?.[0] || document.title;
  const description = document.highlight?.short_description?.[0] || document.short_description;

  return (
    <Link to={`/document/${document.id}`} className="block">
      <div className="bg-slate-800/80 backdrop-blur-lg p-4 rounded-xl border border-slate-700 hover:border-cyan-400 transition transform hover:scale-[1.02] h-full">
        <h3 className="text-lg font-semibold text-cyan-400 mb-2" dangerouslySetInnerHTML={{ __html: title }} />
        <p className="text-slate-400 text-sm mb-3 line-clamp-3" dangerouslySetInnerHTML={{ __html: description }} />
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500">{document.category}</span>
          <span className="text-violet-400 font-bold">${document.price}</span>
        </div>
      </div>
    </Link>
  );
}