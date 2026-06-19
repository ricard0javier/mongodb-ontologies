'use client';

import { useState, useEffect } from 'react';
import { Concept } from '@/lib/types';

interface HierarchyViewerProps {
  conceptCode: string;
}

export default function HierarchyViewer({ conceptCode }: HierarchyViewerProps) {
  const [ancestors, setAncestors] = useState<Concept[]>([]);
  const [children, setChildren] = useState<Concept[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHierarchy = async () => {
      setLoading(true);
      try {
        const [ancestorsRes, childrenRes] = await Promise.all([
          fetch(`/api/concepts/${conceptCode}/ancestors`),
          fetch(`/api/concepts/${conceptCode}/children`),
        ]);

        const ancestorsData = await ancestorsRes.json();
        const childrenData = await childrenRes.json();

        if (ancestorsData.success) setAncestors(ancestorsData.data);
        if (childrenData.success) setChildren(childrenData.data);
      } catch (error) {
        console.error('Error fetching hierarchy:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHierarchy();
  }, [conceptCode]);

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {ancestors.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Ancestors</h3>
          <div className="space-y-2">
            {ancestors.map((ancestor, index) => (
              <div key={ancestor._id?.toString()} className="flex items-center gap-2">
                <div className="text-gray-400" style={{ marginLeft: `${index * 20}px` }}>
                  └─
                </div>
                <div className="flex-1 bg-gray-50 rounded-lg p-3 border border-gray-200">
                  <div className="font-medium text-gray-900">{ancestor.name}</div>
                  <div className="text-sm text-gray-500">
                    {ancestor.code} • {ancestor.ontologyType}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {children.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Children ({children.length})
          </h3>
          <div className="grid gap-3">
            {children.map((child) => (
              <div
                key={child._id?.toString()}
                className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-blue-300 transition-colors"
              >
                <div className="font-medium text-gray-900">{child.name}</div>
                <div className="text-sm text-gray-500 mt-1">{child.description}</div>
                <div className="text-xs text-gray-400 mt-2">
                  {child.code} • {child.ontologyType}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {ancestors.length === 0 && children.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No hierarchy information available for this concept
        </div>
      )}
    </div>
  );
}
