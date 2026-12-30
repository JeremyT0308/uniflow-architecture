import { Controller, Get, Patch, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { GatewayProxyService } from './gateway-proxy.service';

@Controller()
export class GatewayController {
  constructor(private readonly proxy: GatewayProxyService) {}

  @Get('health')
  getHealth() {
    return this.proxy.health();
  }

  @Post('auth/login')
  login(@Req() request: Request, @Res() response: Response): Promise<void> {
    return this.proxy.forward('identity', request, response);
  }

  @Get('projects')
  listProjects(@Req() request: Request, @Res() response: Response): Promise<void> {
    return this.proxy.forward('projects', request, response);
  }

  @Post('projects')
  createProject(@Req() request: Request, @Res() response: Response): Promise<void> {
    return this.proxy.forward('projects', request, response);
  }

  @Get('projects/:id')
  getProject(@Req() request: Request, @Res() response: Response): Promise<void> {
    return this.proxy.forward('projects', request, response);
  }

  @Patch('projects/:id')
  updateProject(@Req() request: Request, @Res() response: Response): Promise<void> {
    return this.proxy.forward('projects', request, response);
  }

  @Post('projects/:id/tasks')
  createTask(@Req() request: Request, @Res() response: Response): Promise<void> {
    return this.proxy.forward('projects', request, response);
  }

  @Patch('projects/:id/tasks/:taskId')
  updateTask(@Req() request: Request, @Res() response: Response): Promise<void> {
    return this.proxy.forward('projects', request, response);
  }

  @Get('notifications')
  listNotifications(@Req() request: Request, @Res() response: Response): Promise<void> {
    return this.proxy.forward('notifications', request, response);
  }
}
