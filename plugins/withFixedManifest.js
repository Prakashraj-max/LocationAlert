const { withAndroidManifest } = require("expo/config-plugins");

/**
 * Config plugin to ensure tools namespace is available and add
 * tools:replace attributes to any conflicting manifest entries.
 */
module.exports = function withFixedManifest(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults;

    // Ensure tools namespace is declared
    if (!manifest.manifest.$["xmlns:tools"]) {
      manifest.manifest.$["xmlns:tools"] =
        "http://schemas.android.com/tools";
    }

    const application = manifest.manifest.application?.[0];
    if (!application) return config;

    const metaData = application["meta-data"] || [];

    // Add tools:replace to any firebase messaging meta-data conflicts
    for (const item of metaData) {
      const name = item.$["android:name"] || "";
      if (name.startsWith("com.google.firebase.messaging.")) {
        item.$["tools:replace"] = "android:resource";
      }
    }

    return config;
  });
};
