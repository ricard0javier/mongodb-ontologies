'use client';

import { useState, useEffect } from 'react';
import { OntologyDefinition } from '@/lib/types';

const ONTOLOGY_COLORS: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  'ICD-10':         { bg: 'bg-blue-50',   text: 'text-blue-700',  border: 'border-blue-200',  dot: 'bg-blue-400' },
  'SNOMED-CT':      { bg: 'bg-violet-50', text: 'text-violet-700',border: 'border-violet-200',dot: 'bg-violet-400' },
  'RxNorm':         { bg: 'bg-amber-50',  text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-400' },
  'cross-ontology': { bg: 'bg-mongodb-green-50', text: 'text-mongodb-green-dark', border: 'border-mongodb-green-200', dot: 'bg-mongodb-green' },
};

const DEFAULT_COLOR = { bg: 'bg-mongodb-slate-50', text: 'text-mongodb-slate-600', border: 'border-mongodb-slate-200', dot: 'bg-mongodb-slate-400' };

function getColor(id: string) {
  return ONTOLOGY_COLORS[id] ?? DEFAULT_COLOR;
}

export default function OntologyDefinitionsPanel() {
  const [definitions, setDefinitions] = useState<OntologyDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/ontology-definitions')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setDefinitions(data.data);
          if (data.data.length > 0) setOpenId(data.data[0].ontologyId);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mongodb-card p-6">
        <div className="animate-pulse space-y-3">
          <div className="h-5 bg-mongodb-slate-100 rounded w-2/3 mb-4" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 bg-mongodb-slate-100 rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!definitions.length) return null;

  return (
    <div className="mongodb-card p-6">
      <h3 className="text-lg font-serif font-normal text-mongodb-black mb-4">
        Ontology Schema
      </h3>
      <p className="text-xs text-mongodb-slate-400 mb-5 leading-relaxed">
        Node types and allowed relationship rules per ontology — stored in{' '}
        <code className="font-mono bg-mongodb-slate-50 px-1 py-0.5 rounded text-mongodb-slate-600">
          ontology_definitions
        </code>
      </p>

      <div className="space-y-2">
        {definitions.map((def) => {
          const color = getColor(def.ontologyId);
          const isOpen = openId === def.ontologyId;

          return (
            <div
              key={def.ontologyId}
              className={`rounded-lg border ${color.border} overflow-hidden`}
            >
              {/* Accordion header */}
              <button
                className={`w-full flex items-center justify-between px-4 py-3 text-left transition-colors ${
                  isOpen ? color.bg : 'bg-white hover:bg-mongodb-slate-50'
                }`}
                onClick={() => setOpenId(isOpen ? null : def.ontologyId)}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${color.dot}`} />
                  <span className={`text-sm font-semibold truncate ${isOpen ? color.text : 'text-mongodb-slate-700'}`}>
                    {def.ontologyId}
                  </span>
                  <span className="text-xs text-mongodb-slate-400 flex-shrink-0">v{def.version}</span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <span className="text-xs text-mongodb-slate-400">
                    {def.nodeTypes.length} types · {def.relationshipRules.length} rules
                  </span>
                  <svg
                    className={`w-4 h-4 text-mongodb-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {/* Accordion body */}
              {isOpen && (
                <div className={`px-4 pb-4 pt-3 ${color.bg} border-t ${color.border}`}>
                  {def.description && (
                    <p className="text-xs text-mongodb-slate-500 mb-4 leading-relaxed">{def.description}</p>
                  )}

                  {/* Node types */}
                  {def.nodeTypes.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-xs font-semibold text-mongodb-slate-400 uppercase tracking-wider mb-2">
                        Node Types
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {def.nodeTypes.map((nt) => (
                          <span
                            key={nt.id}
                            title={nt.description}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border ${color.border} ${color.text} bg-white`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${color.dot}`} />
                            {nt.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {def.nodeTypes.length === 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-mongodb-slate-400 italic">
                        References node types from other ontologies
                      </p>
                    </div>
                  )}

                  {/* Relationship rules */}
                  {def.relationshipRules.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-mongodb-slate-400 uppercase tracking-wider mb-2">
                        Allowed Relationships
                      </h4>
                      <div className="space-y-1.5">
                        {def.relationshipRules.map((rule, i) => (
                          <div
                            key={i}
                            title={rule.description}
                            className="flex items-center gap-1.5 text-xs bg-white rounded-md px-2.5 py-1.5 border border-mongodb-slate-100"
                          >
                            <span className="font-mono text-mongodb-slate-500">{rule.sourceNodeType}</span>
                            <span className="text-mongodb-slate-300">→</span>
                            <span className={`font-semibold px-1.5 py-0.5 rounded ${color.bg} ${color.text}`}>
                              {rule.type}
                            </span>
                            <span className="text-mongodb-slate-300">→</span>
                            <span className="font-mono text-mongodb-slate-500">{rule.targetNodeType}</span>
                            {rule.targetOntologyId && (
                              <span className="ml-auto text-mongodb-slate-400 text-[10px] font-medium bg-mongodb-slate-50 px-1.5 py-0.5 rounded">
                                {rule.targetOntologyId}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
