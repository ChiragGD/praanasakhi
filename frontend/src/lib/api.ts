export type HealthResponse = {
  status: string;
  service: string;
  database: string;
};

export async function getApiHealth(): Promise<HealthResponse> {
  const response = await fetch("/api/v1/health", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Backend returned ${response.status}`);
  }
  return response.json();
}
