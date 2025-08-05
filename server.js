require('dotenv').config();
  const app = require('./src/app');

try {
  const PORT = process.env.PORT || 3003;

  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
  });

} catch (err) {
  console.error('❌ Server failed to start:', err.message);
}
