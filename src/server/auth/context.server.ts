import { createContext } from 'react-router';
import type { AuthUser } from '~/entities/auth';

export const authUserContext = createContext<AuthUser | null>(null);
