import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DeleteMessageDialog } from './DeleteMessageDialog';

// Minimal modal behavior, escape and focus trapping are left to the browser
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    if (!this.open) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderDialog = (onDelete: (id: number) => Promise<void>) => {
  const Harness = () => {
    const [id, setId] = useState<number | null>(null);
    return (
      <>
        <button onClick={() => setId(7)}>Open</button>
        <DeleteMessageDialog messageId={id} onDelete={onDelete} onClose={() => setId(null)} />
      </>
    );
  };
  render(<Harness />);
  fireEvent.click(screen.getByText('Open'));
};

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
const isOpen = () => screen.queryByRole('alertdialog') !== null;

describe('DeleteMessageDialog', () => {
  test('focuses Cancel, which closes without deleting', async () => {
    const onDelete = vi.fn(async () => {});
    renderDialog(onDelete);
    expect(document.activeElement).toBe(button('Cancel'));

    fireEvent.click(button('Cancel'));
    await waitFor(() => expect(isOpen()).toBe(false));
    expect(onDelete).not.toHaveBeenCalled();
  });

  test('deletes the message once and closes', async () => {
    let finish = () => {};
    const onDelete = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    renderDialog(onDelete);

    fireEvent.click(button('Delete'));
    expect(button('Deleting...').disabled).toBe(true);
    fireEvent.click(button('Deleting...'));
    finish();

    await waitFor(() => expect(isOpen()).toBe(false));
    expect(onDelete).toHaveBeenCalledExactlyOnceWith(7);
  });

  test('stays open with an error on failure, which is cleared when reopened', async () => {
    renderDialog(vi.fn().mockRejectedValue(new Error('nope')));

    fireEvent.click(button('Delete'));
    expect((await screen.findByRole('alert')).textContent).toContain("Couldn't delete");
    expect(isOpen()).toBe(true);

    fireEvent.click(button('Cancel'));
    await waitFor(() => expect(isOpen()).toBe(false));
    fireEvent.click(screen.getByText('Open'));
    expect(isOpen()).toBe(true);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
