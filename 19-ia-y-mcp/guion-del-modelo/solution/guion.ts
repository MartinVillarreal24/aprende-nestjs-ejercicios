import type { FakeAnswer } from '@nestjs/ai/testing';

// The fake model's script for this conversation:
//  1. The model asks for the 'estado-pedido' tool with { pedido: 'p1' }.
//  2. With the tool's result, it answers exactly:
//     'El pedido p1 está enviado.'
// (The second step can be a function that reads `llamada.toolResults`.)
export function guion(): FakeAnswer[] {
  return [
    { toolCalls: [{ name: 'estado-pedido', input: { pedido: 'p1' } }] },
    (llamada) => {
      const salida = llamada.toolResults[0]?.output as { estado: string };
      return `El pedido p1 está ${salida.estado}.`;
    },
  ];
}
