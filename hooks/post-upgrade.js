#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const LOG_PREFIX = '[hxa-connect post-upgrade]';
const configPath = path.join(process.env.HOME, 'zylos/components/hxa-connect/config.json');

if (!fs.existsSync(configPath)) {
  console.log(`${LOG_PREFIX} No config file found, nothing to migrate.`);
  console.log(`${LOG_PREFIX} Complete!`);
  process.exit(0);
}

try {
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const migrations = [];
  let migrated = false;

  // Migration: deprecate display_name field
  //
  // The field is no longer read by the service, but we preserve the user's
  // value under `_legacy_display_name` rather than dropping it outright, so
  // anyone who hand-set it can recover the value if needed. Re-running this
  // migration is a no-op once display_name is gone.
  if (config.display_name !== undefined) {
    config._legacy_display_name = config.display_name;
    delete config.display_name;
    migrations.push('Removed deprecated display_name (preserved as _legacy_display_name)');
    migrated = true;
  }

  if (migrated) {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    console.log(`${LOG_PREFIX} Config migrated:`);
    migrations.forEach((m) => console.log(`  - ${m}`));
  } else {
    console.log(`${LOG_PREFIX} No migrations needed.`);
  }
} catch (err) {
  console.error(`${LOG_PREFIX} post-upgrade failed:`, err.message);
  process.exit(1);
}

console.log(`${LOG_PREFIX} Complete!`);
