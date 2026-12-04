import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { MembershipService } from './membership.service.js';

// Runs before the handler (and before an SSE stream opens): a non-member gets a real 404.
@Injectable()
export class ProjectGuard implements CanActivate {
  constructor(private readonly membership: MembershipService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    await this.membership.roleOf(request.user.id, Number(request.params.projectId));
    return true;
  }
}
