/** @type {import('next').NextConfig} */
const nextConfig = {
  // Printed QR codes point at /1 to /10. Temporary redirects, so the target can change later.
  async redirects() {
    return Array.from({ length: 10 }, (_, i) => ({ source: `/${i + 1}`, destination: `/book/${i + 1}`, permanent: false }));
  },
};
export default nextConfig;
