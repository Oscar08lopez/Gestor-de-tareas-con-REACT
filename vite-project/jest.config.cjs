module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },
  moduleNameMapper: {
    '\\.(css)$': '<rootDir>/src/test/styleMock.js',
  },
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.js'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
}
