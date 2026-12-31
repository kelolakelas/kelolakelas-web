'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getLoginDestination, hasTenantContext } from '@/lib/auth-routing';
import { getGatewayBaseUrl, getGatewayConfigurationErrorMessage, withGatewayClientIp } from '@/lib/gateway';
import { loginSchema } from '../_schemas/schema';

export interface ActionResponse {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
  values?: { email: string };
}

const DEFAULT_COOKIE_NAME = 'auth_token';
const DEFAULT_TENANT_COOKIE_NAME = 'tenant_id';

/**
 * Server Action for user authentication against the identity service API.
 * Validates credentials with Zod schema, issues request to identity service,
 * and sets an HTTP-only authentication cookie upon success.
 */
export async function loginAction(
  _prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const rawData = {
    email: formData.get('email'),
    password: formData.get('password'),
  };

  const values = { email: typeof rawData.email === 'string' ? rawData.email : '' };

  // 1. Validate Form Input with Zod Schema
  const validatedFields = loginSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return {
      success: false,
      values,
      message: 'Validasi gagal. Periksa kembali isian formulir Anda.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { email, password } = validatedFields.data;
  const requestedRedirect = formData.get('redirectTo');
  const cookieName = process.env.AUTH_COOKIE_NAME || DEFAULT_COOKIE_NAME;

  let loginDestination = '/';

  try {
    const baseUrl = getGatewayBaseUrl();
    // 2. Request Authentication from Backend Identity Service
    const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: await withGatewayClientIp({
        'Content-Type': 'application/json',
        Accept: 'application/json',
      }),
      body: JSON.stringify({ email, password }),
      cache: 'no-store',
    });

    const result = await response.json();

    if (!response.ok || result.status !== 'success' || !result.data?.token) {
      const raw = typeof result.message === 'string' ? result.message : '';
      const localized =
        raw === 'Failed to log in' || raw === 'Request failed'
          ? 'Gagal masuk. Silakan coba beberapa saat lagi.'
          : raw === 'Invalid email or password'
            ? 'Email atau password tidak sesuai. Silakan coba lagi.'
            : raw || 'Email atau password tidak sesuai. Silakan coba lagi.';
      return {
        success: false,
        values,
        message: localized,
      };
    }

    // 3. Persist JWT Token in Secure HTTP-Only Cookie
    const cookieStore = await cookies();
    cookieStore.set(cookieName, result.data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 Days
    });

    const tenantId = result.data.user?.tenant_id || result.data.tenant_id;
    if (hasTenantContext(tenantId)) {
      cookieStore.set(process.env.TENANT_ID_COOKIE_NAME || DEFAULT_TENANT_COOKIE_NAME, tenantId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    loginDestination = getLoginDestination(result.data.user || {}, requestedRedirect);
  } catch (error) {
    console.error('[loginAction Error]:', error);
    return {
      success: false,
      values,
      message:
        getGatewayConfigurationErrorMessage(error) ||
        'Terjadi kesalahan koneksi. Silakan coba beberapa saat lagi.',
    };
  }

  // Navigation errors must remain outside the catch block so Next.js can handle them.
  redirect(loginDestination);
}
