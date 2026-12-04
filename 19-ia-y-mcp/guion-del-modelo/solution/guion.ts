import type { FakeAnswer } from '@nestjs/ai/testing';

// Escribe el guion del modelo falso para esta conversación:
//  1. El modelo pide la herramienta 'estado-pedido' con { pedido: 'p1' }.
//  2. Con el resultado de la herramienta, contesta exactamente:
//     'El pedido p1 está enviado.'
// (Pista: el segundo paso puede ser una función que lea `llamada.toolResults`.)
export function guion(): FakeAnswer[] {
  return [
    { toolCalls: [{ name: 'estado-pedido', input: { pedido: 'p1' } }] },
    (llamada) => {
      const salida = llamada.toolResults[0]?.output as { estado: string };
      return `El pedido p1 está ${salida.estado}.`;
    },
  ];
}
