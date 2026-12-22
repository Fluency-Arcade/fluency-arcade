/**
 * `action`, or nothing while `busy`: a dialog's × and the device's back
 * while its save is in flight, so the save can't answer after the dialog
 * has gone and act on whatever screen is shown by then.
 */
export const unlessBusy =
  (busy: boolean, action: () => void): (() => void) =>
  () => {
    if (!busy) {
      action();
    }
  };
