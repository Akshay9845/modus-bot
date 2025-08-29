import { DocumentChunk } from './document-processor';

export interface SearchResult {
  chunk: DocumentChunk;
  score: number;
}

export class SimpleVectorStore {
  private documents: DocumentChunk[] = [];

  async addDocuments(chunks: DocumentChunk[]): Promise<void> {
    this.documents.push(...chunks);
    console.log(`Added ${chunks.length} documents to vector store`);
  }

  async similaritySearch(query: string, topK: number = 5): Promise<SearchResult[]> {
    // Simple text-based similarity search using keyword matching
    // In production, you'd use vector similarity with embeddings
    const queryWords = query.toLowerCase().split(/\s+/);
    
    const results: SearchResult[] = [];
    
    for (const doc of this.documents) {
      const content = doc.content.toLowerCase();
      let score = 0;
      
      // Simple scoring based on keyword matches
      for (const word of queryWords) {
        const wordCount = (content.match(new RegExp(word, 'g')) || []).length;
        score += wordCount * (word.length > 3 ? 2 : 1); // Longer words get higher weight
      }
      
      // Normalize score by document length
      score = score / (doc.content.length / 100);
      
      if (score > 0) {
        results.push({ chunk: doc, score });
      }
    }
    
    // Sort by score and return top K
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  getDocumentCount(): number {
    return this.documents.length;
  }

  getAllDocuments(): DocumentChunk[] {
    return this.documents;
  }
}
