export type Escucha = { fd: number } | { puerto: number };

// Exercise: decide how the application must listen.
// systemd tells a process that it was socket-activated with two variables:
//   LISTEN_FDS  the number of sockets it passes ("1" for ours)
//   LISTEN_PID  the process id it passed them to
// The socket always arrives as file descriptor 3. Only when LISTEN_FDS is
// exactly "1" AND LISTEN_PID equals `pid` (a different pid means the
// variables were inherited by mistake) return { fd: 3 }. In any other case
// return { puerto: Number(env.PORT) } or { puerto: 3000 } when PORT is not set.
export function elegirEscucha(
  env: Record<string, string | undefined>,
  pid: number,
): Escucha {
  if (env.LISTEN_FDS === '1' && env.LISTEN_PID === String(pid)) {
    return { fd: 3 };
  }
  return { puerto: env.PORT ? Number(env.PORT) : 3000 };
}
