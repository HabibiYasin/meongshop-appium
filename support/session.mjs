import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import WebDriver from 'webdriver';
import { config } from './config.mjs';

const exec = promisify(execFile);

async function adb(...args) {
  try {
    const { stdout } = await exec(config.adb, ['-s', config.serial, ...args], { timeout: 20_000 });
    return stdout.trim();
  } catch (error) {
    throw new Error(`ADB command failed for ${config.serial}: ${args.join(' ')}. ${error.stderr?.trim() || error.message}`, { cause: error });
  }
}

export async function verifyEnvironment() {
  try {
    const result = await fetch(new URL('status', config.serverUrl), { signal: AbortSignal.timeout(5_000) });
    if (!result.ok || !(await result.json()).value?.ready) {
      throw new Error(`HTTP status ${result.status}. The server is not ready.`);
    }
  } catch (error) {
    throw new Error(`Appium is not ready at ${config.serverUrl.href}. Run npm run appium.`, { cause: error });
  }

  const state = await adb('get-state');
  if (state !== 'device') throw new Error(`${config.serial} is not ready: ${state}`);

  const apk = await adb('shell', 'pm', 'path', config.appPackage);
  if (!apk.startsWith('package:')) {
    throw new Error(`Install the ${config.appPackage} APK on ${config.serial} first.`);
  }
}

export async function resetTestApp() {
  const result = await adb('shell', 'pm', 'clear', config.appPackage);
  if (result !== 'Success') throw new Error(`Could not reset the test app data: ${result}`);
}

export function openSession() {
  const { serverUrl, serial, appPackage, appActivity } = config;
  return WebDriver.newSession({
    protocol: serverUrl.protocol === 'https:' ? 'https' : 'http',
    hostname: serverUrl.hostname,
    port: Number(serverUrl.port || (serverUrl.protocol === 'https:' ? 443 : 80)),
    path: serverUrl.pathname,
    logLevel: 'error',
    connectionRetryCount: 0,
    connectionRetryTimeout: 60_000,
    capabilities: {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:udid': serial,
      'appium:appPackage': appPackage,
      'appium:appActivity': appActivity,
      'appium:noReset': true,
      'appium:newCommandTimeout': 180,
      'appium:disableWindowAnimation': true,
      'appium:settings[disableIdLocatorAutocompletion]': true,
      'appium:settings[waitForIdleTimeout]': 300,
    },
  });
}
