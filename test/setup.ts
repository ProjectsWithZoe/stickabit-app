import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';

// jsdom has no modal dialogs, so give tests the two methods we use.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}
