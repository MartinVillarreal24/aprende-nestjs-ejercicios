import { Body, Controller, Post, Res } from '@nestjs/common';
import { AiService } from '@nestjs/ai';
import type { Response } from 'express';

@Controller('chat')
export class ChatController {
  constructor(private readonly ai: AiService) {}

  // POST /chat with { "pregunta": "..." } responds by streaming:
  // it calls streamText() and sends the result to `respuesta` with pipeUIMessageStreamToResponse().
  @Post()
  async chat(@Body() cuerpo: { pregunta: string }, @Res() respuesta: Response) {
    const flujo = this.ai.streamText({ prompt: cuerpo.pregunta });
    await flujo.pipeUIMessageStreamToResponse(respuesta);
  }
}
