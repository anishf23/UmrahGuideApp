import {
  Alert,
  NativeModules,
  PermissionsAndroid,
  Platform,
  TurboModuleRegistry,
} from 'react-native';

interface PickerAsset {
  uri?: string;
}

interface PickerResponse {
  didCancel?: boolean;
  errorCode?: string;
  errorMessage?: string;
  assets?: PickerAsset[];
}

interface ImagePickerLike {
  launchCamera: (
    options: {
      mediaType: 'photo';
      quality: number;
      maxWidth: number;
      maxHeight: number;
      saveToPhotos?: boolean;
    },
    callback?: (response: PickerResponse) => void,
  ) => Promise<PickerResponse>;
  launchImageLibrary: (
    options: {
      mediaType: 'photo';
      quality: number;
      maxWidth: number;
      maxHeight: number;
      selectionLimit?: number;
    },
    callback?: (response: PickerResponse) => void,
  ) => Promise<PickerResponse>;
}

const getImagePickerModule = (): ImagePickerLike | null => {
  try {
    const isLinked =
      Platform.OS === 'web' ||
      Boolean(TurboModuleRegistry.get('ImagePicker')) ||
      Boolean(NativeModules.ImagePicker);
    if (!isLinked) {
      return null;
    }
    const mod = require('react-native-image-picker');
    return mod as ImagePickerLike;
  } catch {
    return null;
  }
};

const requestCameraPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return true;
  }
  try {
    const already = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.CAMERA,
    );
    if (already) {
      return true;
    }
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA,
      {
        title: 'Camera Permission',
        message:
          'UmrahGuide needs camera access so you can take and save photos for each Umrah step.',
        buttonNegative: 'Cancel',
        buttonPositive: 'Allow',
      },
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    return false;
  }
};

const showRebuildNotice = () => {
  Alert.alert(
    'Rebuild Required',
    'Please rebuild the app once (npm run android / pod install & npm run ios) to enable camera and gallery uploads.',
  );
};

export const pickStepImageFromCamera = async (): Promise<string | null> => {
  const picker = getImagePickerModule();
  if (!picker) {
    showRebuildNotice();
    return null;
  }

  const allowed = await requestCameraPermission();
  if (!allowed) {
    Alert.alert(
      'Camera Permission Needed',
      'Please allow camera permission to take a photo for this step.',
    );
    return null;
  }

  try {
    const response = await picker.launchCamera({
      mediaType: 'photo',
      quality: 0.82,
      maxWidth: 1280,
      maxHeight: 1280,
      saveToPhotos: false,
    });
    if (response.didCancel || response.errorCode) {
      return null;
    }
    return response.assets?.[0]?.uri ?? null;
  } catch {
    return null;
  }
};

export const pickStepImageFromGallery = async (): Promise<string | null> => {
  const picker = getImagePickerModule();
  if (!picker) {
    showRebuildNotice();
    return null;
  }

  try {
    const response = await picker.launchImageLibrary({
      mediaType: 'photo',
      quality: 0.82,
      maxWidth: 1280,
      maxHeight: 1280,
      selectionLimit: 1,
    });
    if (response.didCancel || response.errorCode) {
      return null;
    }
    return response.assets?.[0]?.uri ?? null;
  } catch {
    return null;
  }
};
