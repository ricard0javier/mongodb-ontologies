'use client';

import { useState, useEffect } from 'react';

interface ConceptStat {
  _id: string;
  total: number;
  active: number;
  deprecated: number;
}

interface MappingStat {
  sourceOntology: string;
  targetOntology: string;
  count: number;
  avgConfidence: number;
}

interface Stats {
  concepts: ConceptStat[];
  mappings: MappingStat[];
}

export default function StatsPanel() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats');
        const data = await response.json();

        if (data.success) {
          setStats(data.data);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="mongodb-card p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-mongodb-slate-100 rounded w-3/4 mb-4"></div>
          <div className="border-b border-mongodb-slate-100 pb-4">
            <div className="h-10 bg-mongodb-slate-100 rounded w-1/2 mb-2"></div>
            <div className="h-4 bg-mongodb-slate-100 rounded w-1/3"></div>
          </div>
          <div className="space-y-2 mt-4">
            <div className="h-4 bg-mongodb-slate-100 rounded"></div>
            <div className="h-4 bg-mongodb-slate-100 rounded w-5/6"></div>
            <div className="h-4 bg-mongodb-slate-100 rounded w-4/6"></div>
          </div>
          <div className="border-t border-mongodb-slate-100 pt-4 mt-4">
            <div className="h-8 bg-mongodb-slate-100 rounded w-2/3 mb-2"></div>
            <div className="h-4 bg-mongodb-slate-100 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const totalConcepts = stats.concepts.reduce((sum, s) => sum + s.total, 0);
  const totalMappings = stats.mappings.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="space-y-6">
      <div className="mongodb-card p-6">
        <h3 className="text-lg font-serif font-normal text-mongodb-black mb-6">Database Statistics</h3>

        <div className="space-y-6">
          <div className="border-b border-mongodb-slate-100 pb-5">
            <div className="text-4xl font-bold text-mongodb-green-dark mb-1">{totalConcepts.toLocaleString()}</div>
            <div className="text-sm text-mongodb-slate-400 font-medium">Total Concepts</div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-mongodb-slate-400 uppercase tracking-wider mb-3">By Ontology Type</h4>
            <div className="space-y-2">
              {stats.concepts.map((stat) => (
                <div key={stat._id} className="flex items-center justify-between text-sm bg-mongodb-slate-50 px-3 py-2 rounded-lg">
                  <span className="text-mongodb-slate-600 font-medium">{stat._id}</span>
                  <span className="font-bold text-mongodb-slate-700">{stat.total.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-mongodb-slate-100 pt-5">
            <div className="text-3xl font-bold text-mongodb-green-dark mb-1">{totalMappings.toLocaleString()}</div>
            <div className="text-sm text-mongodb-slate-400 font-medium">Cross-Ontology Mappings</div>
          </div>

          {stats.mappings.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-mongodb-slate-400 uppercase tracking-wider mb-3">Mapping Coverage</h4>
              <div className="space-y-3">
                {stats.mappings.slice(0, 5).map((mapping, index) => (
                  <div key={index} className="text-xs">
                    <div className="flex justify-between text-mongodb-slate-600 mb-2">
                      <span className="font-medium">
                        {mapping.sourceOntology} <span className="text-mongodb-green">→</span> {mapping.targetOntology}
                      </span>
                      <span className="font-bold text-mongodb-slate-700">{mapping.count}</span>
                    </div>
                    <div className="w-full bg-mongodb-slate-100 rounded-full h-2">
                      <div
                        className="bg-mongodb-green h-2 rounded-full transition-all duration-300"
                        style={{ width: `${mapping.avgConfidence * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-gradient-to-br from-mongodb-green-50 to-mongodb-green-100 rounded-xl p-6 border border-mongodb-green-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center p-1 shadow-sm">
            <img
              src="https://d2lgmzy8vjj79z.cloudfront.net/mongodb.svg"
              alt="MongoDB"
              className="w-full h-full"
            />
          </div>
          <h4 className="text-sm font-bold text-mongodb-green-dark">MongoDB Atlas Capabilities</h4>
        </div>
        <ul className="text-xs text-mongodb-slate-700 space-y-2">
          <li className="flex items-start gap-2">
            <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
            </svg>
            <span>Flexible document model for complex medical concepts</span>
          </li>
          <li className="flex items-start gap-2">
            <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
            </svg>
            <span>Graph traversal for hierarchy navigation</span>
          </li>
          <li className="flex items-start gap-2">
            <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
            </svg>
            <span>Aggregation pipelines for relationship queries</span>
          </li>
          <li className="flex items-start gap-2">
            <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
            </svg>
            <span>Atlas Search with fuzzy matching & autocomplete</span>
          </li>
          <li className="flex items-start gap-2">
            <svg className="w-4 h-4 text-mongodb-green-dark mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
            </svg>
            <span>Cross-ontology mapping support</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
