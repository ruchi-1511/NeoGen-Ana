import { setSession } from '../src/api/client';
import * as remote from '../src/api/remote';
import { cancelPatient } from '../src/api/endpoints';
import { setList, getList, getCase, setCase } from '../src/offline/cache';
import { findItem } from '../src/offline/outbox';
import { isOnline } from '../src/offline/network';
import { mapPatient } from '../src/utils/apiMappers';

jest.mock('../src/api/remote', () => ({
  cancelPatient: jest.fn(async () => ({})),
  checkCredits: jest.fn(async () => ({})),
}));
jest.mock('../src/offline/network', () => ({ isOnline: jest.fn(() => true) }));
jest.mock('../src/offline/outbox', () => ({ findItem: jest.fn(async () => null) }));

describe('Cancel Procedure', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    setSession({ token: 't', email: 'h@x.com', userName: 'dr' });
    await setList('patients', [{ ID: '7', PP_Name: 'A', procedureCompleted: false }]);
    await setCase('7', { record: { ID: '7' }, base: { ID: '7' }, dirty: false });
  });

  it('shows a cancelled case as Cancelled, not Closed', () => {
    expect(mapPatient({ ID: 1, procedureCompleted: 'cancelled' }).status).toBe('Cancelled');
    expect(mapPatient({ ID: 1, procedureCompleted: true }).status).toBe('Closed');
    expect(mapPatient({ ID: 1, procedureCompleted: false }).status).toBe('Open');
  });

  it('sends the reason and marks the saved copy', async () => {
    await cancelPatient('7', '  Surgery postponed ');
    expect(remote.cancelPatient).toHaveBeenCalledWith('7', 'Surgery postponed');
    expect((await getList('patients'))[0].procedureCompleted).toBe('cancelled');
    expect((await getCase('7')).record.procedureCompleted).toBe('cancelled');
  });

  it('is refused offline and with changes still waiting', async () => {
    isOnline.mockReturnValueOnce(false);
    await expect(cancelPatient('7')).rejects.toThrow('online');
    findItem.mockResolvedValueOnce({ seq: 1 });
    await expect(cancelPatient('7')).rejects.toThrow('Upload');
    expect(remote.cancelPatient).not.toHaveBeenCalled();
  });

  it('says so when the server does not have it', async () => {
    remote.cancelPatient.mockRejectedValueOnce(Object.assign(new Error('x'), { status: 404 }));
    await expect(cancelPatient('7')).rejects.toThrow('not available');
    expect((await getList('patients'))[0].procedureCompleted).toBe(false);
  });
});
