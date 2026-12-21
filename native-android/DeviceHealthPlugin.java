package com.doozfix.phone;

import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.BatteryManager;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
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

/** Reports Android battery properties only when available; no recordings or biometric data are stored. */
@CapacitorPlugin(name = "DeviceHealth")
public class DeviceHealthPlugin extends Plugin {
  @PluginMethod public void getBattery(PluginCall call) {
    try {
      Context context = getContext();
      JSObject data = new JSObject();
      Intent battery = context.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
      if (battery != null) {
        int level = battery.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
        int scale = battery.getIntExtra(BatteryManager.EXTRA_SCALE, -1);
        if (level >= 0 && scale > 0 && level <= scale) data.put("levelPct", Math.round(100.0 * level / scale));
        int status = battery.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
        if (status != -1 && status != BatteryManager.BATTERY_STATUS_UNKNOWN) data.put("charging", status == BatteryManager.BATTERY_STATUS_CHARGING || status == BatteryManager.BATTERY_STATUS_FULL);
        int health = battery.getIntExtra(BatteryManager.EXTRA_HEALTH, BatteryManager.BATTERY_HEALTH_UNKNOWN);
        if (health != BatteryManager.BATTERY_HEALTH_UNKNOWN) data.put("healthCode", health);
        int plugged = battery.getIntExtra(BatteryManager.EXTRA_PLUGGED, -1);
        if (plugged >= 0) data.put("pluggedCode", plugged);
        String technology = battery.getStringExtra(BatteryManager.EXTRA_TECHNOLOGY);
        if (technology != null && !technology.isEmpty()) data.put("technology", technology);
        int voltage = battery.getIntExtra(BatteryManager.EXTRA_VOLTAGE, -1);
        if (voltage > 0) data.put("voltageMv", voltage);
        int temp = battery.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, Integer.MIN_VALUE);
        if (temp != Integer.MIN_VALUE) data.put("temperatureC", temp / 10.0);
      }
      BatteryManager manager = (BatteryManager) context.getSystemService(Context.BATTERY_SERVICE);
      if (manager != null) {
        long microamps = manager.getLongProperty(BatteryManager.BATTERY_PROPERTY_CURRENT_NOW);
        // Android specifies microamperes, with sign retained; sentinel values are unavailable.
        if (microamps != Long.MIN_VALUE && microamps != Integer.MIN_VALUE) data.put("currentMa", microamps / 1000.0);
      }
      if (manager != null) {
        long counter = manager.getLongProperty(BatteryManager.BATTERY_PROPERTY_CHARGE_COUNTER);
        if (counter != Long.MIN_VALUE && counter != Integer.MIN_VALUE && counter >= 0) data.put("chargeCounterMah", counter / 1000.0);
      }
      PowerManager power = (PowerManager) context.getSystemService(Context.POWER_SERVICE);
      if (power != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) data.put("thermalStatus", power.getCurrentThermalStatus());
      call.resolve(data);
    } catch (Exception error) { call.reject("battery_unavailable", error); }
  }

  /** System connectivity metadata only; does not test SIM, signal strength or hardware. */
  @PluginMethod public void getNetworkStatus(PluginCall call) {
    try {
      ConnectivityManager manager = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
      JSObject out = new JSObject();
      if (manager == null) { call.resolve(out); return; }
      Network network = manager.getActiveNetwork();
      out.put("active", network != null);
      if (network != null) {
        NetworkCapabilities caps = manager.getNetworkCapabilities(network);
        if (caps != null) {
          String transport = caps.hasTransport(NetworkCapabilities.TRANSPORT_VPN) ? "vpn" :
            caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ? "wifi" :
            caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ? "cellular" : "other";
          out.put("transport", transport);
          out.put("validated", caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED));
          out.put("captivePortal", caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_CAPTIVE_PORTAL));
        }
      }
      call.resolve(out);
    } catch (Exception error) { call.reject("network_unavailable", error); }
  }

  /** Opens Android's own battery usage screen; this does not enumerate or stop apps. */
  @PluginMethod public void openBatteryUsage(PluginCall call) {
    try {
      Intent intent = new Intent("android.intent.action.POWER_USAGE_SUMMARY");
      if (intent.resolveActivity(getContext().getPackageManager()) == null) {
        intent = new Intent(Settings.ACTION_SETTINGS);
      }
      intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      getContext().startActivity(intent);
      JSObject out = new JSObject(); out.put("opened", true); call.resolve(out);
    } catch (Exception error) { call.reject("settings_unavailable", error); }
  }

  @PluginMethod public void testBiometric(PluginCall call) {
    if (!(getActivity() instanceof FragmentActivity)) { call.reject("activity_unavailable"); return; }
    FragmentActivity activity = (FragmentActivity) getActivity();
    int status = BiometricManager.from(activity).canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG);
    if (status != BiometricManager.BIOMETRIC_SUCCESS) {
      JSObject out = new JSObject(); out.put("result", "unavailable"); call.resolve(out); return;
    }
    activity.runOnUiThread(() -> {
      try {
        BiometricPrompt prompt = new BiometricPrompt(activity, ContextCompat.getMainExecutor(activity), new BiometricPrompt.AuthenticationCallback() {
          @Override public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
            JSObject out = new JSObject(); out.put("result", "success"); call.resolve(out);
          }
          @Override public void onAuthenticationError(int code, @NonNull CharSequence message) {
            JSObject out = new JSObject(); out.put("result", "cancelled_or_unavailable"); call.resolve(out);
          }
        });
        BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
          .setTitle(call.getString("title", "Biometric check"))
          .setSubtitle(call.getString("subtitle", ""))
          .setNegativeButtonText(call.getString("cancelText", "Cancel"))
          .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG).build();
        prompt.authenticate(info);
      } catch (Exception error) { call.reject("biometric_unavailable", error); }
    });
  }
}
