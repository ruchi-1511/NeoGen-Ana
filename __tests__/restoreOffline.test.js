import React, { useEffect } from 'react';
import renderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setSession } from '../src/api/client';
import { isWorkOffline, setWorkOffline } from '../src/offline/network';
import { setStore } from '../src/offline/store';
import { createMemoryStore } from '../src/offline/memoryStore';
import { setMeta, WORK_OFFLINE_META } from '../src/offline/cache';
import { AuthProvider, useAuth } from '../src/context/AuthContext';

jest.mock('../src/api/endpoints', () => ({
  login: jest.fn(),
  getUsers: jest.fn(() => Promise.resolve([])),
}));

afterEach(() => setWorkOffline(false));

test('a restored login has "Work offline" back on before any screen can see the user', async () => {
  const saved = { token: 't', email: 'h@x.com', userName: 'dr' };
  setStore(createMemoryStore());
  setSession(saved);
  await setMeta(WORK_OFFLINE_META, { on: true });
  setSession(null);
  await AsyncStorage.setItem('userdata', JSON.stringify(saved));

  // What the first screen would see when it mounts.
  let offlineAtFirstUser = null;
  const Probe = () => {
    const { user } = useAuth();
    useEffect(() => {
      if (user && offlineAtFirstUser === null) offlineAtFirstUser = isWorkOffline();
    }, [user]);
    return null;
  };
  await act(async () => {
    renderer.create(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
  });

  expect(offlineAtFirstUser).toBe(true);
});
