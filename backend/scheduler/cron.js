/**
 * Scheduler — runs the pipeline every hour via node-cron.
 *
 * Cron expression: '0 * * * *'  → top of every hour
 *
 * Usage:
 *   node backend/scheduler/cron.js
 *
 * The scheduler also triggers an initial run on startup so the library
 * is populated immediately (no need to wait up to 60 minutes).
 */

import cron from 'node-cron';
import { runPipeline } from '../pipeline.js';
import { invalidateCache } from '../api/server.js';

const CRON_EXPR = '0 * * * *'; // every hour on the hour

async function executePipeline() {
  try {
    console.log(`[cron] Pipeline triggered at ${new Date().toISOString()}`);
    await runPipeline();
    invalidateCache();
    console.log('[cron] Pipeline completed successfully');
  } catch (err) {
    console.error('[cron] Pipeline error:', err);
  }
}

// Run once immediately on startup
executePipeline();

// Schedule recurring runs
cron.schedule(CRON_EXPR, executePipeline);
console.log(`[cron] Scheduler active — pipeline runs at ${CRON_EXPR}`);
