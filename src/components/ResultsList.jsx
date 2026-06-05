import ResultCard from './ResultCard';

export default function ResultsList({ results }) {
  if (!results.length) {
    return <p className="text-slate-400 text-center py-12">No se encontraron resultados</p>;
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      {results.map((doc) => (
        <ResultCard key={doc.id} document={doc} />
      ))}
    </div>
  );
}