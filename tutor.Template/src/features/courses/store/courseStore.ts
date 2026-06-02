import { create } from 'zustand';

export interface ExamQuestion {
  id: string;
  text: string;
  type: 'SingleChoice' | 'MultipleChoice' | 'TrueFalse' | 'ShortAnswer' | 'Rating';
  options: string[];
  correctOptions: number[];
  correctAnswerText?: string;
  ratingScale?: number;
  points?: number;
}

export interface MockTestConfig {
  id: string;
  title: string;
  description: string;
  questionsCount: number;
  timeLimit: number;
  passMark: number;
  isRequired: boolean;
  dbId?: number;
}

export interface Lesson {
  id: string;
  title: string;
  type: 'VIDEO' | 'READING' | 'QUIZ';
  duration: string;
  url?: string;
  content?: string;
  description?: string;
  isFreePreview?: boolean;
  resources?: { name: string; url: string }[];
  testId?: number;
}

export interface Section {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface CourseState {
  courseId: number | null;
  meta: {
    title: string;
    subtitle: string;
    description: string;
    category: string;
    level: string;
    language: string;
    coverImage: string;
    whatYoullLearn: string[];
    requirements: string[];
    tutorBio: string;
  };
  sections: Section[];
  exam: ExamQuestion[];
  mockTests: MockTestConfig[];
  pricing: {
    isPaid: boolean;
    price: number;
    discount: number;
  };
  settings: {
    allowQA: boolean;
    enableForum: boolean;
    allowDownloads: boolean;
    dripFeed: boolean;
    autoCaptions: boolean;
    certificateEnabled: boolean;
    examPassMark: number;
    examDuration: number;
    requireMockTest: boolean;
    finalExamId: number | null;  // persisted MockTest ID for the final exam
  };
  draftStatus: 'idle' | 'saving' | 'saved' | 'error';
  lastSavedAt: Date | null;
  
  // Actions
  setCourseId: (id: number | null) => void;
  setMeta: (meta: Partial<CourseState['meta']>) => void;
  setPricing: (pricing: Partial<CourseState['pricing']>) => void;
  setSettings: (settings: Partial<CourseState['settings']>) => void;
  
  // Curriculum Actions
  setSections: (sections: Section[]) => void;
  setExam: (exam: ExamQuestion[]) => void;
  setMockTests: (mockTests: MockTestConfig[]) => void;
  addSection: () => void;
  removeSection: (id: string) => void;
  renameSection: (id: string, title: string) => void;
  addLesson: (sectionId: string, type: Lesson['type']) => void;
  addLessonWithData: (sectionId: string, data: Partial<Lesson>) => void;
  removeLesson: (sectionId: string, lessonId: string) => void;
  renameLesson: (sectionId: string, lessonId: string, title: string) => void;
  updateLessonData: (sectionId: string, lessonId: string, data: Partial<Lesson>) => void;
  reorderSections: (startIndex: number, endIndex: number) => void;
  reorderLessons: (sectionId: string, startIndex: number, endIndex: number) => void;
  
  // Sync Actions
  setDraftStatus: (status: CourseState['draftStatus']) => void;
  resetStore: () => void;
}

const initialMeta = {
  title: '',
  subtitle: '',
  description: '',
  category: '',
  level: 'Beginner',
  language: 'English',
  coverImage: '',
  whatYoullLearn: [],
  requirements: [],
  tutorBio: '',
};

export const useCourseStore = create<CourseState>((set) => ({
  courseId: null,
  meta: initialMeta,
  sections: [],
  exam: [],
  mockTests: [],
  pricing: { isPaid: false, price: 0, discount: 0 },
  settings: {
    allowQA: true,
    enableForum: true,
    allowDownloads: true,
    dripFeed: false,
    autoCaptions: false,
    certificateEnabled: true,
    examPassMark: 70,
    examDuration: 60,
    requireMockTest: false,
    finalExamId: null,
  },
  draftStatus: 'idle',
  lastSavedAt: null,

  setCourseId: (id) => set({ courseId: id }),
  setMeta: (metaUpdates) => set((state) => ({ meta: { ...state.meta, ...metaUpdates } })),
  setPricing: (pricingUpdates) => set((state) => ({ pricing: { ...state.pricing, ...pricingUpdates } })),
  setSettings: (settingsUpdates) => set((state) => ({ settings: { ...state.settings, ...settingsUpdates } })),
  
  setSections: (sections) => set({ sections }),
  setExam: (exam) => set({ exam }),
  setMockTests: (mockTests) => set({ mockTests }),
  
  addSection: () => set((state) => ({
    sections: [...state.sections, { id: `s${Date.now()}`, title: `Section ${state.sections.length + 1}`, lessons: [] }]
  })),
  
  removeSection: (id) => set((state) => ({
    sections: state.sections.filter((s) => s.id !== id)
  })),
  
  renameSection: (id, title) => set((state) => ({
    sections: state.sections.map((s) => s.id === id ? { ...s, title } : s)
  })),
  
  addLesson: (sectionId, type) => set((state) => ({
    sections: state.sections.map((s) => s.id === sectionId ? {
      ...s, 
      lessons: [...(s.lessons || []), { id: `l${Date.now()}`, title: 'New lesson', type, duration: '0:00' }]
    } : s)
  })),

  addLessonWithData: (sectionId, data) => set((state) => {
    const newSections = state.sections.map((s) => s.id === sectionId ? {
      ...s,
      lessons: [...(s.lessons || []), {
        ...data,                                      // data first (preserves type, url, content, etc.)
        id: (data as any).id || `l${Date.now()}`,     // ensure id
        title: data.title || 'New lesson',
        type: data.type || 'VIDEO',
        duration: data.duration || '0:00',
      } as Lesson]
    } : s);
    return { sections: newSections };
  }),

  removeLesson: (sectionId, lessonId) => set((state) => ({
    sections: state.sections.map((s) => s.id === sectionId ? {
      ...s,
      lessons: (s.lessons || []).filter((l) => l.id !== lessonId)
    } : s)
  })),
  
  renameLesson: (sectionId, lessonId, title) => set((state) => ({
    sections: state.sections.map((s) => s.id === sectionId ? {
      ...s,
      lessons: (s.lessons || []).map((l) => l.id === lessonId ? { ...l, title } : l)
    } : s)
  })),

  updateLessonData: (sectionId, lessonId, data) => set((state) => ({
    sections: state.sections.map((s) => s.id === sectionId ? {
      ...s,
      lessons: (s.lessons || []).map((l) => l.id === lessonId ? { ...l, ...data } : l)
    } : s)
  })),

  reorderSections: (startIndex: number, endIndex: number) => set((state) => {
    const result = Array.from(state.sections);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return { sections: result };
  }),

  reorderLessons: (sectionId: string, startIndex: number, endIndex: number) => set((state) => ({
    sections: state.sections.map((s) => {
      if (s.id !== sectionId) return s;
      const result = Array.from(s.lessons || []);
      const [removed] = result.splice(startIndex, 1);
      result.splice(endIndex, 0, removed);
      return { ...s, lessons: result };
    })
  })),
  
  setDraftStatus: (status) => set({ draftStatus: status, lastSavedAt: status === 'saved' ? new Date() : undefined }),
  resetStore: () => set({
    courseId: null,
    meta: initialMeta,
    sections: [],
    exam: [],
    mockTests: [],
    pricing: { isPaid: false, price: 0, discount: 0 },
    settings: {
      allowQA: true,
      enableForum: true,
      allowDownloads: true,
      dripFeed: false,
      autoCaptions: false,
      certificateEnabled: true,
      examPassMark: 70,
      examDuration: 60,
      requireMockTest: false,
      finalExamId: null,
    },
    draftStatus: 'idle',
    lastSavedAt: null,
  }),
}));
