#!/usr/bin/env node

/**
 * App Icon Generator and Replacer for React Native (Android & iOS)
 * 
 * Automatically generates all required Android launcher and iOS app icon sizes
 * from a single source image, applying safe-area padding for Android circle masks,
 * and updates the project directories.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROJECT_ROOT = path.resolve(__dirname, '..');

// Command line argument parsing
function parseArgs() {
  const args = process.argv.slice(2);
  let inputPath = null;
  let androidScale = 0.65; // 65% scale leaves ~17.5% padding so Android circle mask won't clip the icon
  let padColor = 'FFFFFF';
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--input=')) {
      inputPath = arg.split('=')[1];
    } else if (arg === '-i' || arg === '--input') {
      inputPath = args[i + 1];
      i++;
    } else if (arg.startsWith('--scale=')) {
      androidScale = parseFloat(arg.split('=')[1]);
    } else if (arg.startsWith('--padColor=')) {
      padColor = arg.split('=')[1].replace('#', '');
    }
  }
  return { inputPath, androidScale, padColor };
}

// Locate input source icon
function getSourceIconPath(customInput) {
  if (customInput) {
    const resolved = path.resolve(PROJECT_ROOT, customInput);
    if (fs.existsSync(resolved)) return resolved;
    throw new Error(`Specified input icon does not exist: ${customInput}`);
  }

  const candidates = [
    path.join(PROJECT_ROOT, 'AppIcon', 'icon.png'),
    path.join(PROJECT_ROOT, 'AppIcon', 'AppLogo.png'),
    path.join(PROJECT_ROOT, 'AppIcon', 'appLogoOne.jpeg'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error(
    `No source icon found! Please place a source image at AppIcon/icon.png or pass --input=<path>`
  );
}

// Resize image with optional padding using native sips command on macOS
function resizeAndPadImage(srcPath, destPath, targetSize, scaleFactor = 1.0, padColor = 'FFFFFF') {
  const destDir = path.dirname(destPath);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const cleanPadColor = padColor.replace('#', '');

  try {
    if (scaleFactor < 1.0) {
      const innerSize = Math.max(1, Math.round(targetSize * scaleFactor));
      // macOS native sips: resize image then pad to full targetSize x targetSize
      const cmd = `sips -z ${innerSize} ${innerSize} "${srcPath}" --padToHeightWidth ${targetSize} ${targetSize} --padColor ${cleanPadColor} --out "${destPath}"`;
      execSync(cmd, { stdio: 'pipe' });
    } else {
      const cmd = `sips -z ${targetSize} ${targetSize} "${srcPath}" --out "${destPath}"`;
      execSync(cmd, { stdio: 'pipe' });
    }
    return true;
  } catch (err) {
    try {
      if (scaleFactor < 1.0) {
        const innerSize = Math.max(1, Math.round(targetSize * scaleFactor));
        execSync(
          `convert "${srcPath}" -resize ${innerSize}x${innerSize} -background "#${cleanPadColor}" -gravity center -extent ${targetSize}x${targetSize} "${destPath}"`,
          { stdio: 'pipe' }
        );
      } else {
        execSync(`convert "${srcPath}" -resize ${targetSize}x${targetSize}! "${destPath}"`, {
          stdio: 'pipe',
        });
      }
      return true;
    } catch (fallbackErr) {
      throw new Error(
        `Failed to resize/pad image to ${targetSize}x${targetSize} for ${destPath}: ${err.message}`
      );
    }
  }
}

// -----------------------------------------------------------------------------
// Android App Icons Specification
// -----------------------------------------------------------------------------
const ANDROID_DENSITIES = [
  { dir: 'mipmap-mdpi', size: 48 },
  { dir: 'mipmap-hdpi', size: 72 },
  { dir: 'mipmap-xhdpi', size: 96 },
  { dir: 'mipmap-xxhdpi', size: 144 },
  { dir: 'mipmap-xxxhdpi', size: 192 },
];

const ANDROID_LAUNCHER_FILES = [
  'ic_launcher.png',
  'ic_launcher_round.png',
  'ic_launcher_foreground.png',
];

const ADAPTIVE_ICON_XML = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;

function generateAndroidIcons(sourceIcon, androidScale = 0.65, padColor = 'FFFFFF') {
  console.log(`\n🤖 Generating Android App Icons (safe-area scale: ${Math.round(androidScale * 100)}%)...`);

  const targetResDir = path.join(PROJECT_ROOT, 'android', 'app', 'src', 'main', 'res');
  const stagingResDir = path.join(PROJECT_ROOT, 'AppIcon', 'android');
  
  const targetDirs = [targetResDir, stagingResDir];

  let generatedCount = 0;

  targetDirs.forEach((resDir) => {
    // Generate launcher icons with safe-area padding for each density
    ANDROID_DENSITIES.forEach(({ dir, size }) => {
      const densityDir = path.join(resDir, dir);
      ANDROID_LAUNCHER_FILES.forEach((file) => {
        const destPath = path.join(densityDir, file);
        resizeAndPadImage(sourceIcon, destPath, size, androidScale, padColor);
        generatedCount++;
      });
    });

    // Generate web / playstore icon (512x512)
    const playstorePath = path.join(resDir, 'ic_launcher-web.png');
    resizeAndPadImage(sourceIcon, playstorePath, 512, androidScale, padColor);
    generatedCount++;

    // Ensure adaptive icon XML files in mipmap-anydpi-v26
    const anydpiDir = path.join(resDir, 'mipmap-anydpi-v26');
    if (!fs.existsSync(anydpiDir)) {
      fs.mkdirSync(anydpiDir, { recursive: true });
    }
    fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), ADAPTIVE_ICON_XML, 'utf-8');
    fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), ADAPTIVE_ICON_XML, 'utf-8');
  });

  console.log(`  ✓ Generated ${generatedCount} padded Android icon files across densities (mdpi to xxxhdpi)`);
  console.log(`  ✓ Updated launcher icons in android/app/src/main/res/`);
  console.log(`  ✓ Updated staging icons in AppIcon/android/`);
}

// -----------------------------------------------------------------------------
// iOS App Icons Specification
// -----------------------------------------------------------------------------
const IOS_ICON_SPECS = [
  { idiom: 'iphone', size: '20x20', scale: '2x', px: 40, filename: 'Icon-App-20x20@2x.png' },
  { idiom: 'iphone', size: '20x20', scale: '3x', px: 60, filename: 'Icon-App-20x20@3x.png' },
  { idiom: 'iphone', size: '29x29', scale: '1x', px: 29, filename: 'Icon-App-29x29@1x.png' },
  { idiom: 'iphone', size: '29x29', scale: '2x', px: 58, filename: 'Icon-App-29x29@2x.png' },
  { idiom: 'iphone', size: '29x29', scale: '3x', px: 87, filename: 'Icon-App-29x29@3x.png' },
  { idiom: 'iphone', size: '40x40', scale: '2x', px: 80, filename: 'Icon-App-40x40@2x.png' },
  { idiom: 'iphone', size: '40x40', scale: '3x', px: 120, filename: 'Icon-App-40x40@3x.png' },
  { idiom: 'iphone', size: '60x60', scale: '2x', px: 120, filename: 'Icon-App-60x60@2x.png' },
  { idiom: 'iphone', size: '60x60', scale: '3x', px: 180, filename: 'Icon-App-60x60@3x.png' },
  { idiom: 'iphone', size: '76x76', scale: '2x', px: 152, filename: 'Icon-App-76x76@2x.png' },
  { idiom: 'ipad', size: '20x20', scale: '1x', px: 20, filename: 'Icon-App-20x20@1x.png' },
  { idiom: 'ipad', size: '20x20', scale: '2x', px: 40, filename: 'Icon-App-20x20@2x.png' },
  { idiom: 'ipad', size: '29x29', scale: '1x', px: 29, filename: 'Icon-App-29x29@1x.png' },
  { idiom: 'ipad', size: '29x29', scale: '2x', px: 58, filename: 'Icon-App-29x29@2x.png' },
  { idiom: 'ipad', size: '40x40', scale: '1x', px: 40, filename: 'Icon-App-40x40@1x.png' },
  { idiom: 'ipad', size: '40x40', scale: '2x', px: 80, filename: 'Icon-App-40x40@2x.png' },
  { idiom: 'ipad', size: '76x76', scale: '1x', px: 76, filename: 'Icon-App-76x76@1x.png' },
  { idiom: 'ipad', size: '76x76', scale: '2x', px: 152, filename: 'Icon-App-76x76@2x.png' },
  { idiom: 'ipad', size: '83.5x83.5', scale: '2x', px: 167, filename: 'Icon-App-83.5x83.5@2x.png' },
  { idiom: 'ios-marketing', size: '1024x1024', scale: '1x', px: 1024, filename: 'ItunesArtwork@2x.png' },
];

function generateIosIcons(sourceIcon) {
  console.log('\n🍎 Generating iOS App Icons...');

  const targetAppIconSetDir = path.join(
    PROJECT_ROOT,
    'ios',
    'EpioneCares',
    'Images.xcassets',
    'AppIcon.appiconset'
  );
  const stagingAppIconSetDir = path.join(
    PROJECT_ROOT,
    'AppIcon',
    'AppIcon.appiconset'
  );

  const targetDirs = [targetAppIconSetDir, stagingAppIconSetDir];

  // Build Contents.json data
  const contentsJson = {
    images: IOS_ICON_SPECS.map(({ idiom, size, scale, filename }) => ({
      idiom,
      size,
      scale,
      filename,
    })),
    info: {
      version: 1,
      author: 'xcode',
    },
  };

  let generatedCount = 0;

  targetDirs.forEach((appIconSetDir) => {
    if (!fs.existsSync(appIconSetDir)) {
      fs.mkdirSync(appIconSetDir, { recursive: true });
    }

    // Generate unique icons by filename
    const uniqueFiles = new Map();
    IOS_ICON_SPECS.forEach((spec) => {
      uniqueFiles.set(spec.filename, spec.px);
    });

    uniqueFiles.forEach((px, filename) => {
      const destPath = path.join(appIconSetDir, filename);
      resizeAndPadImage(sourceIcon, destPath, px, 1.0);
      generatedCount++;
    });

    // Write updated Contents.json
    fs.writeFileSync(
      path.join(appIconSetDir, 'Contents.json'),
      JSON.stringify(contentsJson, null, 4),
      'utf-8'
    );
  });

  console.log(`  ✓ Generated ${generatedCount} iOS icon files (20x20 to 1024x1024)`);
  console.log(`  ✓ Updated Contents.json and icons in ios/EpioneCares/Images.xcassets/AppIcon.appiconset/`);
  console.log(`  ✓ Updated staging icons in AppIcon/AppIcon.appiconset/`);
}

// -----------------------------------------------------------------------------
// Main Execution Pipeline
// -----------------------------------------------------------------------------
function main() {
  console.log('====================================================');
  console.log('🚀 Starting Automated App Icon Generator & Replacer');
  console.log('====================================================');

  try {
    const { inputPath, androidScale, padColor } = parseArgs();
    const sourceIcon = getSourceIconPath(inputPath);
    console.log(`  📸 Using source icon: ${sourceIcon}`);

    generateAndroidIcons(sourceIcon, androidScale, padColor);
    generateIosIcons(sourceIcon);

    console.log('\n====================================================');
    console.log('✨ App icon generation & replacement completed successfully!');
    console.log('====================================================\n');
  } catch (error) {
    console.error('\n❌ App Icon Generation Failed:');
    console.error(error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  main,
  generateAndroidIcons,
  generateIosIcons,
  getSourceIconPath,
};
