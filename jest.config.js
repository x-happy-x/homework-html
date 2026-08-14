module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  moduleNameMapper: {
    '\\.(css)$': '<rootDir>/src/test/styleMock.js',
    '\\.(png|jpe?g|gif|svg)$': '<rootDir>/src/test/fileMock.js',
  },
};
