import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone build for the Cloud Run container (see Dockerfile).
  output: "standalone",

  // Cloud Run's default *.run.app domain sits behind Google's edge cache,
  // which honors Cache-Control. Next.js defaults static-looking pages (our
  // dashboard/course pages are client-rendered, so they qualify) to
  // `s-maxage=31536000` — a full year — expecting the host to purge the
  // edge on deploy. Cloud Run doesn't do that, so a new release could sit
  // behind a year-old cached HTML shell for some visitors until this was
  // caught (course page showed an already-removed study timer widget and
  // a since-replaced progress bar layout). Force every page response to
  // no-store; hashed /_next/static/* build assets are untouched by this
  // pattern and keep Next's own long-lived immutable caching, which is
  // safe since their filename changes on every build.
  async headers() {
    return [
      {
        source: "/((?!_next/static|_next/image|favicon.ico).*)",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
};

export default nextConfig;
