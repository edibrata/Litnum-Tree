export type VideoStatus = 'locked' | 'unlocked' | 'in_progress' | 'completed';

export interface VideoItem {
  id: string;
  topicNumber: number;
  itemNumber: number;
  title: string;
  duration: string;
  durationSeconds: number;
  youtubeUrl: string;
  youtubeId: string;
  hasReadingMaterial?: boolean;
  readingMaterialTitle?: string;
  readingMaterialUrl?: string;
  isReadingRequired?: boolean;
  notes?: string;
}

export interface SubtopicSection {
  id: string;
  code: string; // e.g. 'A', 'B', 'C', 'D'
  title: string;
  items: VideoItem[];
}

export interface TopicMindMapPrompt {
  mainConcept: string;
  subConcepts: string[];
  studentNeeds: string[];
  teacherStrategies: string[];
  classroomExamples: string[];
  summaryHint: string;
}

export interface Topic {
  id: string;
  number: number;
  title: string;
  category: 'literasi' | 'numerasi';
  focus: string;
  durationText: string;
  itemCount: number;
  sections: SubtopicSection[];
  mindMapPrompt: TopicMindMapPrompt;
}

export interface MindMapStage {
  step: number;
  stage: string;
  activity: string;
}

export interface TopicProgress {
  topicNumber: number;
  completedItemIds: string[];
  readMaterialIds: string[];
  inProgressItemId?: string;
  lastOpenedAt: string;
  facilitatorUnlockedIds?: string[];
  forceAllUnlocked?: boolean;
}
