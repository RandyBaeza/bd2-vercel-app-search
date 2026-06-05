import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

const MIN_LIMIT = 0;
const MAX_LIMIT = 20000;
const STEP = 100;

export default function PriceRangeSlider() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialMin = Number(searchParams.get('minPrice')) || MIN_LIMIT;
  const initialMax = Number(searchParams.get('maxPrice')) || MAX_LIMIT;

  const [minVal, setMinVal] = useState(initialMin);
  const [maxVal, setMaxVal] = useState(initialMax);

  useEffect(() => {
    const urlMin = Number(searchParams.get('minPrice')) || MIN_LIMIT;
    const urlMax = Number(searchParams.get('maxPrice')) || MAX_LIMIT;
    setMinVal(urlMin);
    setMaxVal(urlMax);
  }, [searchParams]);

  const applyPrice = useCallback(() => {
    const newParams = new URLSearchParams(searchParams);
    if (minVal > MIN_LIMIT) {
      newParams.set('minPrice', minVal.toString());
    } else {
      newParams.delete('minPrice');
    }
    if (maxVal < MAX_LIMIT) {
      newParams.set('maxPrice', maxVal.toString());
    } else {
      newParams.delete('maxPrice');
    }
    setSearchParams(newParams);
  }, [minVal, maxVal, searchParams, setSearchParams]);

  const handleMinChange = (e) => {
    const value = Math.min(Number(e.target.value), maxVal - STEP);
    setMinVal(value);
  };
  const handleMaxChange = (e) => {
    const value = Math.max(Number(e.target.value), minVal + STEP);
    setMaxVal(value);
  };

  // Porcentajes para la barra coloreada
  const leftPercent = ((minVal - MIN_LIMIT) / (MAX_LIMIT - MIN_LIMIT)) * 100;
  const rightPercent = ((maxVal - MIN_LIMIT) / (MAX_LIMIT - MIN_LIMIT)) * 100;

  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-cyan-400 uppercase mb-3">Precio</h3>

      {/* Contenedor del slider con altura suficiente para los controles */}
      <div className="relative h-12 mb-2">
        {/* Pista de fondo */}
        <div className="absolute top-1/2 -translate-y-1/2 w-full h-2 bg-slate-600 rounded-full" />
        {/* Pista coloreada (rango seleccionado) */}
        <div
          className="absolute top-1/2 -translate-y-1/2 h-2 bg-gradient-to-r from-cyan-400 to-violet-500 rounded-full"
          style={{ left: `${leftPercent}%`, right: `${100 - rightPercent}%` }}
        />
        {/* Input min */}
        <input
          type="range"
          min={MIN_LIMIT}
          max={MAX_LIMIT}
          step={STEP}
          value={minVal}
          onChange={handleMinChange}
          onMouseUp={applyPrice}
          onTouchEnd={applyPrice}
          className="absolute top-0 left-0 w-full h-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:z-10 [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-cyan-400 [&::-moz-range-thumb]:shadow-lg [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-0"
        />
        {/* Input max */}
        <input
          type="range"
          min={MIN_LIMIT}
          max={MAX_LIMIT}
          step={STEP}
          value={maxVal}
          onChange={handleMaxChange}
          onMouseUp={applyPrice}
          onTouchEnd={applyPrice}
          className="absolute top-0 left-0 w-full h-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-400 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:z-10 [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-violet-400 [&::-moz-range-thumb]:shadow-lg [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-0"
        />
      </div>

      {/* Etiquetas de precio debajo, claramente visibles */}
      <div className="flex justify-between items-center text-sm text-slate-300 font-medium px-1">
        <span className="bg-slate-700/60 px-2 py-0.5 rounded">${minVal.toLocaleString()}</span>
        <span className="bg-slate-700/60 px-2 py-0.5 rounded">${maxVal.toLocaleString()}</span>
      </div>
    </div>
  );
}