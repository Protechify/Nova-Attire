// Start Expo with only the frontend environment file loaded by Node.
// Backend/database credentials remain outside the Expo project directory.
process.env.EXPO_NO_DOTENV = '1';
require('expo/bin/cli');
