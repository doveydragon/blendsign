/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  experimental: {
    serverComponentsExternalPackages: ["@prisma/client"],
  },
};

if (process.env.BLA_RELEASE === '1') {
  const previous = nextConfig.webpack
  nextConfig.productionBrowserSourceMaps = false
  nextConfig.webpack = (config, context) => {
    const result = previous ? previous(config, context) : config
    if (!context.dev && !context.isServer) {
      const ProtectRoutes = require('./protection/routes.cjs')
      result.optimization.realContentHash = true
      result.plugins.push(new ProtectRoutes())
    }
    return result
  }
}

module.exports = nextConfig;
