import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  serverExternalPackages: [
    "@stafyniaksacha/facturx",
    "libxml2-wasm",
    "saxon-js",
  ],
};

export default nextConfig;
