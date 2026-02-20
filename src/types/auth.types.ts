import { FirebaseAuthTypes } from '@react-native-firebase/auth';

export type FirebaseUser = FirebaseAuthTypes.User;

export interface AuthState {
  user: FirebaseUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  email: string;
  password: string;
  displayName: string;
}
