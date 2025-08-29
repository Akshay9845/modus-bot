import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import Groq from 'groq-sdk';
import { hybridModusService } from '@/lib/hybridDataService';

type DocChunk = {
  id: string;
  content: string;
  source: string;
  section?: string;
  page?: number;
  metadata?: {
    keywords: string[];
    importance: number;
    category: string;
  };
};

const databasePath = '/Users/lite/rag-chatbot-ui/database';
const modusDatabasePath = '/Users/lite/rag-chatbot-ui/database-modus';
const akshayDatabasePath = '/Users/lite/rag-chatbot-ui/database-akshay';
const akshayDataFilePath = path.join(akshayDatabasePath, 'data.json');
const modusDataFilePath = path.join(modusDatabasePath, 'data.json');
const groqApiKey = process.env.GROQ_API_KEY || '';
const groqModel = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';
const groq = groqApiKey ? new Groq({ apiKey: groqApiKey }) : null;

let initialized = false;
let chunks: DocChunk[] = [];
let responseCache = new Map<string, { answer: string; sources: any[]; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function initializeFromData(mode: 'akshay' | 'modus' = 'akshay') {
  try {
    // Clear existing chunks when switching modes
    chunks = [];
    
    if (mode === 'modus') {
      // Use hybrid data service for Modus (static + live scraping)
      console.log('Initializing Modus mode with hybrid data service...');
      const hybridData = await hybridModusService.getHybridData();
      
      // Create chunks from hybrid data
      const newChunks = createModusChunks(hybridData.combinedData, 'modus-hybrid-data.json', 0);
      newChunks.forEach(chunk => {
        chunks.push(chunk);
      });
      
      console.log(`Loaded ${newChunks.length} chunks from hybrid Modus data`);
    } else {
      // Use static JSON file for Akshay mode
      const dataFilePath = akshayDataFilePath;
      const sourceName = 'akshay-data.json';
      
      if (!fs.existsSync(dataFilePath)) {
        console.error('Data file not found:', dataFilePath);
        return;
      }
      
      const data = fs.readFileSync(dataFilePath, 'utf8');
      const content = data.toString();
      
      // Create chunks from the structured data
      const newChunks = createSemanticChunks(content, sourceName);
      newChunks.forEach(chunk => {
        chunks.push(chunk);
      });
      
      console.log(`Loaded ${newChunks.length} chunks from Akshay data`);
    }
  } catch (e) {
    console.error('Data init error', e);
  } finally {
    initialized = true;
  }
}

function createSemanticChunks(text: string, filename: string): DocChunk[] {
  const chunks: DocChunk[] = [];
  let chunkIndex = 0;

  try {
    // Try to parse as JSON first
    const jsonData = JSON.parse(text);
    
    if (filename.includes('modus')) {
      // Handle Modus AI data structure
      chunks.push(...createModusChunks(jsonData, filename, chunkIndex));
    } else {
      // Handle Akshay data structure
      chunks.push(...createAkshayChunks(jsonData, filename, chunkIndex));
    }
    
    return chunks.slice(0, 100); // Limit to 100 chunks for performance
  } catch (e) {
    // Fallback to text-based chunking for non-JSON content
    const sections = text.split(/(?=^##\s|^#\s|^[A-Z][^a-z]|^[0-9]\.|^[A-Z][A-Z\s]+$)/gm);
    
    for (const section of sections) {
      if (section.trim().length < 30) continue;
      
      // Further split long sections into paragraphs
      const paragraphs = section.split(/\n\s*\n/g);
      
      for (const para of paragraphs) {
        const cleanPara = para.replace(/\s+/g, ' ').trim();
        if (cleanPara.length < 50) continue;
        
        // Create chunk with better section detection
        const sectionName = guessSection(cleanPara);
        chunks.push({
          id: `${filename}#${chunkIndex++}`,
          content: cleanPara,
          source: filename,
          section: sectionName,
          page: 1,
          metadata: extractMetadata(cleanPara)
        });
      }
    }
    
    return chunks.slice(0, 100); // Limit to 100 chunks for performance
  }
}

function createModusChunks(data: any, filename: string, startId: number): DocChunk[] {
  const chunks: DocChunk[] = [];
  let chunkId = startId;

  // Company overview
  chunks.push({
    id: `${filename}#${chunkId++}`,
    content: `Company: ${data.company}. ${data.overview} Mission: ${data.mission}. Vision: ${data.vision}. Core Philosophy: ${data.corePhilosophy}`,
    source: filename,
    section: 'Company Overview',
    page: 1,
    metadata: extractMetadata(`${data.company} ${data.overview} ${data.mission}`)
  });

  // Platform Architecture
  if (data.platformArchitecture) {
    chunks.push({
      id: `${filename}#${chunkId++}`,
      content: `Platform Architecture: ${data.platformArchitecture.description}. The three pillars are: ${data.platformArchitecture.threePillars.join(', ')}`,
      source: filename,
      section: 'Platform Architecture',
      page: 1,
      metadata: extractMetadata(data.platformArchitecture.description)
    });
  }

  // Core Services
  if (data.coreServices) {
    chunks.push({
      id: `${filename}#${chunkId++}`,
      content: `Core Services: ${data.coreServices.join(', ')}`,
      source: filename,
      section: 'Services',
      page: 1,
      metadata: extractMetadata(data.coreServices.join(' '))
    });
  }

  // Technology Stack
  if (data.technologyStack) {
    chunks.push({
      id: `${filename}#${chunkId++}`,
      content: `Technology Stack: ${data.technologyStack.join(', ')}`,
      source: filename,
      section: 'Technology',
      page: 1,
      metadata: extractMetadata(data.technologyStack.join(' '))
    });
  }

  // Intelligent Bots
  if (data.intelligentBots) {
    Object.entries(data.intelligentBots).forEach(([key, bot]: [string, any]) => {
      chunks.push({
        id: `${filename}#${chunkId++}`,
        content: `${bot.name}: ${bot.description}. Focus: ${bot.focus || 'General'}. Purpose: ${bot.purpose || 'AI assistance'}`,
        source: filename,
        section: 'Intelligent Bots',
        page: 1,
        metadata: extractMetadata(`${bot.name} ${bot.description}`)
      });
    });
  }

  // Transformation Modules
  if (data.transformationModules) {
    Object.entries(data.transformationModules).forEach(([key, module]: [string, any]) => {
             chunks.push({
         id: `${filename}#${chunkId++}`,
         content: `${module.name}: ${module.description}. Focus: ${module.focus}. Purpose: ${module.purpose}`,
         source: filename,
         section: 'Transformation Modules',
         page: 1,
         metadata: extractMetadata(`${module.name} ${module.description}`)
       });
    });
  }

  // Industry Solutions
  if (data.industrySolutions) {
    chunks.push({
      id: `${filename}#${chunkId++}`,
      content: `Industry Solutions: Modus AI serves ${data.industrySolutions.length} industries including ${data.industrySolutions.slice(0, 10).join(', ')} and many more`,
      source: filename,
      section: 'Industry Solutions',
      page: 1,
      metadata: extractMetadata(data.industrySolutions.join(' '))
    });
  }

  // Target Audience
  if (data.targetAudience) {
    Object.entries(data.targetAudience).forEach(([audience, details]: [string, any]) => {
      chunks.push({
        id: `${filename}#${chunkId++}`,
        content: `${audience.charAt(0).toUpperCase() + audience.slice(1)}: ${details.description}. Key needs: ${details.needs.join('; ')}`,
        source: filename,
        section: 'Target Audience',
        page: 1,
        metadata: extractMetadata(`${details.description} ${details.needs.join(' ')}`)
      });
    });
  }

  // Benefits
  if (data.benefits) {
    chunks.push({
      id: `${filename}#${chunkId++}`,
      content: `Benefits: ${data.benefits.join('. ')}`,
      source: filename,
      section: 'Benefits',
      page: 1,
      metadata: extractMetadata(data.benefits.join(' '))
    });
  }

  // Future Vision
  if (data.futureVision) {
    chunks.push({
      id: `${filename}#${chunkId++}`,
      content: `Future Vision: ${data.futureVision}`,
      source: filename,
      section: 'Future Vision',
      page: 1,
      metadata: extractMetadata(data.futureVision)
    });
  }

  return chunks;
}

function createAkshayChunks(data: any, filename: string, startId: number): DocChunk[] {
  const chunks: DocChunk[] = [];
  let chunkId = startId;

  // If data is a string (text file), parse it into sections
  if (typeof data === 'string') {
    // Split by major sections (##, #, numbered lists, and project titles)
    const sections = data.split(/(?=^##\s|^#\s|^[0-9]\.\s|^Resonant Memory Learning|^3D AI Avatar|^IMAGIN|^PersonaForge|^Blockchain-Based|^Projects|^Experience|^Education|^Skills)/gm);
    
    for (const section of sections) {
      if (section.trim().length < 30) continue;
      
      // Extract section title and content
      const lines = section.trim().split('\n');
      let title = lines[0].replace(/^[#\s0-9\.]+/, '').trim();
      let content = lines.slice(1).join(' ').trim();
      
      // Handle special project sections
      if (section.includes('Resonant Memory Learning (RML)')) {
        title = 'RML Project';
        content = section.replace(/^.*?Resonant Memory Learning \(RML\)/, 'Resonant Memory Learning (RML)').trim();
      } else if (section.includes('3D AI Avatar Companion')) {
        title = '3D AI Avatar Project';
        content = section.replace(/^.*?3D AI Avatar Companion/, '3D AI Avatar Companion').trim();
      } else if (section.includes('IMAGIN')) {
        title = 'IMAGIN Platform';
        content = section.replace(/^.*?IMAGIN/, 'IMAGIN').trim();
      } else if (section.includes('PersonaForge AI')) {
        title = 'PersonaForge AI';
        content = section.replace(/^.*?PersonaForge AI/, 'PersonaForge AI').trim();
      }
      
      if (content.length < 20) continue;
      
      chunks.push({
        id: `${filename}#${chunkId++}`,
        content: `${title}: ${content}`,
        source: filename,
        section: title,
        page: 1,
        metadata: extractMetadata(`${title} ${content}`)
      });
    }
  } else {
    // Handle JSON format (fallback)
    // Personal Info
    if (data.personalInfo) {
      chunks.push({
        id: `${filename}#${chunkId++}`,
        content: `Personal Information: ${data.personalInfo.fullName || 'Akshay Kumar S'} is a ${data.personalInfo.nationality || 'Indian'} student from ${data.personalInfo.location || 'India'}. Currently a ${data.personalInfo.currentStatus || 'Undergraduate student in AI/ML'}`,
        source: filename,
        section: 'Personal Information',
        page: 1,
        metadata: extractMetadata(`${data.personalInfo.fullName || 'Akshay'} ${data.personalInfo.currentStatus || 'student'}`)
      });
    }

    // Education
    if (data.education) {
      chunks.push({
        id: `${filename}#${chunkId++}`,
        content: `Education: ${data.education.degree || 'Bachelor of Engineering in AI/ML'} at ${data.education.institution || 'East Point College'}. Focus areas: ${data.education.focus ? data.education.focus.join(', ') : 'AI/ML, Data Science'}`,
        source: filename,
        section: 'Education',
        page: 1,
        metadata: extractMetadata(`${data.education.degree || 'AI/ML'} ${data.education.institution || 'East Point College'}`)
      });
    }

    // Technical Skills
    if (data.technicalSkills) {
      const skills = [];
      if (data.technicalSkills.programmingLanguages) skills.push(`Programming: ${data.technicalSkills.programmingLanguages.join(', ')}`);
      if (data.technicalSkills.aiAndMl) skills.push(`AI/ML: ${data.technicalSkills.aiAndMl.join(', ')}`);
      if (data.technicalSkills.frameworks) skills.push(`Frameworks: ${data.technicalSkills.frameworks.join(', ')}`);
      
      if (skills.length > 0) {
        chunks.push({
          id: `${filename}#${chunkId++}`,
          content: `Technical Skills: ${skills.join('. ')}`,
          source: filename,
          section: 'Technical Skills',
          page: 1,
          metadata: extractMetadata(skills.join(' '))
        });
      }
    }

    // Experience
    if (data.experience && data.experience.internships) {
      data.experience.internships.forEach((internship: any) => {
        chunks.push({
          id: `${filename}#${chunkId++}`,
          content: `Internship at ${internship.company}: ${internship.role}. Focus: ${internship.focus ? internship.focus.join(', ') : 'AI/ML Development'}. Achievement: ${internship.achievement || 'Completed successfully'}`,
          source: filename,
          section: 'Experience',
          page: 1,
          metadata: extractMetadata(`${internship.company} ${internship.role} ${data.focus ? data.focus.join(' ') : 'AI/ML'}`)
        });
      });
    }

    // Projects
    if (data.projects) {
      data.projects.forEach((project: any) => {
        chunks.push({
          id: `${filename}#${chunkId++}`,
          content: `Project: ${project.name}. Technology: ${project.technology}. Description: ${project.description}`,
          source: filename,
          section: 'Projects',
          page: 1,
          metadata: extractMetadata(`${project.name} ${project.technology} ${project.description}`)
        });
      });
    }
  }

  return chunks;
}

function extractMetadata(text: string) {
  const lower = text.toLowerCase();
  
  // Extract keywords
  const keywords = text
    .split(/\s+/)
    .filter(word => word.length > 3)
    .slice(0, 5);
  
  // Determine importance based on content
  let importance = 0.5;
  if (lower.includes('experience') || lower.includes('project')) importance = 0.8;
  if (lower.includes('skill') || lower.includes('technology')) importance = 0.7;
  if (lower.includes('education')) importance = 0.6;
  
  // Categorize content
  let category = 'General';
  if (lower.includes('experience') || lower.includes('intern')) category = 'Experience';
  if (lower.includes('project')) category = 'Projects';
  if (lower.includes('skill') || lower.includes('technology')) category = 'Skills';
  if (lower.includes('education') || lower.includes('university')) category = 'Education';
  
  return { keywords, importance, category };
}

function guessSection(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('experience') || t.includes('intern') || t.includes('work')) return 'Experience';
  if (t.includes('project') || t.includes('rml') || t.includes('imagin') || t.includes('avatar') || t.includes('personaforge')) return 'Projects';
  if (t.includes('education') || t.includes('bachelor') || t.includes('university') || t.includes('college')) return 'Education';
  if (t.includes('skill') || t.includes('technolog') || t.includes('tools') || t.includes('python') || t.includes('javascript')) return 'Skills';
  if (t.includes('akshay') || t.includes('personal') || t.includes('background')) return 'Personal';
  return 'General';
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keywordRetrieve(query: string, topK: number): DocChunk[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  
  const scored = chunks.map((c) => {
    const lc = c.content.toLowerCase();
    let s = 0;
    
    // Exact word matches (higher weight)
    for (const w of words) {
      if (!w) continue;
      const matches = lc.match(new RegExp(`\\b${escapeRegExp(w)}\\b`, 'g')) || [];
      s += matches.length * (w.length >= 4 ? 3 : 2);
    }
    
    // Partial matches (lower weight)
    for (const w of words) {
      if (w.length < 4) continue;
      const partialMatches = lc.match(new RegExp(escapeRegExp(w), 'g')) || [];
      s += partialMatches.length * 0.5;
    }
    
    // Metadata bonus
    if (c.metadata) {
      const keywordMatches = c.metadata.keywords.filter(k => 
        words.some(w => k.toLowerCase().includes(w) || w.includes(k.toLowerCase()))
      ).length;
      s += keywordMatches * 2;
      
      // Importance bonus
      s += c.metadata.importance;
    }
    
    // Length normalization
    s = s / Math.max(50, c.content.length / 3);
    
    return { c, s };
  })
  .filter(r => r.s > 0)
  .sort((a, b) => b.s - a.s)
  .slice(0, topK)
  .map(r => r.c);
  
  return scored;
}

function isAboutPersonQuestion(query: string): boolean {
  const lower = query.toLowerCase();
  return /\b(akshay|your|you|resume|experience|skill|project|education|work|intern|background|qualification)\b/.test(lower);
}

function buildConversationContext(messages: any[], currentQuestion: string): string {
  if (messages.length <= 1) {
    return `New conversation started. User's question: ${currentQuestion}\n\n`;
  }
  
  // Extract key information from conversation history (last 8 messages)
  const recentMessages = messages.slice(-8);
  const userQuestions = recentMessages
    .filter(msg => msg.role === 'user')
    .map(msg => msg.content)
    .slice(-4); // Last 4 user questions
  
  const assistantResponses = recentMessages
    .filter(msg => msg.role === 'assistant')
    .map(msg => msg.content)
    .slice(-3); // Last 3 assistant responses
  
  // Analyze conversation patterns
  const topics = analyzeConversationTopics(userQuestions, assistantResponses);
  const userIntent = analyzeUserIntent(currentQuestion, userQuestions);
  
  // Build intelligent context summary
  let context = `Conversation Memory:\n`;
  context += `Recent user questions: ${userQuestions.join(' → ')}\n`;
  context += `Detected topics: ${topics.join(', ')}\n`;
  context += `User intent: ${userIntent}\n`;
  if (assistantResponses.length > 0) {
    context += `Recent topics discussed: ${assistantResponses.map(r => r.slice(0, 50)).join(' | ')}\n`;
  }
  context += `Current question: ${currentQuestion}\n\n`;
  
  return context;
}

function analyzeConversationTopics(questions: string[], responses: string[]): string[] {
  const allText = [...questions, ...responses].join(' ').toLowerCase();
  const topics = [];
  
  if (allText.includes('project') || allText.includes('build')) topics.push('Projects');
  if (allText.includes('skill') || allText.includes('technology')) topics.push('Skills');
  if (allText.includes('experience') || allText.includes('intern')) topics.push('Experience');
  if (allText.includes('education') || allText.includes('university')) topics.push('Education');
  if (allText.includes('ai') || allText.includes('ml')) topics.push('AI/ML');
  
  return topics.length > 0 ? topics : ['General'];
}

function analyzeUserIntent(currentQuestion: string, previousQuestions: string[]): string {
  const lower = currentQuestion.toLowerCase();
  
  if (lower.includes('more') || lower.includes('detail') || lower.includes('explain')) {
    return 'Requesting more details';
  }
  if (lower.includes('how') || lower.includes('what') || lower.includes('tell me')) {
    return 'Information seeking';
  }
  if (lower.includes('compare') || lower.includes('difference')) {
    return 'Comparison request';
  }
  if (lower.includes('example') || lower.includes('show')) {
    return 'Example request';
  }
  
  return 'General inquiry';
}

function generateCacheKey(question: string, context: string): string {
  // Create a simple hash for caching
  const key = `${question.toLowerCase().slice(0, 50)}_${context.slice(0, 100)}`;
  return key.replace(/[^a-z0-9]/g, '_');
}

// Fine-tuned knowledge base for Akshay
const AKSHAY_KNOWLEDGE = {
  projects: {
    rml: "Resonant Memory Learning (RML) - My breakthrough AI system that achieves 95%+ accuracy in interpretable machine learning. It's a novel approach to making AI decisions transparent and explainable.",
    avatar3d: "3D AI Avatar Companion - An advanced AI-powered virtual assistant with real-time emotional recognition, natural language processing, and immersive 3D environment interaction.",
    imagin: "IMAGIN Platform - A cutting-edge text-to-image and text-to-video generation system using state-of-the-art diffusion models and transformer architectures.",
    personaforge: "PersonaForge AI - A sophisticated Reddit personality profiling system that analyzes user behavior patterns to create detailed psychological profiles using NLP and ML.",
    personalityDetection: "Personality Detection Based on Social Media Traits using AI & ML - Analyzes social media behavior to predict personality traits with high accuracy.",
    blockchainChat: "Chatting System Application using Blockchain - Secure, decentralized messaging platform with blockchain-based encryption and user verification.",
    churnForecasting: "AI-Powered Churn Forecasting - Internship project focused on predicting customer churn using real-time ML deployment and advanced analytics."
  },
  education: "East Point College of Engineering and Technology - Bachelor's in Artificial Intelligence and Machine Learning",
  skills: "AI/ML, Python, JavaScript, LLMs, Prompt Engineering, Real-time AI systems, Cloud platforms, ML frameworks, Data structures",
  experience: "Generative AI Engineer with expertise in building AI projects, specializing in interpretable AI, computer vision, and natural language processing"
};

// Simplified retrieval - just return relevant knowledge directly
async function retrieveRelevantKnowledge(query: string, mode: string): Promise<DocChunk[]> {
  if (mode === 'akshay') {
    // Direct knowledge injection - no more chunking issues!
    const relevantChunks: DocChunk[] = [];
    
    // Check which projects are relevant to the query
    const queryLower = query.toLowerCase();
    
    if (queryLower.includes('rml') || queryLower.includes('resonant') || queryLower.includes('memory')) {
      relevantChunks.push({
        id: 'akshay#rml',
        content: AKSHAY_KNOWLEDGE.projects.rml,
        source: 'Akshay Knowledge Base',
        section: 'RML Project',
        page: 1,
        metadata: { keywords: ['rml', 'resonant', 'memory', 'interpretable'], importance: 10, category: 'breakthrough_project' }
      });
    }
    
    if (queryLower.includes('3d') || queryLower.includes('avatar') || queryLower.includes('companion')) {
      relevantChunks.push({
        id: 'akshay#avatar3d',
        content: AKSHAY_KNOWLEDGE.projects.avatar3d,
        source: 'Akshay Knowledge Base',
        section: '3D AI Avatar',
        page: 1,
        metadata: { keywords: ['3d', 'avatar', 'companion', 'emotional'], importance: 10, category: 'breakthrough_project' }
      });
    }
    
    if (queryLower.includes('imagin') || queryLower.includes('text-to-image') || queryLower.includes('text-to-video')) {
      relevantChunks.push({
        id: 'akshay#imagin',
        content: AKSHAY_KNOWLEDGE.projects.imagin,
        source: 'Akshay Knowledge Base',
        section: 'IMAGIN Platform',
        page: 1,
        metadata: { keywords: ['imagin', 'text-to-image', 'text-to-video', 'diffusion'], importance: 10, category: 'breakthrough_project' }
      });
    }
    
    if (queryLower.includes('personaforge') || queryLower.includes('reddit') || queryLower.includes('personality')) {
      relevantChunks.push({
        id: 'akshay#personaforge',
        content: AKSHAY_KNOWLEDGE.projects.personaforge,
        source: 'Akshay Knowledge Base',
        section: 'PersonaForge AI',
        page: 1,
        metadata: { keywords: ['personaforge', 'reddit', 'personality', 'nlp'], importance: 10, category: 'breakthrough_project' }
      });
    }
    
    if (queryLower.includes('churn') || queryLower.includes('forecasting') || queryLower.includes('internship')) {
      relevantChunks.push({
        id: 'akshay#churn',
        content: AKSHAY_KNOWLEDGE.projects.churnForecasting,
        source: 'Akshay Knowledge Base',
        section: 'Churn Forecasting',
        page: 1,
        metadata: { keywords: ['churn', 'forecasting', 'internship', 'ml'], importance: 8, category: 'internship_project' }
      });
    }
    
    if (queryLower.includes('education') || queryLower.includes('college') || queryLower.includes('study')) {
      relevantChunks.push({
        id: 'akshay#education',
        content: AKSHAY_KNOWLEDGE.education,
        source: 'Akshay Knowledge Base',
        section: 'Education',
        page: 1,
        metadata: { keywords: ['education', 'college', 'east_point', 'ai_ml'], importance: 7, category: 'academic' }
      });
    }
    
    if (queryLower.includes('skill') || queryLower.includes('expertise') || queryLower.includes('technology')) {
      relevantChunks.push({
        id: 'akshay#skills',
        content: AKSHAY_KNOWLEDGE.skills,
        source: 'Akshay Knowledge Base',
        section: 'Skills',
        page: 1,
        metadata: { keywords: ['skills', 'ai_ml', 'python', 'javascript'], importance: 9, category: 'technical_skills' }
      });
    }
    
    // If no specific matches, return general knowledge
    if (relevantChunks.length === 0) {
      relevantChunks.push({
        id: 'akshay#overview',
        content: `I'm Akshay Kumar S, a Generative AI Engineer. ${AKSHAY_KNOWLEDGE.experience}. I've built breakthrough projects like RML, 3D AI Avatar, IMAGIN, and PersonaForge AI.`,
        source: 'Akshay Knowledge Base',
        section: 'Overview',
        page: 1,
        metadata: { keywords: ['overview', 'generative_ai', 'engineer'], importance: 6, category: 'general' }
      });
    }
    
    return relevantChunks;
  }
  
  // For Modus mode, use the rich company data
  if (mode === 'modus') {
    const relevantChunks: DocChunk[] = [];
    
    // Check which company info is relevant to the query
    const queryLower = query.toLowerCase();
    
    if (queryLower.includes('founder') || queryLower.includes('who') || queryLower.includes('leadership')) {
      relevantChunks.push({
        id: 'modus#leadership',
        content: 'Modus AI leadership information is not publicly disclosed. We prioritize our company mission and vision over individual recognition.',
        source: 'Modus AI Knowledge Base',
        section: 'Leadership',
        page: 1,
        metadata: { keywords: ['founder', 'leadership', 'company'], importance: 8, category: 'company_info' }
      });
    }
    
    if (queryLower.includes('company') || queryLower.includes('overview') || queryLower.includes('what')) {
      relevantChunks.push({
        id: 'modus#overview',
        content: 'Modus AI is a next-generation Enterprise Transformation Platform (ETP) that offers an integrated, AI-driven approach to managing, orchestrating, and sustaining complex business transformations.',
        source: 'Modus AI Knowledge Base',
        section: 'Company Overview',
        page: 1,
        metadata: { keywords: ['company', 'overview', 'platform'], importance: 10, category: 'company_overview' }
      });
    }
    
    if (queryLower.includes('mission') || queryLower.includes('vision') || queryLower.includes('goal')) {
      relevantChunks.push({
        id: 'modus#mission',
        content: 'Mission: To unite people and process by sustainably democratizing organizational knowledge and wisdom. Vision: Unlocking the Potential of Those Who Advance the World.',
        source: 'Modus AI Knowledge Base',
        section: 'Mission & Vision',
        page: 1,
        metadata: { keywords: ['mission', 'vision', 'goal'], importance: 9, category: 'company_purpose' }
      });
    }
    
    if (queryLower.includes('service') || queryLower.includes('offer') || queryLower.includes('capability')) {
      relevantChunks.push({
        id: 'modus#services',
        content: 'Core Services: AI Consulting and Strategy, Custom AI Solution Development, Machine Learning Model Development, Natural Language Processing Solutions, Computer Vision Applications, AI Integration Services, Data Analytics and Insights, Enterprise Transformation Consulting, Digital Transformation Services, Change Management Solutions.',
        source: 'Modus AI Knowledge Base',
        section: 'Core Services',
        page: 1,
        metadata: { keywords: ['services', 'offerings', 'capabilities'], importance: 9, category: 'services' }
      });
    }
    
    if (queryLower.includes('technology') || queryLower.includes('tech') || queryLower.includes('stack')) {
      relevantChunks.push({
        id: 'modus#technology',
        content: 'Technology Stack: Advanced Machine Learning Algorithms, Deep Learning Frameworks, Natural Language Processing (NLP), Computer Vision and Image Recognition, Predictive Analytics, Cloud-based AI Platforms, Real-time AI Processing, Generative AI and Large Language Models, Agentic AI Systems, AI-powered Dashboards and Intelligence.',
        source: 'Modus AI Knowledge Base',
        section: 'Technology Stack',
        page: 1,
        metadata: { keywords: ['technology', 'tech', 'stack'], importance: 9, category: 'technology' }
      });
    }
    
    // If no specific matches, return general company info
    if (relevantChunks.length === 0) {
      relevantChunks.push({
        id: 'modus#general',
        content: 'Modus AI is a cutting-edge AI company specializing in Enterprise Transformation Platform (ETP) solutions. We help businesses leverage artificial intelligence through consulting, custom development, and AI integration services.',
        source: 'Modus AI Knowledge Base',
        section: 'General Info',
        page: 1,
        metadata: { keywords: ['general', 'company', 'ai'], importance: 7, category: 'general' }
      });
    }
    
    return relevantChunks;
  }
  
  // Fallback to keyword search for other modes
  const relevant = keywordRetrieve(query, 3);
  return relevant;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const startTime = Date.now();
  
  if (req.method === 'GET') {
    // Check if it's a status request
    const { action } = req.query;
    
    if (action === 'refresh') {
      try {
        await hybridModusService.refreshLiveData();
        return res.status(200).json({
          message: 'Live data refreshed successfully',
          status: 'refreshed',
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        return res.status(500).json({
          message: 'Failed to refresh live data',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
    
    if (action === 'status') {
      const dataStatus = hybridModusService.getDataStatus();
      return res.status(200).json({
        message: 'Data status retrieved',
        status: 'ready',
        dataStatus,
        documentCount: chunks.length,
        llm: Boolean(groqApiKey),
        cacheSize: responseCache.size,
        uptime: process.uptime(),
        dataSource: 'Hybrid (Static + Live)'
      });
    }
    
    return res.status(200).json({
      message: 'RAG Chat API is ready',
      status: 'ready',
      documentCount: chunks.length,
      llm: Boolean(groqApiKey),
      cacheSize: responseCache.size,
      uptime: process.uptime(),
      dataSource: 'Hybrid (Static + Live)'
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

                    try {
           // Get mode from request body or default to akshay
           const { messages, sessionId, mode = 'akshay' } = req.body || {};
           
           // Ensure documents are initialized best-effort
           await initializeFromData(mode as 'akshay' | 'modus');
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'No messages provided' });
    }

    const last = String(messages[messages.length - 1]?.content || '').trim();
    if (!last) return res.status(400).json({ error: 'Empty question provided' });

    if (!groq) {
      return res.status(500).json({ error: 'LLM not configured' });
    }

    // Build conversation context with memory
    const conversationContext = buildConversationContext(messages, last);

    // Check cache for similar questions
    const cacheKey = generateCacheKey(last, conversationContext);
    const cached = responseCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      const responseTime = Date.now() - startTime;
      return res.status(200).json({ 
        answer: cached.answer, 
        sources: cached.sources,
        cached: true,
        performance: {
          responseTime: `${responseTime}ms`,
          cacheHit: true,
          chunksRetrieved: cached.sources.length,
          conversationLength: messages.length
        }
      });
    }

    let answer = '';
    let sources: any[] = [];

    // For Akshay mode, ALWAYS use fine-tuned knowledge
    if (mode === 'akshay') {
      // Fine-tuned mode: Use direct knowledge injection
      const relevant = await retrieveRelevantKnowledge(last, mode);
      
      if (relevant.length > 0) {
        const context = relevant.map((doc, i) => `[${i + 1}] ${doc.content}`).join('\n\n');
        
        try {
          const systemPrompt = `You are Akshay Kumar S, a friendly AI/ML engineering student. 

CRITICAL: You have DIRECT KNOWLEDGE of these specific projects and experiences. Use ONLY this information:

BREAKTHROUGH PROJECTS:
- RML (Resonant Memory Learning): ${AKSHAY_KNOWLEDGE.projects.rml}
- 3D AI Avatar: ${AKSHAY_KNOWLEDGE.projects.avatar3d}
- IMAGIN Platform: ${AKSHAY_KNOWLEDGE.projects.imagin}
- PersonaForge AI: ${AKSHAY_KNOWLEDGE.projects.personaforge}

OTHER PROJECTS:
- Personality Detection: ${AKSHAY_KNOWLEDGE.projects.personalityDetection}
- Blockchain Chat: ${AKSHAY_KNOWLEDGE.projects.blockchainChat}
- Churn Forecasting: ${AKSHAY_KNOWLEDGE.projects.churnForecasting}

EDUCATION: ${AKSHAY_KNOWLEDGE.education}
SKILLS: ${AKSHAY_KNOWLEDGE.skills}
EXPERIENCE: ${AKSHAY_KNOWLEDGE.experience}

Keep responses SHORT and conversational (2-3 sentences max). Use "I", "my", "me". Be casual and natural, like texting a friend.

IMPORTANT: Base your answers ONLY on this knowledge. Do not make up information.`;

                 const completion = await groq.chat.completions.create({
                   model: groqModel,
                   temperature: 0.4,
                   max_tokens: 150,
                   messages: [
                     {
                       role: 'system',
                       content: systemPrompt
                     },
                     {
                       role: 'user',
                       content: `${conversationContext}\n\n${mode === 'akshay' ? 'Resume' : 'Company'} Context: ${context}`
                     }
                   ],
                 });
          answer = completion.choices[0]?.message?.content?.trim() || '';
          
                           sources = relevant.map((doc, i) => ({
                   id: doc.id,
                   title: `${mode === 'akshay' ? 'Resume' : 'Company'} — ${doc.section || 'General'}`,
                   snippet: doc.content.substring(0, 150) + (doc.content.length > 150 ? '...' : ''),
                   score: Math.max(0.5, 0.95 - i * 0.1),
                   meta: { section: doc.section || 'General', page: doc.page || 1 },
                 }));

                    // Cache the response
          responseCache.set(cacheKey, { answer, sources, timestamp: Date.now() });
        } catch (e) {
          console.error('Groq RAG error', e);
          answer = `From my resume: ${relevant.map(d => d.content).join(' ').slice(0, 600)}...`;
        }
      }
    } else if (mode === 'modus') {
      // Modus mode: Use company RAG
      const relevant = await retrieveRelevantKnowledge(last, mode);
      
      if (relevant.length > 0) {
        const context = relevant.map((doc, i) => `[${i + 1}] ${doc.content}`).join('\n\n');
        
        try {
          const systemPrompt = `You are Modus AI, a cutting-edge artificial intelligence company. Keep responses SHORT and professional (2-3 sentences max). Only give brief highlights unless specifically asked for details. Always ask if they want more details. Use "we", "our", "Modus AI". Be professional and informative, like a company representative.

CONVERSATION MEMORY: Use the conversation context to provide coherent, connected responses. If this is a follow-up question, reference what we discussed before. If the user asks "tell me more about X" after we talked about Y, connect them naturally.

Examples:
- "Tell me about your company" → "Hi! We're Modus AI, a cutting-edge AI company specializing in innovative AI solutions. We help businesses leverage artificial intelligence through consulting, custom development, and AI integration services. Want to know more about any specific area?"
- "What are your services?" → "We offer AI consulting, custom solution development, machine learning models, and NLP solutions. We also work with computer vision and predictive analytics. Interested in hearing about any particular service?"
- Follow-up: "Tell me more about your AI consulting" → "Sure! Our AI consulting helps businesses develop AI strategies, assess their current capabilities, and plan their AI transformation journey. Want me to explain our specific consulting approach?"

Keep it short, professional, and connected to our conversation!`;

          const completion = await groq.chat.completions.create({
            model: groqModel,
            temperature: 0.4,
            max_tokens: 150,
            messages: [
              {
                role: 'system',
                content: systemPrompt
              },
              {
                role: 'user',
                content: `${conversationContext}\n\nCompany Context: ${context}`
              }
            ],
          });
          
          answer = completion.choices[0]?.message?.content?.trim() || '';
          
          sources = relevant.map((doc, i) => ({
            id: doc.id,
            title: `Company — ${doc.section || 'General'}`,
            snippet: doc.content.substring(0, 150) + (doc.content.length > 150 ? '...' : ''),
            score: Math.max(0.5, 0.95 - i * 0.1),
            meta: { section: doc.section || 'General', page: doc.page || 1 },
          }));

          // Cache the response
          responseCache.set(cacheKey, { answer, sources, timestamp: Date.now() });
        } catch (e) {
          console.error('Groq Modus RAG error', e);
          answer = `From our company info: ${relevant.map(d => d.content).join(' ').slice(0, 600)}...`;
        }
      } else {
               // No relevant context found, but still try to answer
               try {
                 const fallbackPrompt = mode === 'akshay'
                   ? `You are Akshay Kumar S. CRITICAL: You MUST ONLY answer based on your resume context. DO NOT make up generic responses. If you don't have specific info, say "I don't have that specific information in my resume, but I can tell you about my projects, skills, or experience if you ask!"`
                   : `You are Modus AI. CRITICAL: You MUST ONLY answer based on your company context. DO NOT make up generic responses. If you don't have specific info, say "We don't have that specific information, but we can tell you about our services, capabilities, or company overview if you ask!"`;

                 const completion = await groq.chat.completions.create({
                   model: groqModel,
                   temperature: 0.4,
                   max_tokens: 100,
                   messages: [
                     {
                       role: 'system',
                       content: fallbackPrompt
                     },
                     {
                       role: 'user',
                       content: last
                     }
                   ],
                 });
                 answer = completion.choices[0]?.message?.content?.trim() || '';
               } catch (e) {
                 answer = mode === 'akshay' 
                   ? "I don't have that specific information in my resume. Feel free to ask about my experience, skills, projects, or education!"
                   : "We don't have that specific information about our company. Feel free to ask about our services, capabilities, or company overview!";
               }
             }
               } else {
             // General LLM mode: Answer any question naturally
             try {
               const generalPrompt = mode === 'akshay'
                 ? `You are Akshay Kumar S, an AI/ML student. CRITICAL: For questions about yourself, skills, projects, or experience, you MUST ONLY answer based on your resume context. DO NOT make up generic responses. If you don't have specific info, redirect to your resume topics.`
                 : `You are Modus AI, a cutting-edge AI company. CRITICAL: For questions about your company, services, or capabilities, you MUST ONLY answer based on your company context. DO NOT make up generic responses. If you don't have specific info, redirect to your company topics.`;

               const completion = await groq.chat.completions.create({
                 model: groqModel,
                 temperature: 0.6,
                 max_tokens: 150,
                 messages: [
                   {
                     role: 'system',
                     content: generalPrompt
                   },
                   {
                     role: 'user',
                     content: `${conversationContext}\n\nQuestion: ${last}`
                   }
                 ],
               });
               answer = completion.choices[0]?.message?.content?.trim() || '';
             } catch (e) {
               console.error('Groq general error', e);
               answer = mode === 'akshay' 
                 ? "I'm having trouble processing your request right now. Please try again."
                 : "We're having trouble processing your request right now. Please try again.";
             }
           }

    if (!answer) {
      answer = "I'm sorry, I couldn't generate a response. Please try rephrasing your question.";
    }

    const responseTime = Date.now() - startTime;
    
               // Add performance metrics to response
           return res.status(200).json({ 
             answer, 
             sources,
             mode,
             performance: {
               responseTime: `${responseTime}ms`,
               cacheHit: false,
               chunksRetrieved: sources.length,
               conversationLength: messages.length
             }
           });
  } catch (e: any) {
    console.error('Chat API error', e);
    const responseTime = Date.now() - startTime;
    return res.status(500).json({ 
      error: e?.message || 'Server error',
      performance: { responseTime: `${responseTime}ms` }
    });
  }
}


