import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  staticPageGenerationTimeout: 180,
  // The PYQ dataset (data/*.json, generated before build — see vercel.json)
  // is read from disk at request time via a computed path, so Next's file
  // tracing cannot always detect it. Include it explicitly in the
  // serverless bundles for the routes that need it, otherwise the deployed
  // functions crash with ENOENT.
  outputFileTracingIncludes: {
    "/api/questions": ["./data/*.json"],
    "/pyqs": ["./data/*.json"],
    // db/generated-blogs.json is read from disk by lib/blog-store at
    // request time; the student guides are statically imported instead.
    "/blog": ["./db/*.json"],
    "/blog/[slug]": ["./db/*.json"],
    "/sitemap.xml": ["./db/*.json"],
  },
  experimental: {
    cpus: 4,
  },
};

export default nextConfig;
