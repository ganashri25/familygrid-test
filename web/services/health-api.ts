export type ServiceStatus = 'UP' | 'DOWN';

export interface HealthStatus {
  status: ServiceStatus;
  database: ServiceStatus;
}

const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8082';
const requestTimeoutMs = 5000;

export async function checkHealth(): Promise<HealthStatus> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), requestTimeoutMs);

  try {
    const response = await fetch(`${apiBaseUrl.replace(/\/+$/, '')}/api/health`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok && response.status !== 503) {
      throw new Error(`Health endpoint returned HTTP ${response.status}.`);
    }

    const payload: unknown = await response.json();
    if (
      typeof payload !== 'object' ||
      payload === null ||
      !('status' in payload) ||
      (payload.status !== 'UP' && payload.status !== 'DOWN') ||
      !('database' in payload) ||
      (payload.database !== 'UP' && payload.database !== 'DOWN')
    ) {
      throw new Error('Health endpoint returned an invalid response.');
    }

    return { status: payload.status, database: payload.database };
  } finally {
    clearTimeout(timeout);
  }
}
