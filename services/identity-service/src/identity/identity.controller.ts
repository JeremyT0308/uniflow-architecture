import { Body, Controller, Post } from '@nestjs/common';
import { IdentityService } from './identity.service';
import { LoginDto } from './login.dto';

@Controller('auth')
export class IdentityController {
  constructor(private readonly identity: IdentityService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.identity.login(dto);
  }
}
