package com.doozfix.phone;

import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.os.BatteryManager;
import android.os.Build;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.FragmentActivity;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedReader;
import java.io.FileReader;

/**
 * Real device readings for the live check: battery (level, voltage, temperature, current,
 * capacity/health when the phone exposes it) and a fingerprint sensor test.
 * Nothing here is invented: when the phone does not expose a value, the key is simply left out.
 */
@CapacitorPlugin(name = "DeviceHealth")
public class DeviceHealthPlugin extends Plugin {

    // Reads a power_supply value from sysfs. Many phones block it for apps, then we get 0 (unknown).
    private double readSysfsMah(String name) {
        try (BufferedReader r = new BufferedReader(new FileReader("/sys/class/power_supply/battery/" + name))) {
            String line = r.readLine();
            if (line == null) return 0;
            double v = Double.parseDouble(line.trim());
            return v > 100000 ? v / 1000.0 : v; // microamp-hours -> mAh (some phones already give mAh)
        } catch (Throwable t) {
            return 0;
        }
    }

    // Design (factory) capacity from the system power profile. Not available on every phone.
    private double powerProfileDesignMah(Context ctx) {
        try {
            Class<?> c = Class.forName("com.android.internal.os.PowerProfile");
            Object profile = c.getConstructor(Context.class).newInstance(ctx);
            Object v = c.getMethod("getBatteryCapacity").invoke(profile);
            if (v instanceof Double) return (Double) v;
        } catch (Throwable ignored) {
        }
        return 0;
    }

    private static boolean plausibleMah(double v) {
        return v >= 1000 && v <= 15000;
    }

    @PluginMethod
    public void getBattery(PluginCall call) {
        try {
            Context ctx = getContext();
            JSObject out = new JSObject();
            Intent st = ctx.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            double levelPct = -1;
            if (st != null) {
                int level = st.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
                int scale = st.getIntExtra(BatteryManager.EXTRA_SCALE, 100);
                if (level >= 0 && scale > 0) levelPct = level * 100.0 / scale;
                int status = st.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
                int plugged = st.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0);
                int temp = st.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, Integer.MIN_VALUE);
                int volt = st.getIntExtra(BatteryManager.EXTRA_VOLTAGE, -1);
                int health = st.getIntExtra(BatteryManager.EXTRA_HEALTH, -1);
                String tech = st.getStringExtra(BatteryManager.EXTRA_TECHNOLOGY);

                String statusTxt = "unknown";
                if (status == BatteryManager.BATTERY_STATUS_CHARGING) statusTxt = "charging";
                else if (status == BatteryManager.BATTERY_STATUS_DISCHARGING) statusTxt = "discharging";
                else if (status == BatteryManager.BATTERY_STATUS_FULL) statusTxt = "full";
                else if (status == BatteryManager.BATTERY_STATUS_NOT_CHARGING) statusTxt = "not_charging";
                out.put("status", statusTxt);

                String pluggedTxt = "none";
                if ((plugged & BatteryManager.BATTERY_PLUGGED_AC) != 0) pluggedTxt = "ac";
                else if ((plugged & BatteryManager.BATTERY_PLUGGED_USB) != 0) pluggedTxt = "usb";
                else if ((plugged & BatteryManager.BATTERY_PLUGGED_WIRELESS) != 0) pluggedTxt = "wireless";
                out.put("plugged", pluggedTxt);

                if (temp != Integer.MIN_VALUE) out.put("tempC", temp / 10.0);
                if (volt > 0) out.put("voltageMv", volt);

                String healthTxt = "unknown";
                if (health == BatteryManager.BATTERY_HEALTH_GOOD) healthTxt = "good";
                else if (health == BatteryManager.BATTERY_HEALTH_OVERHEAT) healthTxt = "overheat";
                else if (health == BatteryManager.BATTERY_HEALTH_DEAD) healthTxt = "dead";
                else if (health == BatteryManager.BATTERY_HEALTH_OVER_VOLTAGE) healthTxt = "over_voltage";
                else if (health == BatteryManager.BATTERY_HEALTH_COLD) healthTxt = "cold";
                else if (health == BatteryManager.BATTERY_HEALTH_UNSPECIFIED_FAILURE) healthTxt = "failure";
                out.put("healthState", healthTxt);
                if (tech != null && tech.length() > 0) out.put("technology", tech);

                if (Build.VERSION.SDK_INT >= 34) {
                    int cycles = st.getIntExtra(BatteryManager.EXTRA_CYCLE_COUNT, -1);
                    if (cycles > 0) out.put("cycleCount", cycles);
                }
            }
            if (levelPct >= 0) out.put("levelPct", Math.round(levelPct));

            BatteryManager bm = (BatteryManager) ctx.getSystemService(Context.BATTERY_SERVICE);
            double fullEstMah = 0;
            if (bm != null) {
                long counter = bm.getLongProperty(BatteryManager.BATTERY_PROPERTY_CHARGE_COUNTER); // microamp-hours left
                if (counter > 0 && counter != Long.MIN_VALUE) {
                    out.put("chargeCounterMah", Math.round(counter / 1000.0));
                    if (levelPct >= 15 && levelPct <= 97) {
                        double est = (counter / 1000.0) / (levelPct / 100.0);
                        if (plausibleMah(est)) fullEstMah = est;
                    }
                }
                long cur = bm.getLongProperty(BatteryManager.BATTERY_PROPERTY_CURRENT_NOW);
                if (cur != Long.MIN_VALUE && cur != 0) {
                    double a = Math.abs((double) cur);
                    // most phones report microamps; a few report milliamps
                    double ma = a < 10000 ? a : a / 1000.0;
                    out.put("currentNowMa", Math.round(ma));
                }
            }

            double design = readSysfsMah("charge_full_design");
            double fullSys = readSysfsMah("charge_full");
            if (!plausibleMah(design)) design = 0;
            if (!plausibleMah(fullSys)) fullSys = 0;
            if (design == 0) {
                double pp = powerProfileDesignMah(ctx);
                if (plausibleMah(pp)) design = pp;
            }

            Double healthPct = null;
            String method = "unavailable";
            if (Build.VERSION.SDK_INT >= 34 && bm != null) {
                int soh = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_STATE_OF_HEALTH);
                if (soh > 0 && soh <= 100) {
                    healthPct = (double) soh;
                    method = "os";
                }
            }
            if (healthPct == null && fullSys > 0 && design > 0) {
                double p = fullSys / design * 100.0;
                if (p >= 40 && p <= 115) {
                    healthPct = Math.min(100.0, p);
                    method = "sysfs";
                    fullEstMah = fullSys;
                }
            }
            if (healthPct == null && fullEstMah > 0 && design > 0) {
                double p = fullEstMah / design * 100.0;
                if (p >= 40 && p <= 115) {
                    healthPct = Math.min(100.0, p);
                    method = "counter";
                }
            }
            if (fullEstMah > 0) out.put("fullCapacityMah", Math.round(fullEstMah));
            if (design > 0) out.put("designCapacityMah", Math.round(design));
            if (healthPct != null) out.put("healthPct", Math.round(healthPct));
            out.put("healthMethod", method);
            call.resolve(out);
        } catch (Throwable t) {
            call.reject("battery_read_failed: " + t.getMessage());
        }
    }

    @PluginMethod
    public void getFingerprintStatus(PluginCall call) {
        try {
            Context ctx = getContext();
            boolean feature = ctx.getPackageManager().hasSystemFeature(PackageManager.FEATURE_FINGERPRINT);
            BiometricManager bm = BiometricManager.from(ctx);
            int r = bm.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK);
            String s;
            if (r == BiometricManager.BIOMETRIC_SUCCESS) s = "ready";
            else if (r == BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED) s = "not_enrolled";
            else if (r == BiometricManager.BIOMETRIC_ERROR_NO_HARDWARE) s = "no_hardware";
            else if (r == BiometricManager.BIOMETRIC_ERROR_HW_UNAVAILABLE) s = "hw_unavailable";
            else s = "unsupported";
            JSObject out = new JSObject();
            out.put("hasFingerprintFeature", feature);
            out.put("status", s);
            call.resolve(out);
        } catch (Throwable t) {
            call.reject("fingerprint_status_failed: " + t.getMessage());
        }
    }

    @PluginMethod
    public void testFingerprint(final PluginCall call) {
        if (!(getActivity() instanceof FragmentActivity)) {
            call.reject("no_activity");
            return;
        }
        final FragmentActivity act = (FragmentActivity) getActivity();
        final String title = call.getString("title", "Fingerprint test");
        final String subtitle = call.getString("subtitle", "");
        final String cancel = call.getString("cancelText", "Cancel");
        act.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    final int[] failed = {0};
                    final boolean[] done = {false};
                    BiometricPrompt.AuthenticationCallback cb = new BiometricPrompt.AuthenticationCallback() {
                        private void finish(String result, int code) {
                            if (done[0]) return;
                            done[0] = true;
                            JSObject o = new JSObject();
                            o.put("result", result);
                            o.put("attempts", failed[0]);
                            o.put("code", code);
                            call.resolve(o);
                        }

                        @Override
                        public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                            finish("success", 0);
                        }

                        @Override
                        public void onAuthenticationFailed() {
                            failed[0]++; // the sensor read a finger but it did not match: the sensor works
                        }

                        @Override
                        public void onAuthenticationError(int code, @NonNull CharSequence msg) {
                            String r;
                            if (code == BiometricPrompt.ERROR_USER_CANCELED || code == BiometricPrompt.ERROR_NEGATIVE_BUTTON || code == BiometricPrompt.ERROR_CANCELED) {
                                r = failed[0] > 0 ? "read_not_matched" : "cancelled";
                            } else if (code == BiometricPrompt.ERROR_TIMEOUT) {
                                r = failed[0] > 0 ? "read_not_matched" : "timeout";
                            } else if (code == BiometricPrompt.ERROR_LOCKOUT || code == BiometricPrompt.ERROR_LOCKOUT_PERMANENT) {
                                r = "lockout";
                            } else if (code == BiometricPrompt.ERROR_HW_UNAVAILABLE || code == BiometricPrompt.ERROR_HW_NOT_PRESENT) {
                                r = "hw_error";
                            } else {
                                r = "error";
                            }
                            finish(r, code);
                        }
                    };
                    BiometricPrompt prompt = new BiometricPrompt(act, ContextCompat.getMainExecutor(act), cb);
                    BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                            .setTitle(title)
                            .setSubtitle(subtitle)
                            .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK)
                            .setNegativeButtonText(cancel)
                            .build();
                    prompt.authenticate(info);
                } catch (Throwable t) {
                    call.reject("fingerprint_test_failed: " + t.getMessage());
                }
            }
        });
    }
}
