import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ServiceBookingDialog from '../ServiceBookingDialog';

describe('Service booking dialog', () => {
  it('locks background scrolling, contains keyboard focus, and restores focus on exit', async () => {
    const user = userEvent.setup();
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    const onClose = jest.fn();
    const view = render(
      <ServiceBookingDialog title="Booking" onClose={onClose}>
        <button>First</button>
        <input aria-label="Email address" />
        <button>Last</button>
      </ServiceBookingDialog>,
    );
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    view.unmount();
    expect(document.body.style.overflow).not.toBe('hidden');
    expect(trigger).toHaveFocus();
    trigger.remove();
  });
  it('dismisses only when the backdrop itself is clicked', () => {
    const onClose = jest.fn();
    render(
      <ServiceBookingDialog title="Booking" onClose={onClose}>
        <button>Continue</button>
      </ServiceBookingDialog>,
    );
    fireEvent.mouseDown(screen.getByRole('button', { name: 'Continue' }));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(screen.getByRole('dialog').parentElement);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
