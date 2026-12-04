import { Body, Controller, Post, Res } from '@nestjs/common';
import { AiService } from '@nestjs/ai';
import type { Response } from 'express';

@Controller('chat')
export class ChatController {
  constructor(private readonly ai: AiService) {}

  // POST /chat con { "pregunta": "..." } debe responder en streaming:
  // llama a streamText() y envía el resultado a `respuesta` con pipeUIMessageStreamToResponse().
  @Post()
  async chat(@Body() cuerpo: { pregunta: string }, @Res() respuesta: Response) {
    const resultado = await this.ai.generateText({ prompt: cuerpo.pregunta });
    respuesta.json({ texto: resultado.text });
  }
}
