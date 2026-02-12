import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrderForm } from '../components/OrderForm';

// Mock fetch globally
const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

const mockCatalog = {
  item_1: { name: 'Wireless Mouse', price: 75000 },
  item_2: { name: 'Mechanical Keyboard', price: 250000 },
};

describe('OrderForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default: catalog fetch returns mock data
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockCatalog,
    });
  });

  it('should render the form with customer fields', async () => {
    render(<OrderForm />);

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit order/i })).toBeInTheDocument();
  });

  it('should allow adding and removing item rows', async () => {
    render(<OrderForm />);
    const user = userEvent.setup();

    // Initially one item row
    const addBtn = screen.getByText('+ Add Item');
    await user.click(addBtn);

    // Should now have 2 item selects
    const selects = screen.getAllByRole('combobox');
    expect(selects.length).toBe(2);

    // Remove button should appear when >1 item
    const removeBtn = screen.getAllByLabelText(/remove item/i);
    expect(removeBtn.length).toBe(2);

    await user.click(removeBtn[0]);

    // Back to 1
    expect(screen.getAllByRole('combobox').length).toBe(1);
  });

  it('should show success state for a confirmed order', async () => {
    const user = userEvent.setup();
    render(<OrderForm />);

    // Wait for catalog to load
    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    // Fill customer info
    await user.type(screen.getByLabelText(/name/i), 'Juan Dela Cruz');
    await user.type(screen.getByLabelText(/email/i), 'juan@example.com');

    // Select an item
    await user.selectOptions(screen.getByRole('combobox'), 'item_1');

    // Mock the POST /orders response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        orderId: 'ord_abc123',
        status: 'CONFIRMED',
        total: 75000,
      }),
    });

    await user.click(screen.getByRole('button', { name: /submit order/i }));

    await waitFor(() => {
      expect(screen.getByText(/order confirmed/i)).toBeInTheDocument();
      expect(screen.getByText(/ord_abc123/)).toBeInTheDocument();
    });
  });

  it('should show rejected state', async () => {
    const user = userEvent.setup();
    render(<OrderForm />);

    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/name/i), 'Juan');
    await user.type(screen.getByLabelText(/email/i), 'juan@example.com');
    await user.selectOptions(screen.getByRole('combobox'), 'item_2');

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        orderId: 'ord_xyz789',
        status: 'REJECTED',
        reason: 'ORDER_TOTAL_TOO_HIGH',
      }),
    });

    await user.click(screen.getByRole('button', { name: /submit order/i }));

    await waitFor(() => {
      expect(screen.getByText(/order rejected/i)).toBeInTheDocument();
      expect(screen.getByText(/ORDER_TOTAL_TOO_HIGH/)).toBeInTheDocument();
    });
  });

  it('should show error state on network failure', async () => {
    const user = userEvent.setup();
    render(<OrderForm />);

    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/name/i), 'Juan');
    await user.type(screen.getByLabelText(/email/i), 'juan@example.com');
    await user.selectOptions(screen.getByRole('combobox'), 'item_1');

    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    await user.click(screen.getByRole('button', { name: /submit order/i }));

    await waitFor(() => {
      expect(screen.getByText(/failed to connect/i)).toBeInTheDocument();
    });
  });

  it('should show validation error from server', async () => {
    const user = userEvent.setup();
    render(<OrderForm />);

    await waitFor(() => {
      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/name/i), 'Juan');
    await user.type(screen.getByLabelText(/email/i), 'juan@example.com');
    await user.selectOptions(screen.getByRole('combobox'), 'item_1');

    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        errors: [{ field: 'items', message: 'At least one item must be provided' }],
      }),
    });

    await user.click(screen.getByRole('button', { name: /submit order/i }));

    await waitFor(() => {
      expect(screen.getByText(/at least one item/i)).toBeInTheDocument();
    });
  });
});
