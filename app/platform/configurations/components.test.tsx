// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ConfigurationEditor } from './ConfigurationEditor';
import { SecretRotationPanel } from './SecretRotationPanel';

afterEach(cleanup);

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('./actions', () => ({
  createConfigurationVersion: vi.fn(async () => ({ status: 0, message: '' })),
  rollbackConfigurationVersion: vi.fn(async () => ({ status: 0, message: '' })),
  rotateSecretAction: vi.fn(async () => ({ status: 0, message: '' })),
  rollbackSecretAction: vi.fn(async () => ({ status: 0, message: '' })),
}));

describe('platform configurations UI components', () => {
  it('renders partial rollout status, replica counts, and recovery alert without claiming applied', () => {
    render(
      <ul>
        <ConfigurationEditor
          environment="production"
          item={{
            definition: {
              application: 'api-gateway',
              owner: 'api-gateway',
              key: 'RATE_LIMIT_REQUESTS',
              type: 'integer',
              required: false,
              default: '60',
              description: 'Batas request global.',
              sensitive: false,
              validation: 'positive integer',
              application_method: 'restart',
              bootstrap_only: false,
              apply_mode: 'restart-required',
            },
            environment: 'production',
            status: 'partial',
            rollout_status: 'partial',
            latest_version: 4,
            desired_version: 4,
            applied_version: 3,
            value: 120,
            deployments: [
              { name: 'kel-gateway', strategy: 'RollingUpdate', status: 'partial', replicas: { desired: 2, updated: 2, ready: 1 } },
            ],
          }}
        />
      </ul>
    );

    expect(screen.getByText('restart-required', { selector: 'span' })).toBeTruthy();
    expect(screen.getByText('partial', { selector: 'span' })).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toContain('Jangan anggap versi baru aktif');
    expect(screen.getByText(/Ready 1\/2/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Rollback ke v3' })).toBeTruthy();
  });

  it('renders write-only password secret input with autoComplete off and zero plaintext display', () => {
    render(
      <SecretRotationPanel
        environment="production"
        integrationConfigured={false}
        secrets={[
          {
            definition: {
              key: 'jwt-secret',
              group: 'shared',
              dual_key_supported: true,
              consumers: ['kel-identity', 'kel-gateway'],
              description: 'Kunci JWT HS256.',
            },
            environment: 'production',
            gcp_secret_name: 'production-jwt-secret',
            status: 'pending',
            desired_secret_version: '7',
            applied_secret_version: '6',
            previous_secret_version: '6',
            latest_rotation_id: 1,
            reason: 'rotasi',
            deployments: [{ name: 'kel-gateway', status: 'pending' }],
            history: [],
          },
        ]}
      />
    );

    const passwordInput = screen.getByLabelText('Nilai secret baru (write-only)') as HTMLInputElement;
    expect(passwordInput.type).toBe('password');
    expect(passwordInput.getAttribute('autocomplete')).toBe('off');
    expect(screen.getByText('dual-key')).toBeTruthy();
    expect(screen.getByText(/Belum dikonfigurasi \(fail-closed\)/)).toBeTruthy();
  });
});
