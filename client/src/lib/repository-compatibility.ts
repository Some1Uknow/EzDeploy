export type RepositoryCompatibilityStatus =
  | "compatible"
  | "configuration-required"
  | "unsupported";

export interface RepositoryCompatibility {
  status: RepositoryCompatibilityStatus;
  label: string;
  framework: string;
  message: string;
  outputDirectory: string | null;
}

interface PackageManifest {
  scripts?: Record<string, unknown>;
  dependencies?: Record<string, unknown>;
  devDependencies?: Record<string, unknown>;
  workspaces?: unknown;
}

function result(
  status: RepositoryCompatibilityStatus,
  label: string,
  framework: string,
  message: string,
  outputDirectory: string | null = null
): RepositoryCompatibility {
  return { status, label, framework, message, outputDirectory };
}

export function classifyRepositoryManifest(
  manifest: unknown,
  nextConfig: string | null = null
): RepositoryCompatibility {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    return result(
      "unsupported",
      "Unsupported",
      "Not an npm app",
      "No valid package.json was found at the repository root."
    );
  }

  const packageJson = manifest as PackageManifest;
  const buildScript = packageJson.scripts?.build;
  if (typeof buildScript !== "string" || !buildScript.trim()) {
    return result(
      "unsupported",
      "Unsupported",
      "No build script",
      "Add an npm build script that produces a static site before deploying."
    );
  }

  const dependencies = new Set([
    ...Object.keys(packageJson.dependencies || {}),
    ...Object.keys(packageJson.devDependencies || {}),
  ]);

  if (dependencies.has("next")) {
    const hasStaticExport =
      /\bnext\s+export\b/.test(buildScript) ||
      /\boutput\s*:\s*["'`]export["'`]/.test(nextConfig || "");
    if (hasStaticExport) {
      return result(
        "compatible",
        "Ready",
        "Next.js static export",
        "Static export is enabled and will produce the out directory.",
        "out"
      );
    }
    return result(
      "configuration-required",
      "Static export required",
      "Next.js",
      "Add output: \"export\" to next.config and remove server-only features.",
      "out"
    );
  }

  if (packageJson.workspaces) {
    return result(
      "configuration-required",
      "App selection required",
      "Monorepo",
      "EzDeploy cannot choose a workspace yet. Use a repository with one app at its root."
    );
  }

  if (dependencies.has("vite")) {
    return result(
      "compatible",
      "Ready",
      "Vite",
      "The build script should produce the supported dist directory.",
      "dist"
    );
  }
  if (dependencies.has("react-scripts")) {
    return result(
      "compatible",
      "Ready",
      "Create React App",
      "The build script should produce the supported build directory.",
      "build"
    );
  }
  if (dependencies.has("gatsby")) {
    return result(
      "compatible",
      "Ready",
      "Gatsby",
      "The build script should produce the supported public directory.",
      "public"
    );
  }
  if (dependencies.has("astro") && !dependencies.has("@astrojs/node")) {
    return result(
      "compatible",
      "Ready",
      "Astro static site",
      "The build script should produce the supported dist directory.",
      "dist"
    );
  }
  if (dependencies.has("@sveltejs/adapter-static")) {
    return result(
      "compatible",
      "Ready",
      "SvelteKit static adapter",
      "The static adapter should produce the supported build directory.",
      "build"
    );
  }
  if (dependencies.has("@sveltejs/kit") || dependencies.has("nuxt")) {
    return result(
      "configuration-required",
      "Static adapter required",
      dependencies.has("nuxt") ? "Nuxt" : "SvelteKit",
      "Configure a static-site adapter and output to dist, build, out, or public."
    );
  }
  if (
    dependencies.has("@angular/cli") ||
    dependencies.has("parcel") ||
    dependencies.has("parcel-bundler")
  ) {
    return result(
      "compatible",
      "Ready",
      dependencies.has("@angular/cli") ? "Angular" : "Parcel",
      "The build script should produce a supported static output directory.",
      "dist"
    );
  }

  return result(
    "configuration-required",
    "Output check required",
    dependencies.has("react") ? "Custom React build" : "Custom npm build",
    "Confirm that npm run build writes static files to dist, build, out, or public."
  );
}
