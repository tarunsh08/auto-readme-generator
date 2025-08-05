#!/usr/bin/env node

import { program } from 'commander';
import main from '../dist/main.js';

program
  .version('1.0.0')
  .description('Auto-generate a README for your project')
  .option('-o, --output <path>', 'Output path for README', 'README.md')
  .action((options) => {
    main(options).catch(console.error);
  });

program.parse(process.argv);
