import { ForbiddenException, NotFoundException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import { MinRole, OrgGuard, Memberships, type Membership, type OrgRole } from './guard.js';

class Rutas {
  @MinRole('admin')
  soloAdmin() {}

  cualquierMiembro() {}
}

@MinRole('owner')
class RutasDelPropietario {
  soloPropietario() {}

  @MinRole('member')
  conMetodoMasAbierto() {}
}

function contexto(handler: () => void, clase: new () => object, request: object) {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
    getHandler: () => handler,
    getClass: () => clase,
  } as unknown as ExecutionContext;
}

function montar(roles: Record<string, OrgRole>) {
  const find = vi.fn(async (orgId: number, userId: number): Promise<Membership | undefined> => {
    const role = roles[`${orgId}:${userId}`];
    return role ? { orgId, userId, role } : undefined;
  });
  const memberships = { find } as unknown as Memberships;
  return { guard: new OrgGuard(memberships, new Reflector()), find };
}

const peticion = (orgId: string, userId = 1) => ({ params: { orgId }, user: { id: userId } }) as { params: { orgId: string }; user: { id: number }; membership?: Membership };

describe('saas-guard-de-miembro: OrgGuard', () => {
  it('deja pasar a un miembro y guarda su pertenencia en la petición', async () => {
    const { guard } = montar({ '7:1': 'member' });
    const request = peticion('7');
    await expect(guard.canActivate(contexto(Rutas.prototype.cualquierMiembro, Rutas, request))).resolves.toBe(true);
    expect(request.membership, 'La petición debería llevar membership con { orgId, userId, role }.').toEqual({ orgId: 7, userId: 1, role: 'member' });
  });

  it('quien no es miembro recibe NotFoundException, igual que con una organización inexistente', async () => {
    const { guard } = montar({ '7:1': 'member' });
    const ajena = guard.canActivate(contexto(Rutas.prototype.cualquierMiembro, Rutas, peticion('7', 2)));
    const inexistente = guard.canActivate(contexto(Rutas.prototype.cualquierMiembro, Rutas, peticion('999')));
    await expect(ajena, 'Un no miembro debería recibir 404, no 403: un 403 confirmaría que la organización existe.').rejects.toBeInstanceOf(NotFoundException);
    await expect(inexistente).rejects.toBeInstanceOf(NotFoundException);
    const mensajes = await Promise.all([ajena, inexistente].map((p) => p.catch((e: Error) => e.message)));
    expect(mensajes[0], 'Los dos casos deberían dar exactamente el mismo mensaje.').toBe(mensajes[1]);
  });

  it('un orgId que no es un número entero es un 404 y ni siquiera consulta', async () => {
    const { guard, find } = montar({});
    await expect(guard.canActivate(contexto(Rutas.prototype.cualquierMiembro, Rutas, peticion('abc')))).rejects.toBeInstanceOf(NotFoundException);
    expect(find).not.toHaveBeenCalled();
  });

  it('un rol inferior al de @MinRole recibe ForbiddenException', async () => {
    const { guard } = montar({ '7:1': 'member', '7:2': 'admin', '7:3': 'owner' });
    const ruta = Rutas.prototype.soloAdmin;
    await expect(guard.canActivate(contexto(ruta, Rutas, peticion('7', 1)))).rejects.toBeInstanceOf(ForbiddenException);
    await expect(guard.canActivate(contexto(ruta, Rutas, peticion('7', 2)))).resolves.toBe(true);
    await expect(guard.canActivate(contexto(ruta, Rutas, peticion('7', 3))), 'Un propietario también puede lo que puede un administrador.').resolves.toBe(true);
  });

  it('@MinRole del método manda sobre el de la clase', async () => {
    const { guard } = montar({ '7:1': 'member' });
    await expect(guard.canActivate(contexto(RutasDelPropietario.prototype.soloPropietario, RutasDelPropietario, peticion('7')))).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      guard.canActivate(contexto(RutasDelPropietario.prototype.conMetodoMasAbierto, RutasDelPropietario, peticion('7'))),
      'El @MinRole("member") del método debería ganar al @MinRole("owner") de la clase.',
    ).resolves.toBe(true);
  });
});
