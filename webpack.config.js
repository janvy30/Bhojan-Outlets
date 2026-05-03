const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');

require('dotenv').config();

const appDirectory = path.resolve(__dirname);
const appSources = [
  path.join(appDirectory, 'App.tsx'),
  path.join(appDirectory, 'index.js'),
  path.join(appDirectory, 'web'),
  path.join(appDirectory, 'src'),
  path.join(appDirectory, 'app'),
];

const transpileModules = [
  '@react-native',
  '@react-native-community',
  '@react-navigation',
  'react-native-gesture-handler',
  'react-native-image-picker',
  'react-native-linear-gradient',
  'react-native-screens',
  'react-native-safe-area-context',
  'react-native-vector-icons',
  'react-native-document-picker',
  '@react-native-picker',
  '@react-native-async-storage',
];

const transpileModuleRegex = new RegExp(
  `[\\\\/]node_modules[\\\\/](?:${transpileModules
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')})[\\\\/]`
);

module.exports = (_, argv = {}) => {
  const isProduction = argv.mode === 'production';

  return {
    mode: isProduction ? 'production' : 'development',
    target: 'web',
    entry: path.join(appDirectory, 'web', 'index.js'),
    output: {
      filename: 'bundle.web.js',
      path: path.join(appDirectory, 'dist'),
      publicPath: '/',
    },
    resolve: {
      extensions: [
        '.web.mjs',
        '.web.js',
        '.web.jsx',
        '.web.ts',
        '.web.tsx',
        '.mjs',
        '.js',
        '.jsx',
        '.ts',
        '.tsx',
        '.json',
      ],
      alias: {
        'react-native$': 'react-native-web',
        '@react-native-community/datetimepicker$': path.resolve(
          appDirectory,
          'src/compat/react-native-datetimepicker.web.tsx'
        ),
        'react-native-document-picker$': path.resolve(
          appDirectory,
          'src/compat/react-native-document-picker.web.ts'
        ),
        'react-native-image-picker$': path.resolve(
          appDirectory,
          'src/compat/react-native-image-picker.web.ts'
        ),
        'react-native-linear-gradient$': path.resolve(
          appDirectory,
          'src/compat/react-native-linear-gradient.web.tsx'
        ),
        'react-native-vector-icons/Ionicons$': path.resolve(
          appDirectory,
          'src/compat/react-native-vector-icons/Ionicons.web.tsx'
        ),
        'react-native-vector-icons/MaterialIcons$': path.resolve(
          appDirectory,
          'src/compat/react-native-vector-icons/MaterialIcons.web.tsx'
        ),
        'react-native-vector-icons/Feather$': path.resolve(
          appDirectory,
          'src/compat/react-native-vector-icons/Feather.web.tsx'
        ),
        '@': path.resolve(appDirectory, 'src'),
      },
      mainFields: ['browser', 'module', 'main'],
      conditionNames: ['browser', 'import', 'require', 'default'],
      fallback: {
        process: require.resolve('process/browser'),
      },
    },
    module: {
      rules: [
        {
          test: /\.m?js$/,
          resolve: {
            fullySpecified: false,
          },
        },
        {
          test: /\.[jt]sx?$/,
          include: (filePath) =>
            appSources.some((sourcePath) => filePath.startsWith(sourcePath)),
          use: {
            loader: 'babel-loader',
            options: {
              cacheDirectory: true,
              babelrc: false,
              configFile: false,
              sourceType: 'unambiguous',
              presets: [
                [
                  '@babel/preset-env',
                  {
                    modules: false,
                    bugfixes: true,
                    targets: {
                      browsers: ['defaults'],
                    },
                  },
                ],
                [
                  '@babel/preset-react',
                  {
                    runtime: 'automatic',
                  },
                ],
                [
                  '@babel/preset-typescript',
                  {
                    allExtensions: true,
                    isTSX: true,
                  },
                ],
              ],
            },
          },
        },
        {
          test: /\.[jt]sx?$/,
          include: (filePath) => transpileModuleRegex.test(filePath),
          use: {
            loader: 'babel-loader',
            options: {
              cacheDirectory: true,
              babelrc: false,
              configFile: false,
              sourceType: 'unambiguous',
              presets: [
                [
                  '@babel/preset-react',
                  {
                    runtime: 'automatic',
                  },
                ],
                [
                  '@babel/preset-typescript',
                  {
                    allExtensions: true,
                    isTSX: true,
                  },
                ],
                [
                  '@babel/preset-env',
                  {
                    modules: false,
                    bugfixes: true,
                    targets: {
                      browsers: ['defaults'],
                    },
                  },
                ],
              ],
              plugins: ['@babel/plugin-transform-flow-strip-types'],
            },
          },
        },
        {
          test: /\.(png|jpe?g|gif|webp|svg)$/i,
          type: 'asset/resource',
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: path.join(appDirectory, 'web', 'index.html'),
      }),
      new webpack.DefinePlugin({
        __DEV__: JSON.stringify(!isProduction),
        'process.env.NODE_ENV': JSON.stringify(
          isProduction ? 'production' : 'development'
        ),
        'process.env.API_BASE_URL': JSON.stringify(process.env.API_BASE_URL ?? ''),
      }),
      new webpack.ProvidePlugin({
        process: 'process/browser',
      }),
    ],
    ignoreWarnings: [
      {
        module: /react-native-worklets[\\/]lib[\\/]module[\\/]initializers\.js$/,
        message:
          /Critical dependency: require function is used in a way in which dependencies cannot be statically extracted/,
      },
    ],
    devServer: {
      port: 3000,
      hot: true,
      historyApiFallback: true,
      devMiddleware: {
        publicPath: '/',
      },
      client: {
        overlay: {
          errors: true,
          warnings: false,
        },
      },
    },
    performance: {
      hints: false,
    },
    stats: 'errors-warnings',
  };
};
 
