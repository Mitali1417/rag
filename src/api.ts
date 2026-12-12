
export type Doc = { id: number; title: string; chunks: number }
export type Source = { title: string; content: string; similarity: number }
export type ChatReply = { answer: string; sources: Source[] }

export async function listDocuments(): Promise<Doc[]> {
  return []
}

export async function uploadDocument(file: File): Promise<void> {
  throw new Error(`Can't upload ${file.name} yet: the app isn't connected to DB`)
}

export async function askQuestion(question: string): Promise<ChatReply> {
  throw new Error(`Can't answer "${question}" yet: the app isn't connected to DB`)
}
