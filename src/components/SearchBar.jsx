import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAutocomplete } from '../hooks/useAutocomplete';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { suggestions, fetchSuggestions } = useAutocomplete();
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => fetchSuggestions(query), 300);
    return () => clearTimeout(timer);
  }, [query, fetchSuggestions]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/?q=${encodeURIComponent(query.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleSelect = (suggestion) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    navigate(`/?q=${encodeURIComponent(suggestion)}`);
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
          }}
          placeholder="Buscar productos..."
          className="w-full p-3 bg-slate-700 rounded-lg border border-slate-600 focus:border-cyan-400 outline-none"
        />
      </form>
      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute top-full mt-2 w-full bg-slate-700 border border-slate-600 rounded-lg overflow-hidden shadow-lg z-50">
          {suggestions.map((s, i) => (
            <li
              key={i}
              onClick={() => handleSelect(s)}
              className="px-4 py-2 hover:bg-slate-600 cursor-pointer transition"
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}