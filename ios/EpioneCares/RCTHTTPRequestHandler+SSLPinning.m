#import <CommonCrypto/CommonDigest.h>
#import <Foundation/Foundation.h>
#import <React/RCTHTTPRequestHandler.h>
#import <Security/Security.h>

static NSData * _Nullable CreateSPKIHeaderForKey(SecKeyRef publicKey, NSUInteger rawKeyLength) {
  CFDictionaryRef attrs = SecKeyCopyAttributes(publicKey);
  if (!attrs) {
    return nil;
  }

  NSString *keyType = (__bridge NSString *)CFDictionaryGetValue(attrs, kSecAttrKeyType);
  NSNumber *keySize = (__bridge NSNumber *)CFDictionaryGetValue(attrs, kSecAttrKeySizeInBits);
  NSData *header = nil;

  if ([keyType isEqualToString:(__bridge NSString *)kSecAttrKeyTypeRSA]) {
    if (rawKeyLength >= 128 && rawKeyLength <= 0xFFFF - 20) {
      NSUInteger bitStringLen = rawKeyLength + 1;
      NSUInteger totalLen = 15 + 5 + rawKeyLength;
      uint8_t rsaHeader[24] = {
        0x30, 0x82, (uint8_t)((totalLen >> 8) & 0xFF), (uint8_t)(totalLen & 0xFF),
        0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86,
        0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00,
        0x03, 0x82, (uint8_t)((bitStringLen >> 8) & 0xFF), (uint8_t)(bitStringLen & 0xFF), 0x00
      };
      header = [NSData dataWithBytes:rsaHeader length:sizeof(rsaHeader)];
    }
  } else if ([keyType isEqualToString:(__bridge NSString *)kSecAttrKeyTypeECSECPrimeRandom]) {
    if (keySize.integerValue == 256) {
      static const uint8_t ecP256Header[26] = {
        0x30, 0x59, 0x30, 0x13, 0x06, 0x07, 0x2a, 0x86,
        0x48, 0xce, 0x3d, 0x02, 0x01, 0x06, 0x08, 0x2a,
        0x86, 0x48, 0xce, 0x3d, 0x03, 0x01, 0x07, 0x03,
        0x42, 0x00
      };
      header = [NSData dataWithBytes:ecP256Header length:sizeof(ecP256Header)];
    } else if (keySize.integerValue == 384) {
      static const uint8_t ecP384Header[23] = {
        0x30, 0x76, 0x30, 0x10, 0x06, 0x07, 0x2a, 0x86,
        0x48, 0xce, 0x3d, 0x02, 0x01, 0x06, 0x05, 0x2b,
        0x81, 0x04, 0x00, 0x22, 0x03, 0x62, 0x00
      };
      header = [NSData dataWithBytes:ecP384Header length:sizeof(ecP384Header)];
    }
  }

  CFRelease(attrs);
  return header;
}

static NSString * _Nullable SPKISHA256Base64ForCertificate(SecCertificateRef certificate) {
  SecKeyRef publicKey = SecCertificateCopyKey(certificate);
  if (!publicKey) {
    return nil;
  }

  CFErrorRef error = NULL;
  NSData *rawKey = (__bridge_transfer NSData *)SecKeyCopyExternalRepresentation(publicKey, &error);
  if (error) {
    CFRelease(error);
    CFRelease(publicKey);
    return nil;
  }

  NSData *header = rawKey ? CreateSPKIHeaderForKey(publicKey, rawKey.length) : nil;
  CFRelease(publicKey);
  if (!header || !rawKey) {
    return nil;
  }

  NSMutableData *spki = [NSMutableData dataWithCapacity:header.length + rawKey.length];
  [spki appendData:header];
  [spki appendData:rawKey];

  uint8_t digest[CC_SHA256_DIGEST_LENGTH];
  CC_SHA256(spki.bytes, (CC_LONG)spki.length, digest);
  NSData *hashData = [NSData dataWithBytes:digest length:sizeof(digest)];
  return [hashData base64EncodedStringWithOptions:0];
}

static BOOL ShouldPinHost(NSString *host) {
  NSString *normalized = host.lowercaseString;
  return [normalized isEqualToString:@"epionecares.org"] ||
         [normalized hasSuffix:@".epionecares.org"];
}

static NSSet<NSString *> *PinnedSPKIHashes(void) {
  static NSSet<NSString *> *pins = nil;
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    pins = [NSSet setWithObjects:
      @"OA8mugLiCzzNilvGUwo87EO1BpYlMd/6DmxbGSAeobY=",
      @"s/tdAOmUzd8syaTuqfgGvFcn6DzA5Cmb+Vby1ST+U3Y=",
      nil
    ];
  });
  return pins;
}

@implementation RCTHTTPRequestHandler (SSLPinning)

- (void)URLSession:(NSURLSession *)session
    didReceiveChallenge:(NSURLAuthenticationChallenge *)challenge
      completionHandler:(void (^)(NSURLSessionAuthChallengeDisposition, NSURLCredential * _Nullable))completionHandler {
  if (![challenge.protectionSpace.authenticationMethod isEqualToString:NSURLAuthenticationMethodServerTrust] ||
      !ShouldPinHost(challenge.protectionSpace.host)) {
    completionHandler(NSURLSessionAuthChallengePerformDefaultHandling, nil);
    return;
  }

  SecTrustRef serverTrust = challenge.protectionSpace.serverTrust;
  if (!serverTrust) {
    completionHandler(NSURLSessionAuthChallengeCancelAuthenticationChallenge, nil);
    return;
  }

  SecPolicyRef policy = SecPolicyCreateSSL(true, (__bridge CFStringRef)challenge.protectionSpace.host);
  if (policy) {
    SecTrustSetPolicies(serverTrust, policy);
    CFRelease(policy);
  }

  CFErrorRef trustError = NULL;
  if (!SecTrustEvaluateWithError(serverTrust, &trustError)) {
    if (trustError) {
      CFRelease(trustError);
    }
    completionHandler(NSURLSessionAuthChallengeCancelAuthenticationChallenge, nil);
    return;
  }

  NSArray *chain = (__bridge_transfer NSArray *)SecTrustCopyCertificateChain(serverTrust);
  NSSet<NSString *> *expectedPins = PinnedSPKIHashes();
  BOOL matched = NO;

  for (id certObj in chain) {
    SecCertificateRef certificate = (__bridge SecCertificateRef)certObj;
    NSString *spkiHash = SPKISHA256Base64ForCertificate(certificate);
    if (spkiHash && [expectedPins containsObject:spkiHash]) {
      matched = YES;
      break;
    }
  }

  if (matched) {
    completionHandler(NSURLSessionAuthChallengeUseCredential, [NSURLCredential credentialForTrust:serverTrust]);
  } else {
    completionHandler(NSURLSessionAuthChallengeCancelAuthenticationChallenge, nil);
  }
}

@end
