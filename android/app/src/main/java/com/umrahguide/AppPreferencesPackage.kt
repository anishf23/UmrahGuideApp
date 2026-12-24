package com.umrahguide

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class AppPreferencesPackage : ReactPackage {
  override fun createNativeModules(
      reactContext: ReactApplicationContext,
  ): List<NativeModule> =
      listOf(AppPreferencesModule(reactContext), ReportPdfModule(reactContext))

  override fun createViewManagers(
      reactContext: ReactApplicationContext,
  ): List<ViewManager<in Nothing, in Nothing>> = emptyList()

  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
      when (name) {
        AppPreferencesModule.MODULE_NAME -> AppPreferencesModule(reactContext)
        ReportPdfModule.MODULE_NAME -> ReportPdfModule(reactContext)
        else -> null
      }
}
