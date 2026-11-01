import { showMessage as flashMessage } from 'react-native-flash-message';
import type { MessageType } from 'react-native-flash-message';

export { flashMessage as showMessage };

function toast(type: MessageType, message: string, description?: string, duration?: number) {
  flashMessage({
    message,
    description,
    type,
    duration: duration ?? (type === 'danger' ? 4000 : 3000),
  });
}

export function toastSuccess(message: string, description?: string) {
  toast('success', message, description);
}

export function toastError(message: string, description?: string) {
  toast('danger', message, description, 4000);
}

export function toastInfo(message: string, description?: string) {
  toast('default', message, description);
}
