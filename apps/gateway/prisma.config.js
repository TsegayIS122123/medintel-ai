const fs = require('node:fs');
const path = require('node:path');
const { defineConfig, env } = require('@prisma/config');

const rootEnvPath = path.resolve(__dirname, '..', '..', '.env');
if (fs.existsSync(rootEnvPath)) {
  const envContents = fs.readFileSync(rootEnvPath, 'utf8');
  for (const line of envContents.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...rest] = line.split('=');
    if (!key || process.env[key]) continue;
    const value = rest.join('=').trim().replace(/^"|"$/g, '');
    process.env[key] = value;
  }
}

module.exports = defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    url: env('DATABASE_URL'),
  },
  migrations: {
    path: './prisma/migrations',
  },
});