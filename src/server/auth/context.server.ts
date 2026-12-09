import { createContext } from 'react-router';
import type { AuthUser } from '~/entities/user';

export const authUserContext = createContext<AuthUser | null>(null);
