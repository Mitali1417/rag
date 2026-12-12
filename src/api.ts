export type Doc = { id: number; title: string; chunks: number };
export type Source = { title: string; content: string; similarity: number };
export type ChatReply = { answer: string; sources: Source[] };

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);

export async function listDocuments(): Promise<Doc[]> {
  const { data } = await supabase
    .from("documents")
    .select("id, title, document_chunks(count)")
    .order("id");
  return (data ?? []).map((d) => ({
    id: d.id,
    title: d.title,
    chunks: d.document_chunks[0]?.count ?? 0,
  }));
}

export async function uploadDocument(file: File): Promise<void> {
  throw new Error(
    `Can't upload ${file.name} yet: the app isn't connected to DB`,
  );
}

export async function askQuestion(question: string): Promise<ChatReply> {
  throw new Error(
    `Can't answer "${question}" yet: the app isn't connected to DB`,
  );
}
