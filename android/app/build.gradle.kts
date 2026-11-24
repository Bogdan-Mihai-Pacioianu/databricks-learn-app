plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    // namespace = pachetul claselor din shell-ul vechi; applicationId = pachetul instalat pe telefon.
    // Ambele rămân neschimbate, ca noua versiune să se instaleze peste cea existentă și să păstreze progresul.
    namespace = "ro.dataeng.cards"
    compileSdk = 36

    defaultConfig {
        applicationId = "ro.dataeng.learn"
        minSdk = 24
        targetSdk = 36
        versionCode = (project.findProperty("appVersionCode") as String).toInt()
        versionName = project.findProperty("appVersionName") as String
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    sourceSets["main"].assets.srcDirs("../../app/assets")

    buildTypes {
        release {
            // Semnarea se face în CI cu apksigner și cheia din secretul APK_SIGNING_KEY (aceeași ca până acum).
            isMinifyEnabled = false
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    androidResources {
        // fișierele web se servesc ca atare (inclusiv .wasm și .json mari)
        noCompress += listOf("wasm", "json", "js")
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.16.0")
    implementation("androidx.activity:activity-ktx:1.10.1")
    implementation("androidx.webkit:webkit:1.14.0")
    implementation("androidx.work:work-runtime-ktx:2.10.2")

    // 2.4.0 (E1): teste instrumentate pe emulator, rulate în CI (jobul android-test)
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test:runner:1.6.2")
    androidTestImplementation("androidx.test:rules:1.6.1")
    androidTestImplementation("androidx.test:core-ktx:1.6.1")
    androidTestImplementation("androidx.work:work-testing:2.10.2")
}
