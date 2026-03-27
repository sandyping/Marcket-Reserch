// update-version.js
const fs = require('fs');
const path = require('path');

// 新版本号
const newVersion = process.argv[2];
if (!newVersion) {
    console.error('请提供新版本号');
    process.exit(1);
}

// 更新 mobile.js
const mobileJsPath = path.join(__dirname, 'www', 'mobile.js');
let mobileJsContent = fs.readFileSync(mobileJsPath, 'utf8');
mobileJsContent = mobileJsContent.replace(/const APP_VERSION = '.*?';/, `const APP_VERSION = '${newVersion}';`);
fs.writeFileSync(mobileJsPath, mobileJsContent);
console.log('已更新 mobile.js 中的版本号');

// 更新 version.json
const versionJsonPath = path.join(__dirname, 'www', 'version.json');
const versionJson = JSON.parse(fs.readFileSync(versionJsonPath, 'utf8'));
versionJson.version = newVersion;
fs.writeFileSync(versionJsonPath, JSON.stringify(versionJson, null, 2));
console.log('已更新 version.json 中的版本号');

// 更新 package.json
const packageJsonPath = path.join(__dirname, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
packageJson.version = newVersion;
fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
console.log('已更新 package.json 中的版本号');

// 更新 android/app/build.gradle
const gradlePath = path.join(__dirname, 'android', 'app', 'build.gradle');
let gradleContent = fs.readFileSync(gradlePath, 'utf8');
const versionCode = newVersion.split('.').reduce((a, b) => a * 100 + parseInt(b), 0);
gradleContent = gradleContent.replace(/versionCode \d+/, `versionCode ${versionCode}`);
gradleContent = gradleContent.replace(/versionName ".*?"/, `versionName "${newVersion}"`);
fs.writeFileSync(gradlePath, gradleContent);
console.log('已更新 android/app/build.gradle 中的版本号');

console.log(`版本号已更新为 ${newVersion}`);
