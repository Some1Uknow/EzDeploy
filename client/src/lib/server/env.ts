import "server-only";

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required`);
  return value;
}

export const serverEnv = {
  get backendUrl() {
    return required("BACKEND_URL").replace(/\/$/, "");
  },
  get internalApiKey() {
    return required("INTERNAL_API_KEY");
  },
};
