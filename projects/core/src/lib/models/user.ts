export interface User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'admin' | 'mutuelle' | 'health' | 'member';
    avatarUrl?: string;
}
