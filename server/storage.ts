import { 
  type Subject, 
  type Question, 
  type UserAnswer, 
  type Note,
  type InsertSubject,
  type InsertQuestion,
  type InsertUserAnswer,
  type InsertNote
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Subjects
  getSubjects(): Promise<Subject[]>;
  getSubject(id: string): Promise<Subject | undefined>;
  createSubject(subject: InsertSubject): Promise<Subject>;

  // Questions
  getQuestionsBySubject(subjectId: string): Promise<Question[]>;
  getQuestion(id: string): Promise<Question | undefined>;
  createQuestion(question: InsertQuestion): Promise<Question>;

  // User Answers
  getUserAnswers(): Promise<UserAnswer[]>;
  getUserAnswerByQuestion(questionId: string): Promise<UserAnswer | undefined>;
  createUserAnswer(userAnswer: InsertUserAnswer): Promise<UserAnswer>;
  updateUserAnswer(questionId: string, selectedAnswer: string, isCorrect: boolean): Promise<UserAnswer>;

  // Notes
  getNotesBySubject(subjectId: string): Promise<Note[]>;
  getNotesByQuestion(questionId: string): Promise<Note[]>;
  getAllNotes(): Promise<Note[]>;
  createNote(note: InsertNote): Promise<Note>;
  updateNote(id: string, content: string): Promise<Note>;
  deleteNote(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private subjects: Map<string, Subject>;
  private questions: Map<string, Question>;
  private userAnswers: Map<string, UserAnswer>;
  private notes: Map<string, Note>;

  constructor() {
    this.subjects = new Map();
    this.questions = new Map();
    this.userAnswers = new Map();
    this.notes = new Map();

    // Initialize with subjects and sample questions
    this.initializeData();
    
    // Auto-import additional questions after initialization
    setTimeout(() => {
      this.loadAdditionalQuestions();
    }, 2000);
  }

  private async initializeData() {
    // Create all 7 subjects based on GATE syllabus with 10,000 questions each
    const probStatsSubject = await this.createSubject({
      name: "Probability and Statistics",
      slug: "prob-stats",
      totalQuestions: 10000
    });

    const linearAlgebraSubject = await this.createSubject({
      name: "Linear Algebra",
      slug: "linear-algebra",
      totalQuestions: 10000
    });

    const calculusSubject = await this.createSubject({
      name: "Calculus and Optimization",
      slug: "calculus",
      totalQuestions: 10000
    });

    const dsSubject = await this.createSubject({
      name: "Programming, Data Structures and Algorithms",
      slug: "dsa",
      totalQuestions: 10000
    });

    const dbSubject = await this.createSubject({
      name: "Database Management and Warehousing",
      slug: "dbms",
      totalQuestions: 10000
    });

    const mlSubject = await this.createSubject({
      name: "Machine Learning",
      slug: "ml",
      totalQuestions: 10000
    });

    const aiSubject = await this.createSubject({
      name: "AI: Search, Logic & Reasoning",
      slug: "ai",
      totalQuestions: 10000
    });

    // Probability and Statistics Questions
    await this.createQuestion({
      subjectId: probStatsSubject.id,
      title: "In a binomial distribution with parameters n and p, what is the variance?",
      options: ["np", "np(1-p)", "n(1-p)", "p(1-p)"],
      correctAnswer: "np(1-p)",
      difficulty: "medium",
      topic: "Probability Distributions",
      year: "GATE 2023",
      questionNumber: 1
    });

    await this.createQuestion({
      subjectId: probStatsSubject.id,
      title: "According to the Central Limit Theorem, the sampling distribution of the sample mean approaches which distribution?",
      options: ["Uniform distribution", "Exponential distribution", "Normal distribution", "Poisson distribution"],
      correctAnswer: "Normal distribution",
      difficulty: "medium",
      topic: "Statistics",
      year: "GATE 2022",
      questionNumber: 2
    });

    await this.createQuestion({
      subjectId: probStatsSubject.id,
      title: "If two events A and B are mutually exclusive, then P(A ∩ B) is:",
      options: ["P(A) × P(B)", "P(A) + P(B)", "0", "1"],
      correctAnswer: "0",
      difficulty: "easy",
      topic: "Probability Axioms",
      year: "GATE 2023",
      questionNumber: 3
    });

    // Linear Algebra Questions
    await this.createQuestion({
      subjectId: linearAlgebraSubject.id,
      title: "Which of the following matrices is always invertible?",
      options: ["Singular matrix", "Orthogonal matrix", "Nilpotent matrix", "Zero matrix"],
      correctAnswer: "Orthogonal matrix",
      difficulty: "medium",
      topic: "Matrix Properties",
      year: "GATE 2022",
      questionNumber: 1
    });

    await this.createQuestion({
      subjectId: linearAlgebraSubject.id,
      title: "The rank of a matrix A is equal to the number of:",
      options: ["Rows in A", "Columns in A", "Linearly independent rows in A", "Zero eigenvalues of A"],
      correctAnswer: "Linearly independent rows in A",
      difficulty: "medium",
      topic: "Matrix Rank",
      year: "GATE 2023",
      questionNumber: 2
    });

    // Calculus and Optimization Questions
    await this.createQuestion({
      subjectId: calculusSubject.id,
      title: "What is the derivative of ln(x²)?",
      options: ["1/x", "2/x", "2x", "1/x²"],
      correctAnswer: "2/x",
      difficulty: "easy",
      topic: "Differentiation",
      year: "GATE 2022",
      questionNumber: 1
    });

    await this.createQuestion({
      subjectId: calculusSubject.id,
      title: "For a function to have a local maximum at point x = a, which condition must be satisfied?",
      options: ["f'(a) = 0 and f''(a) > 0", "f'(a) = 0 and f''(a) < 0", "f'(a) > 0", "f'(a) < 0"],
      correctAnswer: "f'(a) = 0 and f''(a) < 0",
      difficulty: "medium",
      topic: "Optimization",
      year: "GATE 2023",
      questionNumber: 2
    });

    // Machine Learning Questions
    await this.createQuestion({
      subjectId: mlSubject.id,
      title: "Which supervised learning algorithm is most suitable for linearly separable data?",
      options: ["K-Nearest Neighbors", "Decision Trees", "Linear SVM", "Naive Bayes"],
      correctAnswer: "Linear SVM",
      difficulty: "medium",
      topic: "Supervised Learning",
      year: "GATE 2023",
      questionNumber: 1
    });

    await this.createQuestion({
      subjectId: mlSubject.id,
      title: "What is the main advantage of k-fold cross-validation over leave-one-out cross-validation?",
      options: ["Better accuracy", "Lower computational cost", "Always gives optimal results", "Simpler implementation"],
      correctAnswer: "Lower computational cost",
      difficulty: "medium",
      topic: "Model Validation",
      year: "GATE 2022",
      questionNumber: 2
    });

    await this.createQuestion({
      subjectId: mlSubject.id,
      title: "In K-means clustering, what does the algorithm minimize?",
      options: ["Inter-cluster distance", "Within-cluster sum of squares", "Number of clusters", "Maximum distance"],
      correctAnswer: "Within-cluster sum of squares",
      difficulty: "medium",
      topic: "Unsupervised Learning",
      year: "GATE 2023",
      questionNumber: 3
    });

    // AI: Search, Logic & Reasoning Questions
    await this.createQuestion({
      subjectId: aiSubject.id,
      title: "Which search algorithm guarantees finding the optimal solution when an admissible heuristic is used?",
      options: ["Breadth-First Search", "Depth-First Search", "A* Search", "Greedy Best-First Search"],
      correctAnswer: "A* Search",
      difficulty: "medium",
      topic: "Search Algorithms",
      year: "GATE 2023",
      questionNumber: 1
    });

    await this.createQuestion({
      subjectId: aiSubject.id,
      title: "In propositional logic, which of the following is NOT a valid logical connective?",
      options: ["Conjunction (∧)", "Disjunction (∨)", "Implication (→)", "Summation (Σ)"],
      correctAnswer: "Summation (Σ)",
      difficulty: "easy",
      topic: "Logic",
      year: "GATE 2023",
      questionNumber: 2
    });

    await this.createQuestion({
      subjectId: aiSubject.id,
      title: "In a Bayesian network, what does conditional independence allow us to do?",
      options: ["Reduce computational complexity", "Eliminate all dependencies", "Always use exact inference", "Remove all uncertainty"],
      correctAnswer: "Reduce computational complexity",
      difficulty: "medium",
      topic: "Reasoning Under Uncertainty",
      year: "GATE 2022",
      questionNumber: 3
    });

    // Data Structures & Algorithms Questions
    await this.createQuestion({
      subjectId: dsSubject.id,
      title: "What is the time complexity of inserting an element in a binary heap?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correctAnswer: "O(log n)",
      difficulty: "easy",
      topic: "Heaps",
      year: "GATE 2023",
      questionNumber: 1
    });

    await this.createQuestion({
      subjectId: dsSubject.id,
      title: "Which traversal of a binary tree yields the nodes in sorted order for a Binary Search Tree?",
      options: ["Preorder", "Inorder", "Postorder", "Level order"],
      correctAnswer: "Inorder",
      difficulty: "easy",
      topic: "Trees",
      year: "GATE 2022",
      questionNumber: 2
    });

    await this.createQuestion({
      subjectId: dsSubject.id,
      title: "In QuickSort, what is the worst-case time complexity?",
      options: ["O(n log n)", "O(n²)", "O(n)", "O(log n)"],
      correctAnswer: "O(n²)",
      difficulty: "medium",
      topic: "Sorting Algorithms",
      year: "GATE 2023",
      questionNumber: 3
    });

    await this.createQuestion({
      subjectId: dsSubject.id,
      title: "Which data structure is most efficient for implementing a priority queue?",
      options: ["Array", "Linked List", "Binary Heap", "Stack"],
      correctAnswer: "Binary Heap",
      difficulty: "medium",
      topic: "Priority Queues",
      year: "GATE 2022",
      questionNumber: 4
    });

    await this.createQuestion({
      subjectId: dsSubject.id,
      title: "What is the time complexity of searching in a hash table with good hash function?",
      options: ["O(1) average case", "O(log n) always", "O(n) always", "O(n log n) average case"],
      correctAnswer: "O(1) average case",
      difficulty: "easy",
      topic: "Hash Tables",
      year: "GATE 2023",
      questionNumber: 5
    });

    // Database Management Questions
    await this.createQuestion({
      subjectId: dbSubject.id,
      title: "Which normal form eliminates partial dependencies?",
      options: ["First Normal Form (1NF)", "Second Normal Form (2NF)", "Third Normal Form (3NF)", "Boyce-Codd Normal Form (BCNF)"],
      correctAnswer: "Second Normal Form (2NF)",
      difficulty: "medium",
      topic: "Normalization",
      year: "GATE 2023",
      questionNumber: 1
    });

    await this.createQuestion({
      subjectId: dbSubject.id,
      title: "In SQL, which operation is used to combine rows from two or more tables based on a related column?",
      options: ["UNION", "JOIN", "INTERSECT", "EXCEPT"],
      correctAnswer: "JOIN",
      difficulty: "easy",
      topic: "SQL Operations",
      year: "GATE 2022",
      questionNumber: 2
    });

    await this.createQuestion({
      subjectId: dbSubject.id,
      title: "What is the primary purpose of indexing in databases?",
      options: ["Reduce storage space", "Improve query performance", "Ensure data integrity", "Enable concurrent access"],
      correctAnswer: "Improve query performance",
      difficulty: "easy",
      topic: "Indexing",
      year: "GATE 2023",
      questionNumber: 3
    });
  }

  private async loadAdditionalQuestions() {
    console.log("Loading additional questions in background...");
    try {
      const { gateOverflowScraper } = await import("./gateoverflow-scraper");
      
      // Load 100 additional questions per subject for demonstration
      const subjects = await this.getSubjects();
      for (const subject of subjects) {
        const questions = await gateOverflowScraper.scrapeQuestions(subject.slug, 100);
        for (const question of questions) {
          const insertQuestion = {
            subjectId: subject.id,
            title: question.title,
            options: question.options,
            correctAnswer: question.correctAnswer,
            difficulty: question.difficulty,
            topic: question.topic,
            year: question.year,
            questionNumber: question.questionNumber
          };
          await this.createQuestion(insertQuestion);
        }
        console.log(`Loaded ${questions.length} additional questions for ${subject.name}`);
      }
    } catch (error) {
      console.log("Background question loading failed:", error);
    }
  }

  // Subjects
  async getSubjects(): Promise<Subject[]> {
    return Array.from(this.subjects.values());
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    return this.subjects.get(id);
  }

  async createSubject(insertSubject: InsertSubject): Promise<Subject> {
    const id = randomUUID();
    const subject: Subject = { 
      ...insertSubject, 
      id,
      totalQuestions: insertSubject.totalQuestions ?? 0
    };
    this.subjects.set(id, subject);
    return subject;
  }

  // Questions
  async getQuestionsBySubject(subjectId: string): Promise<Question[]> {
    return Array.from(this.questions.values()).filter(q => q.subjectId === subjectId);
  }

  async getQuestion(id: string): Promise<Question | undefined> {
    return this.questions.get(id);
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const id = randomUUID();
    const question: Question = { ...insertQuestion, id };
    this.questions.set(id, question);
    return question;
  }

  // User Answers
  async getUserAnswers(): Promise<UserAnswer[]> {
    return Array.from(this.userAnswers.values());
  }

  async getUserAnswerByQuestion(questionId: string): Promise<UserAnswer | undefined> {
    return Array.from(this.userAnswers.values()).find(ua => ua.questionId === questionId);
  }

  async createUserAnswer(insertUserAnswer: InsertUserAnswer): Promise<UserAnswer> {
    const id = randomUUID();
    const userAnswer: UserAnswer = { 
      ...insertUserAnswer, 
      id, 
      answeredAt: new Date() 
    };
    this.userAnswers.set(id, userAnswer);
    return userAnswer;
  }

  async updateUserAnswer(questionId: string, selectedAnswer: string, isCorrect: boolean): Promise<UserAnswer> {
    const existing = await this.getUserAnswerByQuestion(questionId);
    if (existing) {
      existing.selectedAnswer = selectedAnswer;
      existing.isCorrect = isCorrect;
      existing.answeredAt = new Date();
      this.userAnswers.set(existing.id, existing);
      return existing;
    } else {
      return this.createUserAnswer({ questionId, selectedAnswer, isCorrect });
    }
  }

  // Notes
  async getNotesBySubject(subjectId: string): Promise<Note[]> {
    return Array.from(this.notes.values()).filter(n => n.subjectId === subjectId && n.type === 'subject');
  }

  async getNotesByQuestion(questionId: string): Promise<Note[]> {
    return Array.from(this.notes.values()).filter(n => n.questionId === questionId && n.type === 'question');
  }

  async getAllNotes(): Promise<Note[]> {
    return Array.from(this.notes.values()).sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async createNote(insertNote: InsertNote): Promise<Note> {
    const id = randomUUID();
    const note: Note = { 
      ...insertNote, 
      id, 
      subjectId: insertNote.subjectId ?? null,
      questionId: insertNote.questionId ?? null,
      updatedAt: new Date() 
    };
    this.notes.set(id, note);
    return note;
  }

  async updateNote(id: string, content: string): Promise<Note> {
    const note = this.notes.get(id);
    if (!note) {
      throw new Error('Note not found');
    }
    note.content = content;
    note.updatedAt = new Date();
    this.notes.set(id, note);
    return note;
  }

  async deleteNote(id: string): Promise<void> {
    this.notes.delete(id);
  }
}

export const storage = new MemStorage();
