'use client';

import { useState, useEffect } from 'react';
import { Concept, Mapping } from '@/lib/types';

interface MappingViewerProps {
  conceptCode: string;
}

interface MappingResult {
  mapping: Mapping;
  targetConcept: Concept;
}

export default function MappingViewer({ conceptCode }: MappingViewerProps) {
  const [mappings, setMappings] = useState<MappingResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMappings = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/mappings?code=${conceptCode}`);
        const data = await response.json();

        if (data.success) {
          setMappings(data.data);
        }
      } catch (error) {
        console.error('Error fetching mappings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMappings();
  }, [conceptCode]);

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const getMappingTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      exact: 'bg-green-100 text-green-800',
      narrow: 'bg-blue-100 text-blue-800',
      broad: 'bg-yellow-100 text-yellow-800',
      related: 'bg-purple-100 text-purple-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const groupedMappings = mappings.reduce((acc, mapping) => {
    const key = `${mapping.mapping.sourceOntology} → ${mapping.mapping.targetOntology}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(mapping);
    return acc;
  }, {} as Record<string, MappingResult[]>);

  return (
    <div className="space-y-6">
      {Object.entries(groupedMappings).map(([key, mappingGroup]) => (
        <div key={key}>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">{key}</h3>
          <div className="space-y-3">
            {mappingGroup.map((mapping, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-blue-300 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">
                      {mapping.targetConcept.name}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      {mapping.targetConcept.description}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${getMappingTypeColor(
                        mapping.mapping.mappingType
                      )}`}
                    >
                      {mapping.mapping.mappingType}
                    </span>
                    <span className="px-2 py-1 text-xs rounded-full bg-gray-200 text-gray-700">
                      {Math.round(mapping.mapping.confidence * 100)}%
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span className="font-mono">{mapping.mapping.sourceCode}</span>
                  <span>→</span>
                  <span className="font-mono">{mapping.mapping.targetCode}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {mappings.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No cross-ontology mappings available for this concept
        </div>
      )}
    </div>
  );
}
