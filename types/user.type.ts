export interface UserProfile {
  id: string;
  name: string;
  email: string;
  picture: string;
  timezone?: string;
  lastLoginAt?: Date | null;
}
