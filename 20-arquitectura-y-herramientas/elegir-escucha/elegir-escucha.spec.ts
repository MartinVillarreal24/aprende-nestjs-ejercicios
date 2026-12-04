import { describe, expect, it } from 'vitest';
import { elegirEscucha } from './escucha.js';

describe('elegir-escucha', () => {
  it('usa el descriptor 3 cuando systemd activó este proceso', () => {
    expect(
      elegirEscucha({ LISTEN_FDS: '1', LISTEN_PID: '4242' }, 4242),
      'Con LISTEN_FDS="1" y LISTEN_PID igual al pid del proceso debería devolver { fd: 3 }.',
    ).toEqual({ fd: 3 });
  });

  it('ignora las variables si son de otro proceso', () => {
    expect(
      elegirEscucha({ LISTEN_FDS: '1', LISTEN_PID: '999', PORT: '8080' }, 4242),
      'Si LISTEN_PID no coincide con el pid, las variables se heredaron por error (por ejemplo desde un script de shell): hay que escuchar en el puerto.',
    ).toEqual({ puerto: 8080 });
  });

  it('ignora LISTEN_FDS distinto de "1"', () => {
    expect(
      elegirEscucha({ LISTEN_FDS: '2', LISTEN_PID: '4242' }, 4242),
      'Esta aplicación espera exactamente un socket: con LISTEN_FDS="2" no debe usar el descriptor 3.',
    ).toEqual({ puerto: 3000 });
  });

  it('sin variables de systemd usa PORT o 3000', () => {
    expect(
      elegirEscucha({ PORT: '3300' }, 4242),
      'Sin systemd, el puerto sale de PORT convertido a número.',
    ).toEqual({ puerto: 3300 });
    expect(
      elegirEscucha({}, 4242),
      'Sin PORT, el puerto por defecto es 3000.',
    ).toEqual({ puerto: 3000 });
  });
});
