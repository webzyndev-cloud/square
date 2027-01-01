import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Generated cover artwork is read at runtime by serverless functions.
  outputFileTracingIncludes: {
    "/*": ["./src/assets/covers/**", "./src/img/**"],
  },
};

export default nextConfig;
