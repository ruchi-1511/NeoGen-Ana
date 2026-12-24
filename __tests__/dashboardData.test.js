import React, { useEffect } from 'react';
import renderer, { act } from 'react-test-renderer';

jest.mock('@react-navigation/native', () => {
  const R = require('react');
  return { useFocusEffect: cb => R.useEffect(cb, [cb]) };
});
jest.mock('../src/api/endpoints', () => ({
  getPatients: jest.fn(),
  getAppointments: jest.fn(),
  getTodos: jest.fn(),
  getCreditHistory: jest.fn(),
  checkCredits: jest.fn(),
}));

const endpoints = require('../src/api/endpoints');
const useDashboardData = require('../src/hooks/useDashboardData').default;

const flush = () => act(async () => { await Promise.resolve(); });

describe('useDashboardData', () => {
  const mount = () => {
    const seen = { current: null };
    const Probe = () => {
      const data = useDashboardData();
      useEffect(() => {
        seen.current = data;
      });
      return null;
    };
    act(() => {
      renderer.create(<Probe />);
    });
    return seen;
  };

  beforeEach(() => {
    endpoints.getPatients.mockResolvedValue([
      { ID: 'P1', PP_Name: 'Asha', PP_Age: '30', PP_Sex: 'Female' },
    ]);
    endpoints.getAppointments.mockResolvedValue([
      { ID: 'A1', patientName: 'Ravi', date: '2999-01-01', from: '09:00', to: '1', status: 'Open' },
    ]);
    endpoints.getCreditHistory.mockResolvedValue([{ credits: 10, type: 'Added' }]);
    endpoints.checkCredits.mockResolvedValue({
      sufficient: true,
      totalCredits: 10,
      usedCredits: 7,
      remainingCredits: 3,
    });
  });

  test('Credits shows what is left after used credits, falling back to the top-up history', async () => {
    const seen = mount();
    await flush();
    await flush();
    expect(seen.current.credits).toBe(3);
    expect(seen.current.creditCheck).toEqual({ sufficient: true, total: 10, used: 7, remaining: 3 });

    // A server without the check: the balance from the history, as before.
    endpoints.checkCredits.mockRejectedValue(new Error('Not found'));
    await act(async () => {
      await seen.current.reload();
    });
    expect(seen.current.credits).toBe(10);
  });

  test('Credits is unknown, not 0, when neither the server nor the phone has a number', async () => {
    endpoints.checkCredits.mockRejectedValue(new Error('No connection'));
    endpoints.getCreditHistory.mockRejectedValue(new Error('No connection'));
    const seen = mount();
    await flush();
    await flush();
    expect(seen.current.loaded).toBe(true);
    expect(seen.current.credits).toBeNull();
  });

  test('a failed call keeps that card\'s earlier list and names the card in the error', async () => {
    const seen = mount();
    await flush();
    await flush();
    expect(seen.current.appointments).toHaveLength(1);
    expect(seen.current.error).toBe('');

    endpoints.getAppointments.mockRejectedValue(new Error('The server took too long to respond.'));
    await act(async () => {
      await seen.current.reload();
    });
    await flush();
    expect(seen.current.appointments).toHaveLength(1);
    expect(seen.current.procedures).toHaveLength(1);
    expect(seen.current.error).toBe(
      'Could not refresh appointments. The server took too long to respond.',
    );
  });
});
