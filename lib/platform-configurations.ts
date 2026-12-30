import { cookies } from 'next/headers';
import { callerMatchesScope } from '@/lib/creator-requests';
import { getGatewayBaseUrl } from '@/lib/gateway';

export const ALLOWED_CONFIG_ENVIRONMENTS = [
  'dev-budget',
  'staging',
  'production',
  'platform',
] as const;

export type ConfigEnvironment = (typeof ALLOWED_CONFIG_ENVIRONMENTS)[number];

export function normalizeConfigEnvironment(raw: string | undefined): ConfigEnvironment {
  if (raw && (ALLOWED_CONFIG_ENVIRONMENTS as readonly string[]).includes(raw)) {
    return raw as ConfigEnvironment;
  }
  return 'dev-budget';
}

export type ConfigurationDefinition = {
  application: string;
  owner: string;
  key: string;
  type: 'boolean' | 'integer' | 'url' | 'string' | 'platform_fee_policy';
  required: boolean;
  default: string;
  description: string;
  sensitive: boolean;
  validation: string;
  application_method: string;
  bootstrap_only: boolean;
  apply_mode?: 'dynamic' | 'restart-required' | 'rotation';
};

export type DeploymentRolloutStatus = {
  name: string;
  strategy?: string;
  status: string;
  replicas?: {
    desired: number;
    updated: number;
    ready: number;
  };
};

export type ConfigurationItem = {
  definition: ConfigurationDefinition;
  environment: string;
  status: string;
  rollout_status?: string;
  latest_version: number;
  desired_version?: number;
  applied_version?: number;
  last_known_good_version?: number;
  value?: string | number | boolean;
  reason?: string;
  deployments?: DeploymentRolloutStatus[];
};

export type ConfigurationInventoryRead = {
  status: number;
  configurations: ConfigurationItem[];
  message: string;
};

export type SecretDefinition = {
  key: string;
  group: 'shared' | 'data' | 'provider' | string;
  dual_key_supported: boolean;
  consumers: string[];
  description: string;
};

export type SecretRotationHistory = {
  id: number;
  gcp_secret_name: string;
  target_secret_version: string;
  previous_secret_version: string | null;
  status: string;
  reason: string;
  deployments: DeploymentRolloutStatus[];
  initiated_by: string;
  created_at: string;
  updated_at: string;
};

export type SecretRotationItem = {
  definition: SecretDefinition;
  environment: string;
  gcp_secret_name: string;
  status: string;
  desired_secret_version: string | null;
  applied_secret_version: string | null;
  previous_secret_version: string | null;
  latest_rotation_id: number | null;
  reason: string;
  deployments: DeploymentRolloutStatus[];
  updated_at?: string;
  history: SecretRotationHistory[];
};

export type SecretInventoryRead = {
  status: number;
  integration_configured: boolean;
  secrets: SecretRotationItem[];
  message: string;
};

async function readPlatformToken(): Promise<{ token: string | null; status: number; message: string }> {
  const token = (await cookies()).get(process.env.AUTH_COOKIE_NAME || 'auth_token')?.value ?? null;
  if (!token) {
    return { token: null, status: 401, message: 'Sesi berakhir. Silakan login kembali.' };
  }
  if (!callerMatchesScope(token, true)) {
    return {
      token: null,
      status: 403,
      message: 'Akses ditolak. Halaman ini khusus Platform Admin dengan verifikasi 2FA (TOTP).',
    };
  }
  return { token, status: 200, message: '' };
}

export async function readPlatformConfigurations(
  environment: ConfigEnvironment
): Promise<ConfigurationInventoryRead> {
  const auth = await readPlatformToken();
  if (!auth.token) {
    return { status: auth.status, configurations: [], message: auth.message };
  }
  try {
    const response = await fetch(
      `${getGatewayBaseUrl()}/api/v1/platform/configurations?environment=${encodeURIComponent(environment)}`,
      {
        headers: { Authorization: `Bearer ${auth.token}` },
        cache: 'no-store',
      }
    );
    if (!response.ok) {
      return {
        status: response.status,
        configurations: [],
        message:
          response.status === 401
            ? 'Sesi berakhir. Silakan login kembali.'
            : response.status === 403
              ? 'Akses ditolak. Otorisasi Platform Admin tidak valid atau 2FA belum aktif.'
              : 'Gagal memuat inventaris konfigurasi. Silakan coba lagi.',
      };
    }
    const body: unknown = await response.json();
    if (
      !body ||
      typeof body !== 'object' ||
      !('status' in body) ||
      body.status !== 'success' ||
      !('data' in body)
    ) {
      throw new Error('Invalid configuration inventory envelope');
    }
    const data = body.data as { configurations?: unknown };
    if (!data || !Array.isArray(data.configurations)) {
      throw new Error('Invalid configurations array');
    }
    return {
      status: 200,
      configurations: data.configurations as ConfigurationItem[],
      message: '',
    };
  } catch {
    return {
      status: 503,
      configurations: [],
      message: 'Layanan kontrol konfigurasi sementara tidak tersedia. Silakan coba lagi.',
    };
  }
}

export async function readPlatformSecrets(
  environment: ConfigEnvironment
): Promise<SecretInventoryRead> {
  const auth = await readPlatformToken();
  if (!auth.token) {
    return {
      status: auth.status,
      integration_configured: false,
      secrets: [],
      message: auth.message,
    };
  }
  try {
    const response = await fetch(
      `${getGatewayBaseUrl()}/api/v1/platform/secrets?environment=${encodeURIComponent(environment)}`,
      {
        headers: { Authorization: `Bearer ${auth.token}` },
        cache: 'no-store',
      }
    );
    if (!response.ok) {
      return {
        status: response.status,
        integration_configured: false,
        secrets: [],
        message:
          response.status === 401
            ? 'Sesi berakhir. Silakan login kembali.'
            : response.status === 403
              ? 'Akses ditolak. Otorisasi Platform Admin tidak valid atau 2FA belum aktif.'
              : 'Gagal memuat status rotasi secret. Silakan coba lagi.',
      };
    }
    const body: unknown = await response.json();
    if (
      !body ||
      typeof body !== 'object' ||
      !('status' in body) ||
      body.status !== 'success' ||
      !('data' in body)
    ) {
      throw new Error('Invalid secrets inventory envelope');
    }
    const data = body.data as { integration_configured?: unknown; secrets?: unknown };
    if (!data || !Array.isArray(data.secrets)) {
      throw new Error('Invalid secrets array');
    }
    return {
      status: 200,
      integration_configured: data.integration_configured === true,
      secrets: data.secrets as SecretRotationItem[],
      message: '',
    };
  } catch {
    return {
      status: 503,
      integration_configured: false,
      secrets: [],
      message: 'Layanan rotasi secret sementara tidak tersedia. Silakan coba lagi.',
    };
  }
}
