import fs from 'fs-extra';
import path from 'path';
import Handlebars from 'handlebars';
import { globby } from 'globby';
import { fileURLToPath } from 'url';

// const __dirname = path.resolve();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const main = async ({ output }) => {
  const pkgPath = path.join(process.cwd(), 'package.json');
  if (!(await fs.pathExists(pkgPath))) {
    console.error('❌ package.json not found. Make sure you run this inside a project.');
    process.exit(1);
  }

  const pkg = await fs.readJSON(pkgPath);
  const dependencies = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
  };

  const isReact = !!dependencies.react;
  const isCRA = !!pkg.dependencies?.['react-scripts'];
  const isVite = !!dependencies.vite;
  const isNext = !!dependencies.next;

  const stateManagement = [];
  if (dependencies.redux || dependencies['@reduxjs/toolkit']) stateManagement.push('Redux');
  if (dependencies.zustand) stateManagement.push('Zustand');
  if (dependencies.recoil) stateManagement.push('Recoil');

  const styling = [];
  if (dependencies.tailwindcss) styling.push('Tailwind CSS');
  if (dependencies.bootstrap) styling.push('Bootstrap');
  if (dependencies.sass) styling.push('SASS');

  const router = dependencies['react-router-dom'] ? 'React Router' : null;

  const files = await globby(['src/**/*'], {
    onlyFiles: true,
    cwd: process.cwd(),
  });

  const folderTree = files
    .map(f => `- ${f}`)
    .join('\n');

    const templatePath = path.join(__dirname, 'template/readme.hbs');
    const template = await fs.readFile(templatePath, 'utf8');
    
  const compiled = Handlebars.compile(template);

  const result = compiled({
    projectName: pkg.name,
    description: pkg.description || 'No description available.',
    techStack: Object.keys(pkg.dependencies || {}),
    scripts: pkg.scripts,
    folderTree,
    license: pkg.license || 'MIT',
    isReact,
    isVite,
    isCRA,
    isNext,
    router,
    stateManagement,
    styling
  });

  await fs.writeFile(output, result);
  console.log('✅ README.md generated successfully!');
};

export default main;
