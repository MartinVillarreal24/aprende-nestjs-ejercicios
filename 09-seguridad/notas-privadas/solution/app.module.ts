import {
  Body,
  CanActivate,
  Controller,
  Delete,
  ExecutionContext,
  Get,
  HttpCode,
  Injectable,
  Module,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { NotesService } from './notes.service.js';

// Stands in for the authentication guard: the "x-user" header is the signed-in user's id.
@Injectable()
class FakeAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    request.userId = request.headers['x-user'];
    return true;
  }
}

@UseGuards(FakeAuthGuard)
@Controller('notas')
class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Post()
  create(@Req() req: { userId: string }, @Body('text') text: string) {
    return this.notes.create(req.userId, text);
  }

  @Get()
  list(@Req() req: { userId: string }) {
    return this.notes.list(req.userId);
  }

  @Get(':id')
  findOne(@Req() req: { userId: string }, @Param('id', ParseIntPipe) id: number) {
    return this.notes.findOwned(req.userId, id);
  }

  @HttpCode(204)
  @Delete(':id')
  remove(@Req() req: { userId: string }, @Param('id', ParseIntPipe) id: number) {
    this.notes.remove(req.userId, id);
  }
}

@Module({ controllers: [NotesController], providers: [NotesService] })
export class AppModule {}
