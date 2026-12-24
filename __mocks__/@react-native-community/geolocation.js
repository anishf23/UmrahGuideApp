export default {
  requestAuthorization: jest.fn((success => success && success())),
  getCurrentPosition: jest.fn((success =>
    success &&
    success({
      coords: {
        latitude: 21.4225,
        longitude: 39.8262,
        altitude: 0,
        accuracy: 10,
        altitudeAccuracy: 10,
        heading: 0,
        speed: 0,
      },
      timestamp: Date.now(),
    }))),
  watchPosition: jest.fn(() => 0),
  clearWatch: jest.fn(),
  stopObserving: jest.fn(),
  setRNConfiguration: jest.fn(),
};
