const webpack = require('webpack');
const path = require('path');

module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      const processBrowserPath = require.resolve("process/browser.js");
      
      webpackConfig.resolve.fallback = {
        ...webpackConfig.resolve.fallback,
        "http": require.resolve("stream-http"),
        "https": require.resolve("https-browserify"),
        "stream": require.resolve("stream-browserify"),
        "util": require.resolve("util/"),
        "url": require.resolve("url/"),
        "assert": require.resolve("assert/"),
        "zlib": require.resolve("browserify-zlib"),
        "http2": false,
      };
      
      webpackConfig.resolve.alias = {
        ...webpackConfig.resolve.alias,
        "process/browser": processBrowserPath,
      };
      
      // Disable fullySpecified for node_modules to allow imports without extensions
      if (!webpackConfig.module) {
        webpackConfig.module = {};
      }
      if (!webpackConfig.module.rules) {
        webpackConfig.module.rules = [];
      }
      
      // Find existing oneOf rule or create one
      const oneOfRule = webpackConfig.module.rules.find(
        (rule) => rule.oneOf
      );
      
      if (oneOfRule) {
        oneOfRule.oneOf.forEach((rule) => {
          if (rule.resolve) {
            rule.resolve.fullySpecified = false;
          } else {
            rule.resolve = { fullySpecified: false };
          }
        });
      } else {
        // Add a rule for node_modules
        webpackConfig.module.rules.push({
          test: /\.m?js$/,
          include: /node_modules/,
          resolve: {
            fullySpecified: false,
          },
        });
      }
      
      webpackConfig.plugins = [
        ...webpackConfig.plugins,
        new webpack.ProvidePlugin({
          process: processBrowserPath,
          Buffer: ['buffer', 'Buffer'],
        }),
        new webpack.NormalModuleReplacementPlugin(
          /^process\/browser$/,
          processBrowserPath
        ),
      ];

      return webpackConfig;
    },
  },
};

