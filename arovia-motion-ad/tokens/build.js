/**
 * Style Dictionary Build Configuration
 * Transforms design-tokens.json into platform-specific formats
 *
 * Usage:
 *   npm install style-dictionary
 *   node tokens/build.js
 *
 * Outputs:
 *   - build/css/variables.css         # CSS custom properties
 *   - build/scss/_variables.scss      # SCSS variables
 *   - build/js/tokens.js              # ES Module JS object
 *   - build/json/tokens.json          # Cleaned JSON
 *   - build/tailwind/theme.js         # Tailwind config extension
 *   - build/figma/tokens.json         # Figma Tokens plugin format
 *   - build/ios/Colors.swift          # iOS SwiftUIColor
 *   - build/android/colors.xml        # Android color resources
 */

const StyleDictionary = require('style-dictionary').extend({
  source: ['design-tokens.json'],
  platforms: {
    // CSS Custom Properties
    css: {
      transformGroup: 'css',
      buildPath: 'build/css/',
      files: [{
        destination: 'variables.css',
        format: 'css/variables',
        options: {
          outputReferences: true
        }
      }]
    },

    // SCSS Variables
    scss: {
      transformGroup: 'scss',
      buildPath: 'build/scss/',
      files: [{
        destination: '_variables.scss',
        format: 'scss/variables',
        options: {
          outputReferences: true
        }
      }]
    },

    // JavaScript/TypeScript Module
    js: {
      transformGroup: 'js',
      buildPath: 'build/js/',
      files: [{
        destination: 'tokens.js',
        format: 'javascript/module',
        options: {
          outputReferences: true
        }
      }]
    },

    // JSON (cleaned, resolved references)
    json: {
      transformGroup: 'js',
      buildPath: 'build/json/',
      files: [{
        destination: 'tokens.json',
        format: 'json/nested',
        options: {
          outputReferences: true
        }
      }]
    },

    // Tailwind Config Extension
    tailwind: {
      transformGroup: 'js',
      buildPath: 'build/tailwind/',
      files: [{
        destination: 'theme.js',
        format: (dictionary) => {
          const tokens = dictionary.allTokens;
          const theme = {};

          // Colors
          theme.colors = {};
          Object.entries(tokens.color || {}).forEach(([category, values]) => {
            theme.colors[category] = {};
            Object.entries(values).forEach(([name, token]) => {
              theme.colors[category][name] = token.value;
            });
          });

          // Font Families
          theme.fontFamily = {};
          Object.entries(tokens.typography?.fontFamilies || {}).forEach(([name, token]) => {
            theme.fontFamily[name] = token.value.split(',').map(f => f.trim().replace(/['"]/g, ''));
          });

          // Font Sizes
          theme.fontSize = {};
          Object.entries(tokens.typography?.fontSizes || {}).forEach(([name, token]) => {
            const size = token.value;
            const lineHeight = tokens.typography.lineHeights?.normal?.value || 1.5;
            theme.fontSize[name] = [size, { lineHeight }];
          });

          // Spacing
          theme.spacing = {};
          Object.entries(tokens.spacing || {}).forEach(([name, token]) => {
            theme.spacing[name] = token.value;
          });

          // Border Radius
          theme.borderRadius = {};
          Object.entries(tokens.borderRadius || {}).forEach(([name, token]) => {
            theme.borderRadius[name] = token.value;
          });

          // Box Shadow
          theme.boxShadow = {};
          Object.entries(tokens.shadows || {}).forEach(([name, token]) => {
            theme.boxShadow[name] = token.value;
          });

          // Animation/Transition
          theme.transitionDuration = {};
          Object.entries(tokens.motion?.duration || {}).forEach(([name, token]) => {
            theme.transitionDuration[name] = token.value;
          });

          theme.transitionTimingFunction = {};
          Object.entries(tokens.motion?.easing || {}).forEach(([name, token]) => {
            theme.transitionTimingFunction[name] = token.value;
          });

          return `module.exports = ${JSON.stringify(theme, null, 2)};`;
        }
      }]
    },

    // Figma Tokens Plugin Format
    figma: {
      transformGroup: 'js',
      buildPath: 'build/figma/',
      files: [{
        destination: 'tokens.json',
        format: (dictionary) => {
          const figmaTokens = {
            "$schema": "https://figma.com/plugin/tokens/schema.json",
            "$version": "1.0",
            "$metadata": {
              "tokenSetOrder": []
            }
          };

          // Process each token group
          dictionary.allTokens.forEach(token => {
            const path = token.path || [];
            let current = figmaTokens;

            path.forEach((segment, i) => {
              if (i === path.length - 1) {
                // Last segment - this is the actual token
                current[segment] = {
                  $value: token.value,
                  $type: token.type || 'color',
                  $description: token.description || ''
                };
              } else {
                // Group
                if (!current[segment]) {
                  current[segment] = {};
                  figmaTokens.$metadata.tokenSetOrder.push(segment);
                }
                current = current[segment];
              }
            });
          });

          return JSON.stringify(figmaTokens, null, 2);
        }
      }]
    },

    // iOS Swift Colors
    ios: {
      transformGroup: 'js',
      buildPath: 'build/ios/',
      files: [{
        destination: 'Colors.swift',
        format: (dictionary) => {
          let output = `// Generated from design tokens - DO NOT EDIT MANUALLY\n`;
          output += `import SwiftUI\nimport UIKit\n\n`;
          output += `extension Color {\n`;

          const colors = dictionary.allTokens.filter(t => t.type === 'color');
          colors.forEach(token => {
            const name = token.path.join('.').replace(/[^a-zA-Z0-9]/g, '');
            const hex = token.value.replace('#', '');
            const r = parseInt(hex.slice(0, 2), 16);
            const g = parseInt(hex.slice(2, 4), 16);
            const b = parseInt(hex.slice(4, 6), 16);
            output += `    static let ${name} = Color(red: ${r}/255, green: ${g}/255, blue: ${b}/255)\n`;
            output += `    static let ${name}UI = UIColor(red: ${r}/255, green: ${g}/255, blue: ${b}/255, alpha: 1)\n`;
          });

          output += `}\n`;
          return output;
        }
      }]
    },

    // Android XML Colors
    android: {
      transformGroup: 'js',
      buildPath: 'build/android/',
      files: [{
        destination: 'colors.xml',
        format: (dictionary) => {
          let output = `<?xml version="1.0" encoding="utf-8"?>\n`;
          output += `<!-- Generated from design tokens - DO NOT EDIT MANUALLY -->\n`;
          output += `<resources>\n`;

          const colors = dictionary.allTokens.filter(t => t.type === 'color');
          colors.forEach(token => {
            const name = token.path.join('_').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
            output += `    <color name="${name}">${token.value}</color>\n`;
          });

          output += `</resources>\n`;
          return output;
        }
      }]
    }
  }
});

// Custom transforms
StyleDictionary.registerTransform({
  name: 'color/hex8',
  type: 'value',
  matcher: (token) => token.type === 'color',
  transformer: (token) => {
    let value = token.value;
    if (value.startsWith('rgba') || value.startsWith('rgb')) {
      // Convert rgba to hex8
      const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (match) {
        const r = parseInt(match[1]).toString(16).padStart(2, '0');
        const g = parseInt(match[2]).toString(16).padStart(2, '0');
        const b = parseInt(match[3]).toString(16).padStart(2, '0');
        const a = match[4] ? Math.round(parseFloat(match[4]) * 255).toString(16).padStart(2, '0') : 'ff';
        return `#${r}${g}${b}${a}`;
      }
    }
    return value;
  }
});

StyleDictionary.registerTransform({
  name: 'dimension/rem',
  type: 'value',
  matcher: (token) => token.type === 'dimension',
  transformer: (token) => {
    // Convert px to rem (assuming 16px base)
    if (typeof token.value === 'string' && token.value.endsWith('px')) {
      const px = parseFloat(token.value);
      return `${px / 16}rem`;
    }
    return token.value;
  }
});

// Build all platforms
console.log('Building design tokens for all platforms...\n');

const platforms = ['css', 'scss', 'js', 'json', 'tailwind', 'figma', 'ios', 'android'];

platforms.forEach(platform => {
  try {
    StyleDictionary.buildPlatform(platform);
    console.log(`✓ ${platform}`);
  } catch (e) {
    console.error(`✗ ${platform}: ${e.message}`);
  }
});

console.log('\nBuild complete! Output in tokens/build/');