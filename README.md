# &pound; AskDocument Workspace

A full-stack retrieval-augmented generation (&pound; Ask) demo built with React, Vite, Supabase, pgvector, and the Gemini API. Upload Markdown or text documents, ask questions in the chat interface, and receive answers cited against the relevant document chunks.

## Features

- Upload multiple `.md` or `.txt` files
- Chunk uploaded Markdown for ingestion
- Generate 768-dimensional embeddings with Gemini
- Combine full-text and semantic search with reciprocal rank fusion
- Cite retrieved source chunks in generated answers
- Use a set of sample Northwind and Globex policy documents for testing

## Tech Stack

- React 19 and TypeScript
- Vite
- Tailwind CSS
- Supabase database, RPC functions, and Edge Functions
- PostgreSQL with `pgvector`
- Gemini embedding and interaction APIs

## Project Structure

```text
src/
  components/
    Chat.tsx          # Question and answer chat interface
    Documents.tsx     # Document upload and document list
  supabase/
    schema.sql        # Tables, pgvector setup, search functions
    functions/
      chat/           # Retrieves context and generates answers
      ingest/         # Chunks documents and stores embeddings
      embed/          # Standalone embedding utility
  api.ts              # Supabase client and browser API helpers
  App.tsx             # Application layout
demo-docs/            # Sample Markdown knowledge base
public/               # Static assets
```

## Prerequisites

- Node.js 18 or newer
- pnpm
- A Supabase project
- A Gemini API key
- Supabase CLI, if you deploy the Edge Functions and schema from the terminal

## Setup

### 1. Install dependencies

```powershell
pnpm install
```

### 2. Create the database objects

Open the Supabase SQL Editor for your project and run [src/supabase/schema.sql](src/supabase/schema.sql). This creates:

- `documents` and `document_chunks`
- A `vector(768)` embedding column
- The `match_chunks` semantic search function
- The `hybrid_search` full-text and semantic search function
- The `demo_queries` table

The schema grants access to the Supabase `anon` role. For a production application, replace these broad grants with authentication and row-level security policies appropriate to the application.

### 3. Configure environment variables

Copy `.env.example` to `.env`:

```powershell
Copy-Item .env.example .env
```

Set:

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
GEMINI_API_KEY=your-gemini-api-key
```

`VITE_SUPABASE_*` values are read by the React application. `GEMINI_API_KEY` is used by the Supabase Edge Functions.

Set the Gemini key as an Edge Function secret:

```powershell
supabase secrets set GEMINI_API_KEY=your-gemini-api-key
```

### 4. Deploy the Edge Functions

Deploy the functions from the project:

```powershell
supabase functions deploy ingest --project-ref your-project-ref
supabase functions deploy chat --project-ref your-project-ref
supabase functions deploy embed --project-ref your-project-ref
```

These commands use the function directories under [src/supabase/functions](src/supabase/functions).

### 5. Start the application

```powershell
pnpm dev
```

Open the local URL printed by Vite. Use the document panel to upload files, then ask a question in the chat panel.

## How It Works

1. The `ingest` function splits a document into Markdown sections and overlapping chunks of up to 1000 characters.
2. Gemini generates embeddings for all chunks in a batched request.
3. The chunks and embeddings are stored in `document_chunks`.
4. The `chat` function embeds the submitted question and calls `hybrid_search`.
5. Supabase retrieves relevant chunks using full-text search and semantic similarity.
6. Gemini receives the question and retrieved context, then generates an answer that cites chunks as `[1]`, `[2]`, and so on.
7. The React interface renders citations as buttons and exposes the matching source text when selected.

## Demo Documents

The [demo-docs](demo-docs) directory contains sample `.md` files organized by company:

- `northwind/`
- `globex/`

You can upload these files in the application to test policy and process questions.

## Available Scripts

```powershell
pnpm dev       # Start the Vite development server
pnpm build     # Run the TypeScript build and create the production bundle
pnpm lint      # Run the Oxlint code checks
pnpm preview   # Preview the production build locally
```

## Production Notes

- The demo uses the Supabase `anon` role and does not implement application authentication.
- Uploaded documents are shared across the configured Supabase project because no user or workspace ownership is stored.
- The Edge Functions currently accept Markdown and text content read in the browser.
