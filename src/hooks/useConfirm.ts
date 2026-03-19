import { useUIStore } from '@stores/ui.store';

export function useConfirm() {
  const showConfirm = useUIStore((s) => s.showConfirm);
  const hideConfirm = useUIStore((s) => s.hideConfirm);

  const confirm = (title: string, message: string, options?: { confirmLabel?: string; cancelLabel?: string; danger?: boolean }): Promise<boolean> => {
    return new Promise((resolve) => {
      showConfirm(
        title,
        message,
        () => { hideConfirm(); resolve(true); },
        () => { hideConfirm(); resolve(false); },
        options,
      );
    });
  };

  return { confirm };
}
