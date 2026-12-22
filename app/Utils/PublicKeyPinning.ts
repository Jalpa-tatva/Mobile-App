import {
  initializeSslPinning,
} from 'react-native-ssl-public-key-pinning';

export const initializePublicKeyPinning = async () => {
  await initializeSslPinning({
    'epionecares.org': {
      includeSubdomains: false,
      publicKeyHashes: [
        'OA8mugLiCzzNilvGUwo87EO1BpYlMd/6DmxbGSAeobY=',
        '47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=',
      ],
    },
  });
};