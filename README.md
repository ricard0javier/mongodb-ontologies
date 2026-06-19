# Healthcare Ontologies - MongoDB Demo

A demonstration application showcasing MongoDB's capabilities for managing healthcare ontologies, medical terminologies, and semantic relationships for healthcare technology providers.

## Features

### 🔍 Search & Discovery

- **Full-text search** across medical concepts with autocomplete
- **Fuzzy matching** for terminology lookup
- Support for multiple ontology standards (ICD-10, SNOMED-CT, RxNorm, LOINC)

### 🌳 Hierarchy Navigation

- Browse parent-child relationships in medical taxonomies
- Traverse concept hierarchies efficiently
- View ancestors and descendants of medical concepts

### 🔗 Relationship Mapping

- Explore semantic relationships between concepts
- Multiple relationship types: is-a, part-of, treats, causes, associated-with
- Visualize drug-disease, disease-comorbidity connections

### 📊 Graph Visualization

- Interactive force-directed graph showing concept networks
- Color-coded nodes by ontology type
- Adjustable depth (1-5 levels) for exploring deep hierarchies
- Zoom, pan, and drag nodes for exploration
- Animated relationship links with hover tooltips

### 🗺️ Cross-Ontology Mapping

- Translate concepts between different medical coding systems
- ICD-10 ↔ SNOMED-CT mappings
- Confidence scores and mapping types (exact, narrow, broad, related)

### 💾 Saved Queries

- Quick access to common healthcare scenarios
- Pre-configured queries for diabetes, cardiovascular disease, medications
- One-click exploration of complex concept networks

### 📈 Analytics

- Real-time statistics on ontology coverage
- Concept counts by ontology type
- Mapping coverage and quality metrics

## Technology Stack

- **Frontend**: Next.js 14 (App Router), React, TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB Atlas
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ installed
- MongoDB Atlas account (free tier works)
- Make (optional, for convenience commands)

### Installation

1. Clone the repository
2. Install dependencies:

   ```bash
   make install
   # or
   npm install
   ```

3. Set up environment variables:

   ```bash
   cp .env.example .env.local
   ```

4. Edit `.env.local` with your MongoDB Atlas connection string:

   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
   MONGODB_DB=demo_ontologies
   ```

5. Seed the database with sample data:

   ```bash
   # Basic seed (10 concepts)
   make db-seed

   # Expanded seed with 5 levels of depth (39 concepts) - RECOMMENDED
   make db-seed-expanded
   ```

### Development

Run the development server:

```bash
make dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Available Commands

| Command                 | Description                                         |
| ----------------------- | --------------------------------------------------- |
| `make install`          | Install dependencies                                |
| `make dev`              | Start development server                            |
| `make build`            | Build for production                                |
| `make start`            | Run production build                                |
| `make lint`             | Run linter and type check                           |
| `make db-seed`          | Seed database with basic sample data (10 concepts)  |
| `make db-seed-expanded` | Seed with expanded data set (39 concepts, 5 levels) |
| `make db-reset`         | Clear all database collections                      |

## MongoDB Capabilities Demonstrated

### MongoDB Collections

| Collection             | Purpose                                                                      |
| ---------------------- | ---------------------------------------------------------------------------- |
| `concepts`             | Core medical concepts (diseases, drugs, procedures) with embedded properties |
| `relationships`        | Semantic edges between concepts with type and strength                       |
| `hierarchies`          | Materialized ancestor paths for fast hierarchy traversal                     |
| `mappings`             | Cross-ontology translations (ICD-10 ↔ SNOMED-CT, etc.)                       |
| `ontology_definitions` | Meta-schema: node types and allowed relationship rules per ontology          |

### 1. Flexible Document Model

Medical concepts stored as rich documents with embedded properties, supporting diverse ontology structures without rigid schemas.

### 2. Graph Relationships

Efficient traversal of concept hierarchies using `$graphLookup` and materialized paths for ancestor/descendant queries.

### 3. Aggregation Pipelines

Complex queries combining:

- Relationship traversal
- Cross-collection joins with `$lookup`
- Filtering and grouping for analytics

### 4. Text Search

Full-text search with:

- Autocomplete functionality
- Fuzzy matching for medical terminology
- Multi-field search (code, name, description)

### 5. Indexing Strategy

Optimized indexes for:

- Code lookups (unique indexes)
- Parent-child navigation
- Relationship queries
- Text search

## Project Structure

```
├── app/
│   ├── api/              # API routes
│   │   ├── concepts/     # Concept CRUD and hierarchy endpoints
│   │   ├── search/       # Search endpoints
│   │   ├── mappings/     # Cross-ontology mapping endpoints
│   │   └── stats/        # Analytics endpoints
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── components/           # React components
│   ├── SearchBar.tsx
│   ├── ConceptCard.tsx
│   ├── HierarchyViewer.tsx
│   ├── RelationshipViewer.tsx
│   ├── MappingViewer.tsx
│   ├── GraphViewer.tsx
│   ├── SavedQueries.tsx
│   └── StatsPanel.tsx
├── lib/
│   ├── mongodb.ts        # MongoDB connection singleton
│   ├── types.ts          # TypeScript type definitions
│   └── services/         # Business logic layer
│       ├── ontologyService.ts
│       ├── mappingService.ts
│       └── searchService.ts
├── scripts/
│   ├── seed.ts           # Basic database seeding script
│   ├── seed-expanded.ts  # Expanded seed with 5-level hierarchies
│   ├── reset.ts          # Database reset script
│   └── data/
│       └── ontologyDefinitions.ts  # Ontology meta-schema definitions (shared by all seeds)
└── CLAUDE.md             # AI assistant guidance

```

## Sample Data

The expanded seed script includes comprehensive medical concepts:

- **ICD-10** (19 concepts):
  - Endocrine diseases (E00-E89)
  - Diabetes hierarchy with 5 levels of depth (E00-E89 → E10-E14 → E11 → E11.2 → E11.21)
  - Cardiovascular diseases (I00-I99)
  - Hypertension and ischemic heart disease
- **SNOMED-CT** (8 concepts):
  - Diabetes mellitus and subtypes
  - Diabetic complications (retinopathy, nephropathy)
  - Hypertensive disorders
- **RxNorm** (12 concepts):
  - Metformin (4 formulations: 500mg, 850mg, 1000mg, extended-release)
  - Insulin types (glargine, lispro)
  - Lisinopril (ACE inhibitor)
  - Atorvastatin (statin)

## Demo Scenarios

1. **Saved Queries**: Click any of the 8 pre-configured queries at the bottom to instantly explore common healthcare scenarios
2. **Search**: Type "diabetes", "insulin", or "hypertension" to find related concepts across ontologies
3. **Hierarchy**: Navigate up to 5 levels deep in disease classification (e.g., E00-E89 → E10-E14 → E11 → E11.2 → E11.21)
4. **Graph Visualization**: Adjust depth slider (1-5 levels) to see expanding networks of connected concepts
5. **Relationships**: View drugs that treat diseases, disease complications, and comorbidities
6. **Mappings**: See how ICD-10 codes map to SNOMED-CT equivalents with confidence scores

## MongoDB Atlas Setup

For production use, consider:

- **Atlas Search indexes** for advanced text search with autocomplete
- **Vector Search** for semantic similarity (requires embeddings)
- **Performance Advisor** to optimize slow queries
- **Atlas Data Federation** for querying archived ontology versions

## License

MIT
