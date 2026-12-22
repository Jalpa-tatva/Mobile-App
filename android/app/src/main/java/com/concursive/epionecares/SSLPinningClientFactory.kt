package com.concursive.epionecares

import com.facebook.react.modules.network.OkHttpClientFactory
import com.facebook.react.modules.network.OkHttpClientProvider
import okhttp3.CertificatePinner
import okhttp3.OkHttpClient

/**
 * Configures OkHttp CertificatePinner for React Native networking requests.
 */
class SSLPinningClientFactory : OkHttpClientFactory {
  override fun createNewNetworkModuleClient(): OkHttpClient {
    val pins = arrayOf(
      "sha256/OA8mugLiCzzNilvGUwo87EO1BpYlMd/6DmxbGSAeobY=",
      "sha256/s/tdAOmUzd8syaTuqfgGvFcn6DzA5Cmb+Vby1ST+U3Y=",
    )

    val certificatePinner = CertificatePinner.Builder()
      .add("epionecares.org", *pins)
      .add("*.epionecares.org", *pins)
      .build()

    return OkHttpClientProvider.createClientBuilder()
      .certificatePinner(certificatePinner)
      .build()
  }
}
