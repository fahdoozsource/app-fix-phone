package com.doozfix.phone;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(DeviceHealthPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
