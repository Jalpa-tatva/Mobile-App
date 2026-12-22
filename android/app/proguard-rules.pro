# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:
-dontwarn com.polidea.reactnativeble.**
-keep class com.concursive.epionecares.** { *; }
-keep public class com.horcrux.svg.** {*;}
# Note: MainActivity and MainApplication are kept automatically by AAPT2 manifest rules,
# allowing R8 to obfuscate and shrink all other classes under com.concursive.epionecares.


