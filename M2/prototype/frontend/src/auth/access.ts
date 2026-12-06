import type { Role } from '../api/types';

/**
 * Which roles may open which page. A path that is not listed is open to every logged-in user.
 * UI hint only: the backend still enforces permissions on every endpoint.
 */
export const ROUTE_ROLES: Record<string, Role[] | undefined> = {
  '/desk': ['DESK_ASSISTANT', 'MANAGER'],
  '/tracking': ['DESK_ASSISTANT', 'MANAGER'],
  '/overdue': ['DESK_ASSISTANT', 'MANAGER'],
  '/safety': ['DESK_ASSISTANT', 'MANAGER', 'SAFETY_OFFICER'],
  '/catalog': ['DESK_ASSISTANT', 'MANAGER'],
};