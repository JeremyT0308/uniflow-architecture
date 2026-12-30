import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { LoginDto } from './login.dto';

@Injectable()
export class IdentityService {
  login(dto: LoginDto) {
    return {
      sessionId: randomUUID(),
      user: { id: 'demo-student', email: dto.email, displayName: dto.email.split('@')[0] },
      authentication: 'demo-only',
    };
  }
}
