import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@bluecollar/db';

export const Roles = (...roles: UserRole[]) => SetMetadata('roles', roles);
