import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // photos uploaded in /admin
      { protocol: "https", hostname: "lpulbdkiogtlfhgqsdvl.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
};

export default nextConfig;
