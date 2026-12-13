import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets phones on the same Wi-Fi load the dev server (dev only; ignored in production).
  allowedDevOrigins: ["192.168.4.23", "192.168.4.26"],
};

export default nextConfig;
