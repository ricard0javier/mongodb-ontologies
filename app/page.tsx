"use client";

import ConceptCard from "@/components/ConceptCard";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import GraphViewer from "@/components/GraphViewer";
import HierarchyViewer from "@/components/HierarchyViewer";
import MappingViewer from "@/components/MappingViewer";
import OntologyDefinitionsPanel from "@/components/OntologyDefinitionsPanel";
import RelationshipViewer from "@/components/RelationshipViewer";
import SavedQueries from "@/components/SavedQueries";
import SearchBar from "@/components/SearchBar";
import StatsPanel from "@/components/StatsPanel";
import { Concept } from "@/lib/types";
import { useState } from "react";

export default function Home() {
  const [selectedConcept, setSelectedConcept] = useState<Concept | null>(null);
  const [activeTab, setActiveTab] = useState<
    "hierarchy" | "relationships" | "mappings" | "graph"
  >("hierarchy");

  return (
    <div className="min-h-screen bg-mongodb-slate-50">
      <header className="bg-white border-b border-mongodb-slate-100">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 mb-3">
            <div className="flex items-center gap-5">
              <img
                src="https://d2lgmzy8vjj79z.cloudfront.net/mongodb.svg"
                alt="MongoDB Logo"
                className="h-12 w-auto"
              />
              <div className="border-l-2 border-mongodb-slate-200 pl-5">
                <h1 className="text-3xl font-serif font-normal text-mongodb-black tracking-tight">
                  Healthcare Ontologies
                </h1>
                <p className="text-mongodb-light-white font-medium text-sm">
                  Demonstrating MongoDB Atlas capabilities
                </p>
              </div>
            </div>
          </div>
          <p className="text-mongodb-slate-400 text-sm max-w-3xl">
            Demonstrating MongoDB's advanced capabilities for managing complex
            healthcare terminologies, semantic relationships, and cross-ontology
            mappings at scale
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <SearchBar onSelectConcept={setSelectedConcept} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {selectedConcept ? (
              <>
                <ConceptCard concept={selectedConcept} />

                <div className="mt-6 mongodb-card">
                  <div className="border-b border-mongodb-slate-100">
                    <nav className="flex -mb-px overflow-x-auto">
                      <button
                        onClick={() => setActiveTab("hierarchy")}
                        className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                          activeTab === "hierarchy"
                            ? "border-mongodb-green text-mongodb-green-dark"
                            : "border-transparent text-mongodb-slate-400 hover:text-mongodb-slate-600 hover:border-mongodb-slate-200"
                        }`}
                      >
                        Hierarchy
                      </button>
                      <button
                        onClick={() => setActiveTab("relationships")}
                        className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                          activeTab === "relationships"
                            ? "border-mongodb-green text-mongodb-green-dark"
                            : "border-transparent text-mongodb-slate-400 hover:text-mongodb-slate-600 hover:border-mongodb-slate-200"
                        }`}
                      >
                        Relationships
                      </button>
                      <button
                        onClick={() => setActiveTab("mappings")}
                        className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                          activeTab === "mappings"
                            ? "border-mongodb-green text-mongodb-green-dark"
                            : "border-transparent text-mongodb-slate-400 hover:text-mongodb-slate-600 hover:border-mongodb-slate-200"
                        }`}
                      >
                        Cross-Ontology Mappings
                      </button>
                      <button
                        onClick={() => setActiveTab("graph")}
                        className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                          activeTab === "graph"
                            ? "border-mongodb-green text-mongodb-green-dark"
                            : "border-transparent text-mongodb-slate-400 hover:text-mongodb-slate-600 hover:border-mongodb-slate-200"
                        }`}
                      >
                        Graph Visualization
                      </button>
                    </nav>
                  </div>

                  <div className="p-6">
                    <ErrorBoundary>
                      {activeTab === "hierarchy" && (
                        <HierarchyViewer conceptCode={selectedConcept.code} />
                      )}
                      {activeTab === "relationships" && (
                        <RelationshipViewer
                          conceptCode={selectedConcept.code}
                        />
                      )}
                      {activeTab === "mappings" && (
                        <MappingViewer conceptCode={selectedConcept.code} />
                      )}
                      {activeTab === "graph" && (
                        <GraphViewer conceptCode={selectedConcept.code} />
                      )}
                    </ErrorBoundary>
                  </div>
                </div>
              </>
            ) : (
              <div className="mongodb-card p-16 text-center">
                <svg
                  className="mx-auto h-16 w-16 text-mongodb-slate-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <h3 className="mt-6 text-xl font-semibold text-mongodb-slate-700">
                  Search for a medical concept
                </h3>
                <p className="mt-3 text-sm text-mongodb-slate-400 max-w-md mx-auto">
                  Use the search bar above to explore medical concepts,
                  diseases, drugs, or procedures. Try fuzzy matching for
                  flexible searches.
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-1 space-y-6">
            <ErrorBoundary>
              <StatsPanel />
            </ErrorBoundary>
            <ErrorBoundary>
              <OntologyDefinitionsPanel />
            </ErrorBoundary>
          </div>
        </div>

        <div className="mt-8">
          <SavedQueries onSelectConcept={setSelectedConcept} />
        </div>
      </main>
    </div>
  );
}
