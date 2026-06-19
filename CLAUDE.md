# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Healthcare ontology demonstration showcasing MongoDB's capabilities for managing medical terminologies, relationships, and semantic data. The application demonstrates how MongoDB can handle complex healthcare ontologies including medical codes (ICD, SNOMED, RxNorm), drug-disease relationships, and hierarchical medical classifications.

## Architecture

**Full-stack Next.js application** with TypeScript:

- **Frontend**: Next.js App Router with React components (`/app`, `/components`)
- **Backend**: Next.js API routes (`/app/api`) connecting to MongoDB Atlas
- **Data Layer**: MongoDB collections storing ontology entities, relationships, and hierarchies

**Key MongoDB patterns used**:

- **Document-based ontology nodes**: Medical concepts stored as flexible documents with embedded properties
- **Graph relationships**: References and arrays modeling concept hierarchies (parent-child, is-a, part-of relationships)
- **Materialized paths or nested sets**: For efficient hierarchy traversals
- **Atlas Search**: Full-text search across medical terminology with fuzzy matching and autocomplete
- **Vector Search** (optional): Semantic similarity search for medical concepts using embeddings
- **Aggregation pipelines**: Complex queries for relationship traversal and ontology reasoning

**Suggested collection structure**:

- `concepts`: Core medical concepts (diseases, drugs, procedures) with properties and metadata
- `relationships`: Explicit edges between concepts with relationship types
- `hierarchies`: Pre-computed paths for fast ancestor/descendant queries
- `mappings`: Cross-ontology mappings (e.g., ICD-10 to SNOMED-CT)
- `ontology_definitions`: Meta-schema per ontology — node types and allowed relationship rules (one document per ontology: ICD-10, SNOMED-CT, RxNorm, cross-ontology)

## Development Commands

```bash
# Install dependencies
make install

# Development server (hot reload)
make dev

# Build for production
make build

# Run production build locally
make start

# Lint and type check
make lint

# Run tests
make test

# Database setup (seed sample ontology data)
make db:seed

# Database reset
make db:reset
```

## MongoDB Connection

**Connection pattern**: Use a singleton MongoDB client in `/lib/mongodb.ts` to prevent connection exhaustion in serverless Next.js API routes. The client should be reused across requests.

**Environment variables** (`.env.local`):

```
MONGODB_URI=mongodb+srv://...
MONGODB_DB=demo_ontologies
```

**Atlas Search indexes**: Create search indexes for `concepts` collection to enable:

- Autocomplete on medical term names
- Fuzzy matching for terminology lookup
- Faceted search by ontology type (ICD, SNOMED, RxNorm)

## Code Organization Principles

**API routes** should be thin controllers that:

- Validate request parameters
- Call service layer functions for business logic
- Handle MongoDB query execution
- Return consistent response formats

**Service layer** (`/lib/services/`):

- `ontologyService.ts`: Core ontology operations (search concepts, traverse hierarchies, find relationships)
- `mappingService.ts`: Cross-ontology mapping and translation
- `searchService.ts`: Text and semantic search functionality

**MongoDB schema considerations**:

- Medical concepts should embed frequently accessed properties (codes, names, descriptions)
- Use references for large relationship graphs to avoid document size limits
- Index heavily queried fields: concept codes, names, parent references
- Consider compound indexes for common query patterns (type + status, code + version)

**Healthcare data specifics**:

- Support multiple ontology versions (ICD-10, ICD-11, SNOMED-CT releases)
- Handle deprecated and replaced concepts with version tracking
- Maintain audit trails for ontology changes (WHO maintains ICD updates, SNOMED has biannual releases)

## Demo Scenarios to Showcase

1. **Terminology search**: Autocomplete and fuzzy search for medical terms
2. **Hierarchy navigation**: Browse parent-child relationships (e.g., "Diabetes" → subtypes)
3. **Relationship queries**: Find related concepts (drugs treating a disease, procedures for a condition)
4. **Cross-ontology mapping**: Translate between coding systems (ICD ↔ SNOMED)
5. **Semantic similarity**: Find conceptually similar diseases or drugs (if using Vector Search)
6. **Aggregation insights**: Statistics and analytics across the ontology (most referenced drugs, disease prevalence patterns)

## MongoDB MCP Server Integration

When the MongoDB MCP server is available, use it for:

- Schema inspection: `collection-schema` on ontology collections
- Query generation: Natural language to aggregation pipelines for complex ontology traversals
- Performance analysis: `explain` queries to optimize hierarchy navigation
- Search setup: Creating and testing Atlas Search indexes for medical terminology

## Testing Strategy

- **Unit tests**: Service layer functions with mocked MongoDB client
- **Integration tests**: API routes with test MongoDB database (use MongoDB Memory Server or dedicated test Atlas cluster)
- **E2E tests**: Key user flows through the UI (search, navigate hierarchies, view relationships)
- **Data validation**: Ensure ontology data integrity (no orphaned references, valid relationship types)

## Performance Considerations

- Use `$graphLookup` sparingly on large hierarchies; prefer materialized paths for deep traversals
- Implement pagination for search results and large relationship sets
- Cache frequently accessed ontology structures (top-level categories, common mappings)
- Monitor Atlas query performance and create indexes for slow queries identified in logs
