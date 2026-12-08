import { emitToast } from './toastEvents';

interface ToastParams {
  message: string;
}

// react-native-snackbar is native-only and exposes no duration constants on web.
export const showToast = ({ message }: ToastParams): void => {
  emitToast(message);
};
