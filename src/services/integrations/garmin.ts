// TODO: Implement Garmin Connect API integration in v2
// OAuth2 flow + activity sync

export const garminApi = {
  async connect(): Promise<void> {
    throw new Error('Garmin Connect integration à venir');
  },

  async disconnect(): Promise<void> {
    throw new Error('Garmin Connect integration à venir');
  },

  async syncActivities(): Promise<void> {
    throw new Error('Garmin Connect integration à venir');
  },
};
