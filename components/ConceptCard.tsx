'use client';

import { Concept } from '@/lib/types';

interface ConceptCardProps {
  concept: Concept;
}

export default function ConceptCard({ concept }: ConceptCardProps) {
  return (
    <div className="mongodb-card p-8">
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <h2 className="text-3xl font-serif font-normal text-mongodb-black">{concept.name}</h2>
            <span
              className={`mongodb-badge ${
                concept.status === 'active'
                  ? 'bg-mongodb-green-100 text-mongodb-green-dark'
                  : concept.status === 'deprecated'
                  ? 'bg-mongodb-yellow/20 text-mongodb-slate-600'
                  : 'bg-mongodb-fuchsia/20 text-mongodb-slate-600'
              }`}
            >
              {concept.status}
            </span>
          </div>
          <p className="text-mongodb-slate-500 text-base leading-relaxed">{concept.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 pt-6 border-t border-mongodb-slate-100">
        <div>
          <dt className="text-xs font-semibold text-mongodb-slate-400 uppercase tracking-wider mb-2">Code</dt>
          <dd className="text-base text-mongodb-slate-700 font-mono bg-mongodb-slate-50 px-3 py-2 rounded-lg inline-block">{concept.code}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-mongodb-slate-400 uppercase tracking-wider mb-2">Ontology Type</dt>
          <dd className="text-base text-mongodb-slate-700">{concept.ontologyType}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-mongodb-slate-400 uppercase tracking-wider mb-2">Version</dt>
          <dd className="text-base text-mongodb-slate-700">{concept.version}</dd>
        </div>
        {concept.parentCode && (
          <div>
            <dt className="text-xs font-semibold text-mongodb-slate-400 uppercase tracking-wider mb-2">Parent Code</dt>
            <dd className="text-base text-mongodb-slate-700 font-mono bg-mongodb-slate-50 px-3 py-2 rounded-lg inline-block">{concept.parentCode}</dd>
          </div>
        )}
      </div>

      {concept.properties && Object.keys(concept.properties).length > 0 && (
        <div className="mt-6 pt-6 border-t border-mongodb-slate-100">
          <h3 className="text-xs font-semibold text-mongodb-slate-400 uppercase tracking-wider mb-4">Additional Properties</h3>
          <dl className="space-y-3">
            {Object.entries(concept.properties).map(([key, value]) => (
              <div key={key} className="flex justify-between items-center text-sm bg-mongodb-slate-50 px-4 py-2 rounded-lg">
                <dt className="text-mongodb-slate-500 font-medium">{key}:</dt>
                <dd className="text-mongodb-slate-700 font-semibold">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
