const webpack = require('webpack');

module.exports = {
  webpack: (config) => {
    config.plugins.push(
      new webpack.DefinePlugin({
        PC: JSON.stringify('pc')
      })
    );
    return config;
  },
  // Enable SCSS support
  sassOptions: {
    includePaths: ['./styles'],
  },
  // Image optimization
  images: {
    domains: [],
    formats: ['image/webp', 'image/avif'],
  },
  // Experimental features
  experimental: {
    esmExternals: false,
  },
};