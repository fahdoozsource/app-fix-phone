import { Capacitor, registerPlugin } from '@capacitor/core';
export type NativeBattery = { levelPct?: number; charging?: boolean; voltageMv?: number; temperatureC?: number; currentMa?: number; chargeCounterMah?: number; healthCode?: number; pluggedCode?: number; technology?: string; thermalStatus?: number };
export type NativeNetwork = { active?: boolean; transport?: 'wifi'|'cellular'|'vpn'|'other'; validated?: boolean; captivePortal?: boolean };
const health = registerPlugin<{ getBattery():Promise<NativeBattery>; getNetworkStatus():Promise<NativeNetwork>; openBatteryUsage():Promise<{opened:boolean}>; testBiometric(options:{title:string;subtitle:string;cancelText:string}):Promise<{result:string}> }>('DeviceHealth');
export function nativeHealthAvailable() { return Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('DeviceHealth'); }
// Some devices report a value inconsistent with Android's documented millivolt unit.
// Do not infer a replacement scale or send it to analysis.
export function validateBatteryVoltage(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value >= 1000 && value <= 6000 ? value : undefined;
}
export async function getNativeBattery() {
  if (!nativeHealthAvailable()) return null;
  const battery = await health.getBattery();
  return { ...battery, voltageMv: validateBatteryVoltage(battery.voltageMv) };
}
export async function testBiometric(options:{title:string;subtitle:string;cancelText:string}) { return nativeHealthAvailable() ? health.testBiometric(options) : {result:'unavailable'}; }

export async function openBatteryUsage() { return nativeHealthAvailable() ? health.openBatteryUsage() : {opened:false}; }

export async function getNativeNetwork() { return nativeHealthAvailable() ? health.getNetworkStatus() : null; }
