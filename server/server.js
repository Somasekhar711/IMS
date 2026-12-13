import app from './app.js';

const secret = process.env.JWT_SECRET;
if (!secret) {
  console.error('Fatal: JWT_SECRET environment variable is required.');
  process.exit(1);
}
if (process.env.NODE_ENV === 'production' && (secret.length < 32 || secret === 'replace-me-with-a-long-random-string')) {
  console.error('Fatal: JWT_SECRET must be a strong secret (at least 32 characters) in production.');
  process.exit(1);
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
