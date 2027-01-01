// `node --import test/helpers/startup-recorder.mjs bin/100x.mjs ...` appends every resolved file: URL to the file named by
// X100_MODULE_LOG, so test/startup-modules.test.mjs can read back which repository modules a CLI call loaded.
import { register } from 'node:module';

if (process.env.X100_MODULE_LOG) register('./startup-hook.mjs', import.meta.url);
