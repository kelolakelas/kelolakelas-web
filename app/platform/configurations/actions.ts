'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { callerMatchesScope } from '@/lib/creator-requests';
import { getGatewayBaseUrl } from '@/lib/gateway';
import { ALLOWED_CONFIG_ENVIRONMENTS } from '@/lib/platform-configurations';

export type ConfigActionState = {
  status: number;
  message: string;
};

function isValidEnv(value: unknown): value is string {
  return typeof value === 'string' && (ALLOWED_CONFIG_ENVIRONMENTS as readonly string[]).includes(value);
}

function isSafeSegment(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value);
}

function parseTypedValue(type: string, raw: string): { ok: true; value: string | number | boolean } | { ok: false; message: string } {
  if (type === 'boolean') {
    if (raw === 'true') return { ok: true, value: true };
    if (raw === 'false') return { ok: true, value: false };
    return { ok: false, message: 'Nilai boolean harus berupa true atau false.' };
  }
  if (type === 'integer') {
    if (!/^-?\d+$/.test(raw.trim())) {
      return { ok: false, message: 'Nilai harus berupa bilangan bulat yang valid.' };
    }
    const parsed = Number(raw.trim());
    if (!Number.isSafeInteger(parsed)) {
      return { ok: false, message: 'Bilangan bulat berada di luar rentang aman.' };
    }
    return { ok: true, value: parsed };
  }
  if (type === 'url') {
    const trimmed = raw.trim();
    if (trimmed === '') return { ok: true, value: '' };
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return { ok: false, message: 'URL harus menggunakan skema http:// atau https://.' };
      }
      if (parsed.username || parsed.password) {
        return { ok: false, message: 'URL tidak boleh mengandung kredensial pengguna.' };
      }
      return { ok: true, value: trimmed };
    } catch {
      return { ok: false, message: 'Format URL tidak valid.' };
    }
  }
  if (!raw.trim()) {
    return { ok: false, message: 'Nilai konfigurasi tidak boleh kosong.' };
  }
  return { ok: true, value: raw };
}

function mapConfigError(status: number, fallback: string): string {
  if (status === 401) return 'Sesi berakhir. Silakan login kembali.';
  if (status === 403) return 'Akses ditolak. Otorisasi Platform Admin dengan 2FA diperlukan.';
  if (status === 409) {
    return 'Konflik versi konfigurasi (409). Admin lain telah mengubah nilai ini. Muat ulang inventaris lalu coba lagi.';
  }
  if (status === 404) return 'Konfigurasi atau versi yang diminta tidak ditemukan.';
  if (status === 503) return 'Integrasi atau layanan konfigurasi belum tersedia.';
  return fallback;
}

async function requirePlatformToken(): Promise<{ token: string } | ConfigActionState> {
  const token = (await cookies()).get(process.env.AUTH_COOKIE_NAME || 'auth_token')?.value;
  if (!token) {
    return { status: 401, message: 'Sesi berakhir. Silakan login kembali.' };
  }
  if (!callerMatchesScope(token, true)) {
    return { status: 403, message: 'Akses ditolak. Otorisasi Platform Admin dengan 2FA diperlukan.' };
  }
  return { token };
}

export async function createConfigurationVersion(
  _previous: ConfigActionState,
  form: FormData
): Promise<ConfigActionState> {
  const auth = await requirePlatformToken();
  if (!('token' in auth)) return auth;

  const env = form.get('environment');
  const application = form.get('application');
  const key = form.get('key');
  const type = form.get('type');
  const applyMode = form.get('apply_mode');
  const confirmed = form.get('confirmed');
  const expectedRaw = form.get('expected_version');
  const rawValue = form.get('value');
  const rawReason = form.get('reason');

  if (!isValidEnv(env) || !isSafeSegment(application) || !isSafeSegment(key) || typeof type !== 'string') {
    return { status: 400, message: 'Parameter konfigurasi tidak valid.' };
  }
  const expectedVersion = Number(expectedRaw);
  if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 0) {
    return { status: 400, message: 'Versi acuan tidak valid. Muat ulang halaman.' };
  }
  const reason = typeof rawReason === 'string' ? rawReason.trim() : '';
  if (!reason || reason.length > 500) {
    return { status: 400, message: 'Alasan perubahan wajib diisi (maksimal 500 karakter).' };
  }
  if (applyMode === 'restart-required' && confirmed !== 'true') {
    return {
      status: 400,
      message: 'Perubahan ini memerlukan restart Deployment GKE. Centang konfirmasi eksplisit terlebih dahulu.',
    };
  }
  const parsed = parseTypedValue(type, typeof rawValue === 'string' ? rawValue : '');
  if (!parsed.ok) {
    return { status: 400, message: parsed.message };
  }

  try {
    const response = await fetch(
      `${getGatewayBaseUrl()}/api/v1/platform/configurations/${encodeURIComponent(application)}/${encodeURIComponent(key)}/versions`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${auth.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          environment: env,
          expected_version: expectedVersion,
          value: parsed.value,
          reason,
        }),
        cache: 'no-store',
      }
    );
    if (response.ok) {
      revalidatePath('/platform/configurations');
      return {
        status: 201,
        message: 'Versi baru berhasil dicatat dan berstatus menunggu rollout (pending).',
      };
    }
    let detail = 'Validasi konfigurasi ditolak oleh server.';
    if (response.status === 400) {
      try {
        const body = (await response.json()) as { message?: unknown };
        if (typeof body?.message === 'string' && body.message.trim()) {
          detail = `Validasi ditolak: ${body.message}`;
        }
      } catch {
        // Keep generic message
      }
    }
    return { status: response.status, message: mapConfigError(response.status, detail) };
  } catch {
    return {
      status: 503,
      message: 'Gagal menghubungi control plane konfigurasi. Periksa status sebelum mencoba ulang.',
    };
  }
}

export async function rollbackConfigurationVersion(
  _previous: ConfigActionState,
  form: FormData
): Promise<ConfigActionState> {
  const auth = await requirePlatformToken();
  if (!('token' in auth)) return auth;

  const env = form.get('environment');
  const application = form.get('application');
  const key = form.get('key');
  const expectedVersion = Number(form.get('expected_version'));
  const explicitRowId = form.get('rollback_version_id');
  const targetLogicalVersion = Number(form.get('target_version'));
  const rawReason = form.get('reason');
  const reason = typeof rawReason === 'string' ? rawReason.trim() : '';

  if (
    !isValidEnv(env) ||
    !isSafeSegment(application) ||
    !isSafeSegment(key) ||
    !Number.isSafeInteger(expectedVersion) ||
    expectedVersion < 0 ||
    !reason ||
    reason.length > 500
  ) {
    return { status: 400, message: 'Parameter rollback atau alasan tidak valid.' };
  }

  let rollbackVersionId = 0;
  if (typeof explicitRowId === 'string' && explicitRowId.trim()) {
    const parsed = Number(explicitRowId);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
      return { status: 400, message: 'ID versi rollback tidak valid.' };
    }
    rollbackVersionId = parsed;
  } else {
    try {
      const historyRes = await fetch(
        `${getGatewayBaseUrl()}/api/v1/platform/configurations/${encodeURIComponent(application)}/${encodeURIComponent(key)}/history?environment=${encodeURIComponent(env)}`,
        {
          headers: { Authorization: `Bearer ${auth.token}` },
          cache: 'no-store',
        }
      );
      if (!historyRes.ok) {
        return {
          status: historyRes.status,
          message: mapConfigError(historyRes.status, 'Gagal membaca riwayat versi untuk rollback.'),
        };
      }
      const historyBody = (await historyRes.json()) as {
        data?: {
          versions?: Array<{ id?: unknown; version?: unknown }>;
          reports?: Array<{ version_id?: unknown; status?: unknown }>;
        };
      };
      const appliedReport = historyBody.data?.reports?.find(
        (report) => report.status === 'applied' && typeof report.version_id === 'number'
      );
      if (appliedReport && typeof appliedReport.version_id === 'number') {
        rollbackVersionId = appliedReport.version_id;
      } else if (Number.isSafeInteger(targetLogicalVersion) && targetLogicalVersion > 0) {
        const matched = historyBody.data?.versions?.find(
          (row) => row.version === targetLogicalVersion && typeof row.id === 'number'
        );
        if (matched && typeof matched.id === 'number') {
          rollbackVersionId = matched.id;
        }
      }
    } catch {
      return {
        status: 503,
        message: 'Gagal menghubungi control plane konfigurasi saat memuat riwayat rollback.',
      };
    }
  }

  if (!Number.isSafeInteger(rollbackVersionId) || rollbackVersionId < 1) {
    return {
      status: 400,
      message: 'Versi stabil terakhir (last-known-good) tidak ditemukan untuk rollback.',
    };
  }

  try {
    const response = await fetch(
      `${getGatewayBaseUrl()}/api/v1/platform/configurations/${encodeURIComponent(application)}/${encodeURIComponent(key)}/versions`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${auth.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          environment: env,
          expected_version: expectedVersion,
          rollback_version_id: rollbackVersionId,
          reason,
        }),
        cache: 'no-store',
      }
    );
    if (response.ok) {
      revalidatePath('/platform/configurations');
      return {
        status: 201,
        message: 'Permintaan rollback berhasil dicatat dan menunggu penerapan di GKE.',
      };
    }
    return {
      status: response.status,
      message: mapConfigError(response.status, 'Rollback konfigurasi gagal dicatat.'),
    };
  } catch {
    return {
      status: 503,
      message: 'Gagal menghubungi control plane konfigurasi saat rollback.',
    };
  }
}

export async function rotateSecretAction(
  _previous: ConfigActionState,
  form: FormData
): Promise<ConfigActionState> {
  const auth = await requirePlatformToken();
  if (!('token' in auth)) return auth;

  const env = form.get('environment');
  const secretKey = form.get('secret_key');
  const rawReason = form.get('reason');
  const rawSecret = form.get('secret_value');

  // Read-once validation; never return, echo, or log rawSecret.
  const reason = typeof rawReason === 'string' ? rawReason.trim() : '';
  const secretValue = typeof rawSecret === 'string' ? rawSecret : '';

  if (!isValidEnv(env) || !isSafeSegment(secretKey)) {
    return { status: 400, message: 'Target secret atau environment tidak valid.' };
  }
  if (!reason || reason.length > 500) {
    return { status: 400, message: 'Alasan rotasi secret wajib diisi (maksimal 500 karakter).' };
  }
  if (!secretValue) {
    return { status: 400, message: 'Nilai secret baru wajib diisi.' };
  }
  if (secretValue.endsWith('\n') || secretValue.endsWith('\r')) {
    return {
      status: 400,
      message: 'Nilai secret tidak boleh diakhiri newline (\\n atau \\r).',
    };
  }
  if (new TextEncoder().encode(secretValue).length > 16384) {
    return { status: 400, message: 'Ukuran nilai secret melebihi batas 16 KB.' };
  }

  try {
    const response = await fetch(
      `${getGatewayBaseUrl()}/api/v1/platform/secrets/${encodeURIComponent(secretKey)}/rotations`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${auth.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          environment: env,
          reason,
          secret_value: secretValue,
        }),
        cache: 'no-store',
      }
    );
    if (response.ok) {
      let versionText = '';
      try {
        const body = (await response.json()) as {
          data?: { target_secret_version?: unknown };
        };
        if (typeof body?.data?.target_secret_version === 'string') {
          versionText = ` (versi ${body.data.target_secret_version})`;
        }
      } catch {
        // Ignore parse error; never leak secret
      }
      revalidatePath('/platform/configurations');
      return {
        status: 201,
        message: `Versi secret baru berhasil ditambahkan ke GCP Secret Manager${versionText} dan berstatus pending rollout GKE.`,
      };
    }
    if (response.status === 503) {
      return {
        status: 503,
        message:
          'Integrasi GCP Secret Manager belum dikonfigurasi pada environment ini. Rotasi ditolak tanpa perubahan.',
      };
    }
    return {
      status: response.status,
      message: mapConfigError(response.status, 'Rotasi secret ditolak. Periksa input lalu coba lagi.'),
    };
  } catch {
    return {
      status: 503,
      message: 'Gagal menghubungi layanan rotasi secret. Periksa status di dashboard sebelum mencoba ulang.',
    };
  }
}

export async function rollbackSecretAction(
  _previous: ConfigActionState,
  form: FormData
): Promise<ConfigActionState> {
  const auth = await requirePlatformToken();
  if (!('token' in auth)) return auth;

  const env = form.get('environment');
  const secretKey = form.get('secret_key');
  const rawReason = form.get('reason');
  const reason = typeof rawReason === 'string' ? rawReason.trim() : '';

  if (!isValidEnv(env) || !isSafeSegment(secretKey) || !reason || reason.length > 500) {
    return { status: 400, message: 'Parameter rollback secret atau alasan tidak valid.' };
  }

  try {
    const response = await fetch(
      `${getGatewayBaseUrl()}/api/v1/platform/secrets/${encodeURIComponent(secretKey)}/rollback`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${auth.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ environment: env, reason }),
        cache: 'no-store',
      }
    );
    if (response.ok) {
      revalidatePath('/platform/configurations');
      return {
        status: 200,
        message: 'Rollback secret berhasil dijalankan; versi sebelumnya kembali aktif setelah restart konsumen.',
      };
    }
    if (response.status === 503) {
      return {
        status: 503,
        message: 'Integrasi GCP Secret Manager belum dikonfigurasi pada environment ini.',
      };
    }
    return {
      status: response.status,
      message: mapConfigError(response.status, 'Rollback secret gagal dijalankan.'),
    };
  } catch {
    return {
      status: 503,
      message: 'Gagal menghubungi layanan rotasi secret saat rollback.',
    };
  }
}
