import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  Project,
  TranslationKey,
  ProjectData,
  CreateProjectDto,
  UpdateProjectDto,
  ImportTranslationDto,
} from '../models/project.model';

@Injectable()
export class ProjectService {
  private readonly dataDir = path.join(process.cwd(), 'data');
  private readonly projectsFile = path.join(this.dataDir, 'projects.json');

  constructor() {
    this.ensureDataDirectory();
  }

  private ensureDataDirectory(): void {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  private loadProjects(): Project[] {
    if (!fs.existsSync(this.projectsFile)) {
      return [];
    }
    const data = fs.readFileSync(this.projectsFile, 'utf8');
    return JSON.parse(data);
  }

  private saveProjects(projects: Project[]): void {
    fs.writeFileSync(this.projectsFile, JSON.stringify(projects, null, 2));
  }

  private getProjectDataPath(projectId: string): string {
    return path.join(this.dataDir, `${projectId}.json`);
  }

  private loadProjectData(projectId: string): ProjectData | null {
    const filePath = this.getProjectDataPath(projectId);
    if (!fs.existsSync(filePath)) {
      return null;
    }
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  }

  private saveProjectData(projectData: ProjectData): void {
    const filePath = this.getProjectDataPath(projectData.project.id);
    fs.writeFileSync(filePath, JSON.stringify(projectData, null, 2));
  }

  async getAllProjects(): Promise<Project[]> {
    return this.loadProjects();
  }

  async getProjectById(id: string): Promise<ProjectData | null> {
    const projects = this.loadProjects();
    const project = projects.find((p) => p.id === id);
    if (!project) {
      return null;
    }
    return this.loadProjectData(id);
  }

  async createProject(createProjectDto: CreateProjectDto): Promise<Project> {
    const projects = this.loadProjects();
    const newProject: Project = {
      id: uuidv4(),
      name: createProjectDto.name,
      sourceLanguage: createProjectDto.sourceLanguage,
      targetLanguages: createProjectDto.targetLanguages,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    projects.push(newProject);
    this.saveProjects(projects);

    // Create initial project data
    const projectData: ProjectData = {
      project: newProject,
      translations: [],
    };
    this.saveProjectData(projectData);

    return newProject;
  }

  async updateProject(
    id: string,
    updateProjectDto: UpdateProjectDto
  ): Promise<Project | null> {
    const projects = this.loadProjects();
    const projectIndex = projects.findIndex((p) => p.id === id);
    if (projectIndex === -1) {
      return null;
    }

    const project = projects[projectIndex];
    if (updateProjectDto.name) project.name = updateProjectDto.name;
    if (updateProjectDto.sourceLanguage)
      project.sourceLanguage = updateProjectDto.sourceLanguage;
    if (updateProjectDto.targetLanguages)
      project.targetLanguages = updateProjectDto.targetLanguages;
    project.updatedAt = new Date();

    projects[projectIndex] = project;
    this.saveProjects(projects);

    // Update project data
    const projectData = this.loadProjectData(id);
    if (projectData) {
      projectData.project = project;
      this.saveProjectData(projectData);
    }

    return project;
  }

  async deleteProject(id: string): Promise<boolean> {
    const projects = this.loadProjects();
    const projectIndex = projects.findIndex((p) => p.id === id);
    if (projectIndex === -1) {
      return false;
    }

    projects.splice(projectIndex, 1);
    this.saveProjects(projects);

    // Delete project data file
    const filePath = this.getProjectDataPath(id);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return true;
  }

  async importTranslations(
    projectId: string,
    importDto: ImportTranslationDto
  ): Promise<ProjectData | null> {
    const projectData = this.loadProjectData(projectId);
    if (!projectData) {
      return null;
    }

    const { language, translations } = importDto;
    const isSourceLanguage = language === projectData.project.sourceLanguage;

    // Process each translation key
    Object.entries(translations).forEach(([key, value]) => {
      let translationKey = projectData.translations.find(
        (tk) => tk.key === key
      );

      if (!translationKey) {
        translationKey = {
          key,
          sourceValue: isSourceLanguage ? value : '',
          translations: {},
          isTranslated: {},
        };
        projectData.translations.push(translationKey);
      }

      if (isSourceLanguage) {
        translationKey.sourceValue = value;
      } else {
        translationKey.translations[language] = value;
        translationKey.isTranslated[language] = true;
      }
    });

    // Update project
    projectData.project.updatedAt = new Date();
    this.saveProjectData(projectData);

    return projectData;
  }

  async updateTranslation(
    projectId: string,
    key: string,
    language: string,
    value: string
  ): Promise<ProjectData | null> {
    const projectData = this.loadProjectData(projectId);
    if (!projectData) {
      return null;
    }

    const translationKey = projectData.translations.find(
      (tk) => tk.key === key
    );
    if (!translationKey) {
      return null;
    }

    if (language === projectData.project.sourceLanguage) {
      translationKey.sourceValue = value;
    } else {
      translationKey.translations[language] = value;
      translationKey.isTranslated[language] = true;
    }

    projectData.project.updatedAt = new Date();
    this.saveProjectData(projectData);

    return projectData;
  }

  async addTranslationKey(
    projectId: string,
    key: string,
    sourceValue: string
  ): Promise<ProjectData | null> {
    const projectData = this.loadProjectData(projectId);
    if (!projectData) {
      return null;
    }

    const existingKey = projectData.translations.find((tk) => tk.key === key);
    if (existingKey) {
      return null; // Key already exists
    }

    const newTranslationKey: TranslationKey = {
      key,
      sourceValue,
      translations: {},
      isTranslated: {},
    };

    projectData.translations.push(newTranslationKey);
    projectData.project.updatedAt = new Date();
    this.saveProjectData(projectData);

    return projectData;
  }

  async deleteTranslationKey(
    projectId: string,
    key: string
  ): Promise<ProjectData | null> {
    const projectData = this.loadProjectData(projectId);
    if (!projectData) {
      return null;
    }

    const keyIndex = projectData.translations.findIndex((tk) => tk.key === key);
    if (keyIndex === -1) {
      return null;
    }

    projectData.translations.splice(keyIndex, 1);
    projectData.project.updatedAt = new Date();
    this.saveProjectData(projectData);

    return projectData;
  }

  async exportProject(
    projectId: string,
    language?: string
  ): Promise<Record<string, any> | null> {
    const projectData = this.loadProjectData(projectId);
    if (!projectData) {
      return null;
    }

    if (language) {
      // Export specific language
      const translations: Record<string, string> = {};
      projectData.translations.forEach((tk) => {
        if (language === projectData.project.sourceLanguage) {
          translations[tk.key] = tk.sourceValue;
        } else {
          translations[tk.key] = tk.translations[language] || '';
        }
      });
      return translations;
    } else {
      // Export all languages
      const result: Record<string, any> = {};

      // Source language
      result[projectData.project.sourceLanguage] = {};
      projectData.translations.forEach((tk) => {
        result[projectData.project.sourceLanguage][tk.key] = tk.sourceValue;
      });

      // Target languages
      projectData.project.targetLanguages.forEach((lang) => {
        result[lang] = {};
        projectData.translations.forEach((tk) => {
          result[lang][tk.key] = tk.translations[lang] || '';
        });
      });

      return result;
    }
  }

  getCompletionStats(projectData: ProjectData): Record<string, number> {
    const stats: Record<string, number> = {};
    const totalKeys = projectData.translations.length;

    if (totalKeys === 0) {
      return stats;
    }

    // Source language is always 100%
    stats[projectData.project.sourceLanguage] = 100;

    // Calculate completion for target languages
    projectData.project.targetLanguages.forEach((language) => {
      const translatedKeys = projectData.translations.filter(
        (tk) => tk.isTranslated[language]
      ).length;
      stats[language] = Math.round((translatedKeys / totalKeys) * 100);
    });

    return stats;
  }
}

