
import { z } from 'zod';

import {
  loginSchema,
  registerSchema,
  type LoginFormData,
  type RegisterFormData,
} from '@/lib/validation';

const configuredBaseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

function getApiUrl(path: string): string {
  if (!configuredBaseUrl) {
    throw new Error('The API URL is not configured.');
  }

  return `${configuredBaseUrl.replace(/\/+$/, '')}${path}`;
}

export type AuthUser = {
  id?: string;
  _id?: string;
  name?: string;
  username?: string;
  email: string;
  phone?: string;
  role?: string;
};

type AuthResponse = {
  success?: boolean;
  message?: string;
  token?: string;
  user?: AuthUser;
  errors?: { field?: string; message?: string }[];
};

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(getApiUrl(path), {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const data =
      payload && typeof payload === 'object'
        ? (payload as AuthResponse)
        : undefined;

    const validationMessage = data?.errors
      ?.map((item) => item.message)
      .filter(Boolean)
      .join(' ');

    throw new Error(
      validationMessage ||
        data?.message ||
        `Request failed with HTTP ${response.status}.`,
    );
  }

  return payload as T;
}

export async function register(
  input: RegisterFormData,
): Promise<AuthResponse> {
  const data = registerSchema.parse(input);

  return request<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function login(
  input: LoginFormData,
): Promise<AuthResponse> {
  const data = loginSchema.parse(input);

  const result = await request<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      identifier: data.identifier,
      email: data.identifier,
      password: data.password,
    }),
  });

  if (!result.token) {
    throw new Error('Login succeeded without a session token.');
  }

  return result;
}

export async function forgotPassword(email: string): Promise<AuthResponse> {
  const normalizedEmail = z.string().trim().email().parse(email);

  return request<AuthResponse>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email: normalizedEmail }),
  });
}

export async function resetPassword(
  token: string,
  password: string,
): Promise<AuthResponse> {
  const resetToken = z.string().trim().min(1).parse(token);
  const newPassword = z
    .string()
    .min(12, 'Password must contain at least 12 characters.')
    .max(200, 'Password must not exceed 200 characters.')
    .parse(password);

  return request<AuthResponse>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token: resetToken, password: newPassword }),
  });
}

export async function getCurrentUser(
  token: string,
): Promise<AuthUser> {
  const result = await request<AuthResponse>('/api/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!result.user) {
    throw new Error('The server did not return your user profile.');
  }

  return result.user;
}

export function getValidationMessage(error: unknown): string {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? 'Please check your details.';
  }

  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';
}
