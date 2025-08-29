import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { OpenAIEmbeddings } from '@langchain/openai';

export interface DocumentChunk {
  id: string;
  content: string;
  metadata: {
    source: string;
    page?: number;
    chunkIndex: number;
  };
  embedding?: number[];
}

export class DocumentProcessor {
  private textSplitter: RecursiveCharacterTextSplitter;
  private embeddings: OpenAIEmbeddings;

  constructor() {
    this.textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });

    // Using OpenAI embeddings (you can switch to other providers if needed)
    this.embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY || 'sk-dummy', // We'll use a dummy key for now
      modelName: 'text-embedding-ada-002',
    });
  }

  async processPDF(filePath: string): Promise<DocumentChunk[]> {
    try {
      const fileBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(fileBuffer);
      
      const fileName = path.basename(filePath, '.pdf');
      const chunks = await this.textSplitter.splitText(pdfData.text);
      
      const documentChunks: DocumentChunk[] = [];
      
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        if (chunk.trim().length === 0) continue;
        
        const chunkId = `${fileName}-chunk-${i}`;
        
        documentChunks.push({
          id: chunkId,
          content: chunk.trim(),
          metadata: {
            source: fileName,
            chunkIndex: i,
          },
        });
      }
      
      return documentChunks;
    } catch (error) {
      console.error(`Error processing PDF ${filePath}:`, error);
      throw error;
    }
  }

  async processAllDocuments(databasePath: string): Promise<DocumentChunk[]> {
    const allChunks: DocumentChunk[] = [];
    
    try {
      const files = fs.readdirSync(databasePath);
      const pdfFiles = files.filter(file => file.toLowerCase().endsWith('.pdf'));
      
      for (const file of pdfFiles) {
        const filePath = path.join(databasePath, file);
        console.log(`Processing ${file}...`);
        
        const chunks = await this.processPDF(filePath);
        allChunks.push(...chunks);
      }
      
      console.log(`Processed ${pdfFiles.length} PDFs into ${allChunks.length} chunks`);
      return allChunks;
    } catch (error) {
      console.error('Error processing documents:', error);
      throw error;
    }
  }

  async generateEmbeddings(chunks: DocumentChunk[]): Promise<DocumentChunk[]> {
    // For now, we'll skip embeddings and use simple text matching
    // In a production setup, you'd generate embeddings here
    console.log('Skipping embeddings generation for demo');
    return chunks;
  }
}
