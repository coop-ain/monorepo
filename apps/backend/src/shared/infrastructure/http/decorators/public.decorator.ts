import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
/**
 * Bypass l'authentification pour une route
 * @example
 * ```
 * @Public()
 * @Get()
 * async getPublicData() {
 *   return ...
 * }
 * ```
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
