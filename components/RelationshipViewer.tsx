'use client';

import { useState, useEffect } from 'react';
import { Concept } from '@/lib/types';

interface RelationshipViewerProps {
  conceptCode: string;
}

interface RelatedConcept {
  concept: Concept;
  relationshipType: string;
}

export default function RelationshipViewer({ conceptCode }: RelationshipViewerProps) {
  const [relationships, setRelationships] = useState<RelatedConcept[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');

  useEffect(() => {
    const fetchRelationships = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/concepts/${conceptCode}/relationships`);
        const data = await response.json();

        if (data.success) {
          setRelationships(data.data);
        }
      } catch (error) {
        console.error('Error fetching relationships:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRelationships();
  }, [conceptCode]);

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const relationshipTypes = Array.from(
    new Set(relationships.map((r) => r.relationshipType))
  );

  const filteredRelationships =
    selectedType === 'all'
      ? relationships
      : relationships.filter((r) => r.relationshipType === selectedType);

  const getRelationshipColor = (type: string) => {
    const colors: Record<string, string> = {
      'is-a': 'bg-blue-100 text-blue-800',
      'part-of': 'bg-green-100 text-green-800',
      treats: 'bg-purple-100 text-purple-800',
      causes: 'bg-red-100 text-red-800',
      'associated-with': 'bg-yellow-100 text-yellow-800',
      contraindicated: 'bg-orange-100 text-orange-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setSelectedType('all')}
          className={`px-3 py-1 text-sm rounded-full ${
            selectedType === 'all'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All ({relationships.length})
        </button>
        {relationshipTypes.map((type) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={`px-3 py-1 text-sm rounded-full ${
              selectedType === type
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {type} ({relationships.filter((r) => r.relationshipType === type).length})
          </button>
        ))}
      </div>

      {filteredRelationships.length > 0 ? (
        <div className="space-y-3">
          {filteredRelationships.map((rel, index) => (
            <div
              key={index}
              className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-blue-300 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{rel.concept.name}</div>
                  <div className="text-sm text-gray-500 mt-1">{rel.concept.description}</div>
                  <div className="text-xs text-gray-400 mt-2">
                    {rel.concept.code} • {rel.concept.ontologyType}
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${getRelationshipColor(rel.relationshipType)}`}>
                  {rel.relationshipType}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          No relationships found
          {selectedType !== 'all' && ` for type "${selectedType}"`}
        </div>
      )}
    </div>
  );
}
