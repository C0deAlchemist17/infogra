// Mandatory-update check — the site publishes public/app-version.json.
// If the installed version is below `minVersion`, the app blocks until updated.
import { Platform } from 'react-native'
import Constants from 'expo-constants'
import { API_BASE } from './api'

export interface AppUpdateInfo {
  required: boolean
  latestVersion?: string
  updateUrl?: string
  messageEn?: string
  messageAr?: string
}

interface PlatformUpdateConfig {
  minVersion?: string
  latestVersion?: string
  apkUrl?: string
  updateUrl?: string
  messageEn?: string
  messageAr?: string
}

const APP_VERSION = Constants.expoConfig?.version || '0.0.0'

function parseVersion(v: string): number[] {
  return String(v || '0').split('.').map((part) => {
    const n = parseInt(part, 10)
    return Number.isFinite(n) ? n : 0
  })
}

export function compareVersions(a: string, b: string): number {
  const pa = parseVersion(a)
  const pb = parseVersion(b)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0)
    if (diff !== 0) return diff
  }
  return 0
}

export async function checkForMandatoryUpdate(): Promise<AppUpdateInfo> {
  try {
    const res = await fetch(`${API_BASE}/app-version.json`, { cache: 'no-store' })
    if (!res.ok) return { required: false }
    const config = await res.json()
    const platform: PlatformUpdateConfig | undefined =
      Platform.OS === 'ios' ? config?.ios : config?.android
    if (!platform?.minVersion) return { required: false }
    const required = compareVersions(APP_VERSION, platform.minVersion) < 0
    return {
      required,
      latestVersion: platform.latestVersion,
      updateUrl: platform.apkUrl || platform.updateUrl,
      messageEn: platform.messageEn,
      messageAr: platform.messageAr,
    }
  } catch {
    // Never block the app because the version check failed.
    return { required: false }
  }
}
