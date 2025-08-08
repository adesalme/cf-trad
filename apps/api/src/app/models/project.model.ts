export interface Project {
  id: string;
  name: string;
  sourceLanguage: string;
  targetLanguages: string[];
  createdAt: Date;
  updatedAt: Date;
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
}

export interface CreateProjectDto {
  name: string;
  sourceLanguage: string;
  targetLanguages: string[];
}

export interface UpdateProjectDto {
  name?: string;
  sourceLanguage?: string;
  targetLanguages?: string[];
}

export interface ImportTranslationDto {
  language: string;
  translations: Record<string, string>;
}

