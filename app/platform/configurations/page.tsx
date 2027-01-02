import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ALLOWED_CONFIG_ENVIRONMENTS,
  normalizeConfigEnvironment,
  readPlatformConfigurations,
  readPlatformSecrets,
  type ConfigurationItem,
} from '@/lib/platform-configurations';
import { PlatformHeader } from '../_components/PlatformHeader';
import { ConfigurationEditor } from './ConfigurationEditor';
import { SecretRotationPanel } from './SecretRotationPanel';

export const dynamic = 'force-dynamic';

export default async function PlatformConfigurationsPage({
  searchParams,
}: {
  searchParams: Promise<{ env?: string }>;
}) {
  const query = await searchParams;
  const environment = normalizeConfigEnvironment(query.env);
  const [configs, secrets] = await Promise.all([
    readPlatformConfigurations(environment),
    readPlatformSecrets(environment),
  ]);

  if (configs.status === 401 || secrets.status === 401) {
    redirect('/platform/login');
  }

  const grouped = new Map<string, ConfigurationItem[]>();
  for (const item of configs.configurations) {
    const app = item.definition.application;
    const list = grouped.get(app) ?? [];
    list.push(item);
    grouped.set(app, list);
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 p-6 [color-scheme:light]">
      <PlatformHeader />
      <div className="space-y-2">
        <Link href="/platform" className="text-sm underline">
          Platform admin
        </Link>
        <h1 className="text-2xl font-semibold">Konfigurasi &amp; Rotasi Secret</h1>
        <p className="text-sm text-slate-600">
          Kelola konfigurasi operasional non-secret (Web, Gateway, Identity, Academic, Billing, Chat) serta rotasi secret sekali pakai via GCP Secret Manager dan GKE Secrets Store CSI.
        </p>
        <nav aria-label="Pilih environment" className="flex flex-wrap gap-2 pt-2">
          {ALLOWED_CONFIG_ENVIRONMENTS.map((env) => (
            <Link
              key={env}
              href={`/platform/configurations?env=${env}`}
              className={`rounded border px-3 py-1 text-xs font-medium ${
                env === environment
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {env}
            </Link>
          ))}
        </nav>
      </div>

      {configs.status !== 200 ? (
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          {configs.message}
        </p>
      ) : (
        <div className="space-y-6">
          {[...grouped.entries()].map(([app, items]) => (
            <section key={app} aria-labelledby={`service-${app}`} className="space-y-3">
              <h2 id={`service-${app}`} className="text-lg font-semibold capitalize">
                {app}
              </h2>
              <ul className="space-y-3">
                {items.map((item) => (
                  <ConfigurationEditor
                    key={`${app}:${item.definition.key}`}
                    item={item}
                    environment={environment}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {secrets.status !== 200 ? (
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          {secrets.message}
        </p>
      ) : (
        <SecretRotationPanel
          secrets={secrets.secrets}
          environment={environment}
          integrationConfigured={secrets.integration_configured}
        />
      )}
    </main>
  );
}
