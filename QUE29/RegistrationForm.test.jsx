import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RegistrationForm } from './RegistrationForm';

describe('RegistrationForm', () => {
  test('displays validation errors and does not call API on invalid input', async () => {
    const user = userEvent.setup();
    const mockApi = jest.fn();

    render(<RegistrationForm onSubmitApi={mockApi} />);

    // Submit with invalid email
    await user.type(screen.getByLabelText(/email/i), 'invalid-email');
    await user.type(screen.getByLabelText(/password/i), 'short');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/valid email address/i);
    expect(mockApi).not.toHaveBeenCalled();

    // Fix email, test short password validation
    await user.clear(screen.getByLabelText(/email/i));
    await user.type(screen.getByLabelText(/email/i), 'rajat@example.com');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/at least 8 characters/i);
    expect(mockApi).not.toHaveBeenCalled();
  });

  test('submits valid data and shows success message', async () => {
    const user = userEvent.setup();
    const mockApi = jest.fn().mockResolvedValueOnce({ id: 1 });

    render(<RegistrationForm onSubmitApi={mockApi} />);

    await user.type(screen.getByLabelText(/email/i), 'rajat@example.com');
    await user.type(screen.getByLabelText(/password/i), 'StrongPass123');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(mockApi).toHaveBeenCalledTimes(1);
    expect(mockApi).toHaveBeenCalledWith({
      email: 'rajat@example.com',
      password: 'StrongPass123',
    });
    expect(await screen.findByRole('status')).toHaveTextContent(/registration successful/i);
  });

  test('displays error message when API request fails', async () => {
    const user = userEvent.setup();
    const mockApi = jest.fn().mockRejectedValueOnce(new Error('Email already in use'));

    render(<RegistrationForm onSubmitApi={mockApi} />);

    await user.type(screen.getByLabelText(/email/i), 'taken@example.com');
    await user.type(screen.getByLabelText(/password/i), 'StrongPass123');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/email already in use/i);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});