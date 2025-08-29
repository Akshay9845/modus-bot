import Groq from 'groq-sdk';
import { DocumentProcessor } from './document-processor';
import { SimpleVectorStore } from './vector-store';
import type { SourceDoc } from '@/types';
import path from 'path';

export class RAGService {
  private groq: Groq;
  private vectorStore: SimpleVectorStore;
  private documentProcessor: DocumentProcessor;
  private isInitialized = false;

  constructor(apiKey: string) {
    this.groq = new Groq({
      apiKey: apiKey,
    });
    this.vectorStore = new SimpleVectorStore();
    this.documentProcessor = new DocumentProcessor();
  }

  async initialize(databasePath: string): Promise<void> {
    if (this.isInitialized) return;

    try {
      console.log('Initializing RAG service...');
      
      // Process all documents in the database
      const chunks = await this.documentProcessor.processAllDocuments(databasePath);
      
      // Add to vector store
      await this.vectorStore.addDocuments(chunks);
      
      this.isInitialized = true;
      console.log(`RAG service initialized with ${chunks.length} document chunks`);
    } catch (error) {
      console.error('Failed to initialize RAG service:', error);
      throw error;
    }
  }

  async query(question: string, topK: number = 3): Promise<{ answer: string; sources: SourceDoc[] }> {
    if (!this.isInitialized) {
      throw new Error('RAG service not initialized. Call initialize() first.');
    }

    try {
      // 1. Retrieve relevant documents
      const searchResults = await this.vectorStore.similaritySearch(question, topK);
      
      if (searchResults.length === 0) {
        return {
          answer: "I couldn't find any relevant information in the resume documents to answer your question.",
          sources: []
        };
      }

      // 2. Prepare context from retrieved documents
      const context = searchResults
        .map((result, index) => `[${index + 1}] ${result.chunk.content}`)
        .join('\n\n');

      // 3. Generate answer using Groq
      const prompt = `You are a helpful assistant answering questions about a person's resume based on the provided context. 
Use only the information from the context to answer the question. If the information is not available in the context, say so.
Be specific and cite the relevant parts of the resume.

Context:
${context}

Question: ${question}

Answer:`;

      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        model: 'mixtral-8x7b-32768', // Using Mixtral model
        temperature: 0.1,
        max_tokens: 1024,
      });

      const answer = completion.choices[0]?.message?.content || 'No answer generated';

      // 4. Format sources
      const sources: SourceDoc[] = searchResults.map((result, index) => ({
        id: result.chunk.id,
        title: `Resume — ${this.formatSourceTitle(result.chunk.metadata.source)}`,
        snippet: result.chunk.content.substring(0, 200) + (result.chunk.content.length > 200 ? '...' : ''),
        score: Math.min(0.99, Math.max(0.1, result.score / 10)), // Normalize score to 0.1-0.99 range
        meta: {
          section: this.extractSection(result.chunk.content),
          page: result.chunk.metadata.page || 1,
        }
      }));

      return { answer, sources };
    } catch (error) {
      console.error('Error in RAG query:', error);
      throw error;
    }
  }

  private formatSourceTitle(source: string): string {
    // Convert filename to readable title
    return source
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
  }

  private extractSection(content: string): string {
    // Simple heuristic to determine section based on content
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('experience') || lowerContent.includes('work') || lowerContent.includes('intern')) {
      return 'Experience';
    }
    if (lowerContent.includes('education') || lowerContent.includes('university') || lowerContent.includes('degree')) {
      return 'Education';
    }
    if (lowerContent.includes('project') || lowerContent.includes('built') || lowerContent.includes('developed')) {
      return 'Projects';
    }
    if (lowerContent.includes('skill') || lowerContent.includes('technology') || lowerContent.includes('programming')) {
      return 'Skills';
    }
    
    return 'General';
  }

  getStatus(): { initialized: boolean; documentCount: number } {
    return {
      initialized: this.isInitialized,
      documentCount: this.vectorStore.getDocumentCount()
    };
  }
}
