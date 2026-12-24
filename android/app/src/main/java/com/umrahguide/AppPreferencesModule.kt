package com.umrahguide

import android.content.Context
import android.content.SharedPreferences
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class AppPreferencesModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  private val prefs: SharedPreferences by lazy {
    reactContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
  }

  override fun getName(): String = MODULE_NAME

  @ReactMethod
  fun getBoolean(key: String, promise: Promise) {
    try {
      if (prefs.contains(key)) {
        promise.resolve(prefs.getBoolean(key, false))
      } else {
        promise.resolve(null)
      }
    } catch (e: Exception) {
      promise.reject("PREFS_READ_ERROR", e.message, e)
    }
  }

  @ReactMethod
  fun setBoolean(key: String, value: Boolean, promise: Promise) {
    try {
      prefs.edit().putBoolean(key, value).apply()
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("PREFS_WRITE_ERROR", e.message, e)
    }
  }

  @ReactMethod
  fun getString(key: String, promise: Promise) {
    try {
      promise.resolve(prefs.getString(key, null))
    } catch (e: Exception) {
      promise.reject("PREFS_READ_ERROR", e.message, e)
    }
  }

  @ReactMethod
  fun setString(key: String, value: String, promise: Promise) {
    try {
      prefs.edit().putString(key, value).apply()
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("PREFS_WRITE_ERROR", e.message, e)
    }
  }

  @ReactMethod
  fun remove(key: String, promise: Promise) {
    try {
      prefs.edit().remove(key).apply()
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("PREFS_REMOVE_ERROR", e.message, e)
    }
  }

  companion object {
    const val MODULE_NAME = "AppPreferences"
    private const val PREFS_NAME = "umrah_guide_prefs"
  }
}
