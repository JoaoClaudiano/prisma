/**
 * One-shot pipeline runner.
 * Usage: node run.js
 */
import { runPipeline } from './backend/pipeline.js';

runPipeline().catch(err => {
  console.error('[run] Fatal error:', err);
  process.exit(1);
});

