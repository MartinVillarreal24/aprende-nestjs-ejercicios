import { FakeModel } from '@nestjs/ai/testing';
import { describe, expect, it } from 'vitest';
import { SaludoService, crearModuloDePrueba } from './app.js';

describe('reemplazar-el-modelo', () => {
  it('SaludoService usa el modelo falso en lugar del de producción', async () => {
    const modelo = new FakeModel(['¡Hola, Ana!']);
    const moduleRef = await crearModuloDePrueba(modelo);

    const saludo = await moduleRef.get(SaludoService).saludar('Ana').catch((e: Error) => `falló: ${e.message}`);

    expect(saludo, 'Usa overrideModels(builder, { default: modelo }) antes de compile().').toBe('¡Hola, Ana!');
    expect(modelo.lastCall?.lastUserMessage).toBe('Saluda a Ana.');
  });

  it('cada prueba puede traer su propio guion', async () => {
    const moduleRef = await crearModuloDePrueba(new FakeModel(['Buenas, Luis.']));

    expect(await moduleRef.get(SaludoService).saludar('Luis').catch((e: Error) => e.message)).toBe('Buenas, Luis.');
  });
});
