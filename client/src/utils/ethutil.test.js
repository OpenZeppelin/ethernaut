import { getInstanceGas } from './ethutil';

const mockNetwork = (estimateGas) => ({ web3: { eth: { estimateGas } } });
const tx = { from: '0x1', to: '0x2', data: '0x', value: '0' };

describe('getInstanceGas', () => {
  it('estimates with the same tx params as the real send', async () => {
    const estimateGas = jest.fn().mockResolvedValue(100000);
    await getInstanceGas(mockNetwork(estimateGas), tx, 1);
    expect(estimateGas).toHaveBeenCalledWith(tx);
  });

  it('adds a buffer to the estimate', async () => {
    const gas = await getInstanceGas(mockNetwork(async () => 2682425), tx, 810000);
    expect(gas).toBe(Math.ceil(2682425 * 1.2));
  });

  it('never goes below the static instanceGas limit', async () => {
    const gas = await getInstanceGas(mockNetwork(async () => 100000), tx, 810000);
    expect(gas).toBe(810000);
  });

  it('caps the limit at the per-transaction gas cap', async () => {
    const gas = await getInstanceGas(mockNetwork(async () => 15455483), tx, 6480000);
    expect(gas).toBe(16777216);
  });

  it('falls back to the static limit when estimation fails', async () => {
    const estimateGas = async () => { throw new Error('execution reverted'); };
    const gas = await getInstanceGas(mockNetwork(estimateGas), tx, 810000);
    expect(gas).toBe(810000);
  });
});
