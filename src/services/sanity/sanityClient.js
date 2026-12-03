import { createClient } from "@sanity/client";

// Sanity project IDs are public client configuration. Keep the production
// project usable in CI builds that don't receive the local Vite env file.
const projectId = import.meta.env.VITE_PROJECT_ID || "td1fiap6";

export const client = createClient({
  projectId,
  dataset: "production",
  useCdn: true,
  apiVersion: "2023-05-03",
});
