import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UploadedFile,
  UseInterceptors,
  Res,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { ProjectService } from '../services/project.service';
import {
  CreateProjectDto,
  UpdateProjectDto,
  ImportTranslationDto,
} from '../models/project.model';

@Controller('api/projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get()
  async getAllProjects() {
    return this.projectService.getAllProjects();
  }

  @Get(':id')
  async getProjectById(@Param('id') id: string) {
    const projectData = await this.projectService.getProjectById(id);
    if (!projectData) {
      return { error: 'Project not found' };
    }

    const stats = this.projectService.getCompletionStats(projectData);
    return {
      ...projectData,
      stats,
    };
  }

  @Post()
  async createProject(@Body() createProjectDto: CreateProjectDto) {
    return this.projectService.createProject(createProjectDto);
  }

  @Put(':id')
  async updateProject(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto
  ) {
    const project = await this.projectService.updateProject(
      id,
      updateProjectDto
    );
    if (!project) {
      return { error: 'Project not found' };
    }
    return project;
  }

  @Delete(':id')
  async deleteProject(@Param('id') id: string) {
    const success = await this.projectService.deleteProject(id);
    if (!success) {
      return { error: 'Project not found' };
    }
    return { success: true };
  }

  @Post(':id/import')
  @UseInterceptors(FileInterceptor('file'))
  async importTranslations(
    @Param('id') projectId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('language') language: string
  ) {
    if (!file || !language) {
      return { error: 'File and language are required' };
    }

    try {
      const translations = JSON.parse(file.buffer.toString());
      const importDto: ImportTranslationDto = {
        language,
        translations,
      };

      const projectData = await this.projectService.importTranslations(
        projectId,
        importDto
      );

      if (!projectData) {
        return { error: 'Project not found' };
      }

      const stats = this.projectService.getCompletionStats(projectData);
      return {
        ...projectData,
        stats,
      };
    } catch (error) {
      return { error: 'Invalid JSON file' };
    }
  }

  @Put(':id/translations/:key')
  async updateTranslation(
    @Param('id') projectId: string,
    @Param('key') key: string,
    @Body() body: { language: string; value: string }
  ) {
    const { language, value } = body;
    const projectData = await this.projectService.updateTranslation(
      projectId,
      key,
      language,
      value
    );

    if (!projectData) {
      return { error: 'Project or translation key not found' };
    }

    const stats = this.projectService.getCompletionStats(projectData);
    return {
      ...projectData,
      stats,
    };
  }

  @Post(':id/keys')
  async addTranslationKey(
    @Param('id') projectId: string,
    @Body() body: { key: string; sourceValue: string }
  ) {
    const { key, sourceValue } = body;
    const projectData = await this.projectService.addTranslationKey(
      projectId,
      key,
      sourceValue
    );

    if (!projectData) {
      return { error: 'Project not found or key already exists' };
    }

    const stats = this.projectService.getCompletionStats(projectData);
    return {
      ...projectData,
      stats,
    };
  }

  @Delete(':id/keys/:key')
  async deleteTranslationKey(
    @Param('id') projectId: string,
    @Param('key') key: string
  ) {
    const projectData = await this.projectService.deleteTranslationKey(
      projectId,
      key
    );

    if (!projectData) {
      return { error: 'Project or translation key not found' };
    }

    const stats = this.projectService.getCompletionStats(projectData);
    return {
      ...projectData,
      stats,
    };
  }

  @Get(':id/export')
  async exportProject(
    @Param('id') projectId: string,
    @Query('language') language?: string,
    @Res() res?: Response
  ) {
    const translations = await this.projectService.exportProject(
      projectId,
      language
    );

    if (!translations) {
      return { error: 'Project not found' };
    }

    if (res) {
      const filename = language
        ? `${projectId}-${language}.json`
        : `${projectId}-all.json`;

      res.setHeader('Content-Type', 'application/json');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${filename}"`
      );
      res.send(JSON.stringify(translations, null, 2));
      return;
    }

    return translations;
  }
}

