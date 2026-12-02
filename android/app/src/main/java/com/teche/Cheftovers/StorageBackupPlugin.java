package com.teche.Cheftovers;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.Iterator;

@CapacitorPlugin(name = "StorageBackupPlugin")
public class StorageBackupPlugin extends Plugin {
    private static final String TAG = "StorageBackupPlugin";
    private static final String PREFS_NAME = "CheftoversStorageBackup";

    // Backup: Save data passed from JS into native SharedPreferences
    @PluginMethod
    public void saveBackup(PluginCall call) {
        try {
            JSObject data = call.getObject("data");
            if (data == null) {
                call.reject("No data provided for backup");
                return;
            }

            Context context = getContext();
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            SharedPreferences.Editor editor = prefs.edit();

            // Fix: JSObject.keys() returns an Iterator, use while loop
            Iterator<String> keys = data.keys();
            while (keys.hasNext()) {
                String key = keys.next();
                String value = data.getString(key);
                editor.putString(key, value);
            }

            editor.apply();
            call.resolve();
        } catch (Exception e) {
            Log.e(TAG, "Error saving backup", e);
            call.reject("Error saving backup: " + e.getMessage());
        }
    }

    // Restore: Read from SharedPreferences and return to JS
    @PluginMethod
    public void loadBackup(PluginCall call) {
        try {
            Context context = getContext();
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            JSObject result = new JSObject();

            for (String key : prefs.getAll().keySet()) {
                result.put(key, prefs.getString(key, null));
            }

            call.resolve(result);
        } catch (Exception e) {
            Log.e(TAG, "Error loading backup", e);
            call.reject("Error loading backup: " + e.getMessage());
        }
    }

    // Clear Backup
    @PluginMethod
    public void clearBackup(PluginCall call) {
        try {
            Context context = getContext();
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit().clear().apply();
            call.resolve();
        } catch (Exception e) {
            Log.e(TAG, "Error clearing backup", e);
            call.reject("Error clearing backup: " + e.getMessage());
        }
    }
}
