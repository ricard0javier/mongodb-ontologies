'use client';

import { useState, useEffect, useRef } from 'react';
import { Concept } from '@/lib/types';

interface SearchBarProps {
  onSelectConcept: (concept: Concept) => void;
}

export default function SearchBar({ onSelectConcept }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Concept[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [fuzzyMode, setFuzzyMode] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const searchConcepts = async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      setLoading(true);

      try {
        const mode = fuzzyMode ? 'fuzzy' : 'autocomplete';
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(query)}&mode=${mode}&limit=10`,
          { signal: abortControllerRef.current.signal }
        );
        const data = await response.json();
        if (data.success) {
          const concepts = fuzzyMode
            ? data.data.map((result: any) => result.concept || result)
            : data.data;
          setResults(concepts);
          setShowDropdown(true);
        }
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Search error:', error);
        }
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(searchConcepts, 300);
    return () => {
      clearTimeout(debounce);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [query, fuzzyMode]);

  const handleSelect = (concept: Concept) => {
    onSelectConcept(concept);
    setQuery(concept.name);
    setShowDropdown(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex gap-3 items-center">
        <div className="flex-1 relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setShowDropdown(true)}
            placeholder={fuzzyMode ? "Try: 'dbts', 'mtfrmn', 'hypr'... (fuzzy matching enabled)" : "Search for medical concepts, diseases, drugs..."}
            className="mongodb-input pl-12 text-base shadow-mongodb"
          />
        <svg
          className="absolute left-4 top-4 h-5 w-5 text-mongodb-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
          {loading && (
            <div className="absolute right-4 top-4">
              <div className="animate-spin h-5 w-5 border-2 border-mongodb-green border-t-transparent rounded-full"></div>
            </div>
          )}
        </div>

        <button
          onClick={() => setFuzzyMode(!fuzzyMode)}
          className={`px-5 py-3 text-sm font-medium rounded-lg transition-all duration-200 whitespace-nowrap shadow-mongodb ${
            fuzzyMode
              ? 'bg-mongodb-green text-mongodb-slate-900 hover:bg-mongodb-green-400'
              : 'bg-white text-mongodb-slate-600 border border-mongodb-slate-200 hover:border-mongodb-slate-300 hover:bg-mongodb-slate-50'
          }`}
          title={fuzzyMode ? 'Fuzzy search enabled' : 'Fuzzy search disabled'}
        >
          <span className="flex items-center gap-2">
            {fuzzyMode ? (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                Fuzzy
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Exact
              </>
            )}
          </span>
        </button>
      </div>

      {showDropdown && results.length > 0 && (
        <div className="absolute z-10 w-full mt-2 bg-white border border-mongodb-slate-200 rounded-xl shadow-mongodb-lg max-h-96 overflow-y-auto">
          {results.map((concept) => (
            <button
              key={concept._id?.toString()}
              onClick={() => handleSelect(concept)}
              className="w-full px-5 py-4 text-left hover:bg-mongodb-green-50 border-b border-mongodb-slate-100 last:border-b-0 transition-colors first:rounded-t-xl last:rounded-b-xl"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="font-medium text-mongodb-slate-700 mb-1">{concept.name}</div>
                  <div className="text-sm text-mongodb-slate-400 font-mono">
                    {concept.code} <span className="text-mongodb-slate-300">•</span> {concept.ontologyType}
                  </div>
                </div>
                <span className={`mongodb-badge ${
                  concept.status === 'active'
                    ? 'bg-mongodb-green-100 text-mongodb-green-dark'
                    : 'bg-mongodb-slate-100 text-mongodb-slate-500'
                }`}>
                  {concept.status}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
