import { Capacitor, registerPlugin } from '@capacitor/core';
export type NativeBattery = { levelPct?: number; charging?: boolean; voltageMv?: number; temperatureC?: number; currentMa?: number; chargeCounterMah?: number; healthCode?: number; pluggedCode?: number; technology?: string; thermalStatus?: number };
const health = registerPlugin<{ getBattery():Promise<NativeBattery>; testBiometric(options:{title:string;subtitle:string;cancelText:string}):Promise<{result:string}> }>('DeviceHealth');
export function nativeHealthAvailable() { return Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('DeviceHealth'); }
export async function getNativeBattery() { return nativeHealthAvailable() ? health.getBattery() : null; }
export async function testBiometric(options:{title:string;subtitle:string;cancelText:string}) { return nativeHealthAvailable() ? health.testBiometric(options) : {result:'unavailable'}; }
