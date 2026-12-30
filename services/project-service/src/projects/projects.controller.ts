import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ProjectsService } from './projects.service';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Post()
  createProject(@Body() dto: CreateProjectDto) {
    return this.projects.createProject(dto);
  }

  @Get()
  listProjects() {
    return this.projects.listProjects();
  }

  @Get(':id')
  getProject(@Param('id', ParseUUIDPipe) id: string) {
    return this.projects.getProject(id);
  }

  @Patch(':id')
  updateProject(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateProjectDto) {
    return this.projects.updateProject(id, dto);
  }

  @Post(':id/tasks')
  createTask(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateTaskDto) {
    return this.projects.createTask(id, dto);
  }

  @Patch(':id/tasks/:taskId')
  updateTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.projects.updateTask(id, taskId, dto);
  }
}
