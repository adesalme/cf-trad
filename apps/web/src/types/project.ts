export interface Project {
  id: string;
  name: string;
  sourceLanguage: string;
  targetLanguages: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TranslationKey {
  key: string;
  sourceValue: string;
  translations: Record<string, string>;
  isTranslated: Record<string, boolean>;
}

export interface ProjectData {
  project: Project;
  translations: TranslationKey[];
  stats: Record<string, number>;
}

