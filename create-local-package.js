
import fs from 'fs';
import path from 'path';
import archiver from 'archiver';

// Create a zip file with all project files
const output = fs.createWriteStream('project-local.zip');
const archive = archiver('zip', {
  zlib: { level: 9 }
});

output.on('close', function() {
  console.log('✅ Project packaged successfully!');
  console.log(`📦 Total size: ${archive.pointer()} bytes`);
  console.log('🎉 Download "project-local.zip" to run locally');
});

archive.on('error', function(err) {
  throw err;
});

archive.pipe(output);

// Add all project files except node_modules, .git, and other unnecessary files
archive.glob('**/*', {
  ignore: [
    'node_modules/**',
    '.git/**',
    '*.zip',
    '.replit',
    'replit.nix',
    'create-local-package.js'
  ]
});

// Create local setup instructions
const setupInstructions = `# Local Setup Instructions for VS Code

## Prerequisites
- Node.js (version 18 or higher)
- npm or yarn
- VS Code

## Setup Steps

1. Extract this zip file to your desired directory
2. Open the project folder in VS Code
3. Open terminal in VS Code (Terminal → New Terminal)
4. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

5. Set up environment variables:
   - Create a \`.env\` file in the root directory
   - Add your database connection string:
     \`\`\`
     DATABASE_URL=your_postgresql_connection_string
     \`\`\`

6. Run the development server:
   \`\`\`bash
   npm run dev
   \`\`\`

7. Open your browser and go to: http://localhost:5000

## VS Code Extensions (Recommended)
- TypeScript and JavaScript Language Features
- Tailwind CSS IntelliSense
- ES7+ React/Redux/React-Native snippets
- Prettier - Code formatter
- Auto Rename Tag

## Project Structure
- \`client/\` - React frontend application
- \`server/\` - Express backend server
- \`shared/\` - Shared types and schemas
- \`uploads/\` - File upload directory

## Available Scripts
- \`npm run dev\` - Start development server with hot reload
- \`npm run build\` - Build for production
- \`npm run start\` - Start production server
- \`npm run check\` - Type checking

## Database Options
This project supports both PostgreSQL and MongoDB:
- For PostgreSQL: Use the existing Drizzle ORM setup
- For MongoDB: The mongoose package is already installed

## Notes
- The development server runs on port 5000
- Hot reload is enabled for both frontend and backend
- File uploads are stored in the \`uploads/\` directory
- All TypeScript files are properly configured for VS Code IntelliSense
`;

archive.append(setupInstructions, { name: 'LOCAL_SETUP.md' });

// Create a local environment template
const envTemplate = `# Copy this file to .env and fill in your values

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/your_database

# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB (if using MongoDB instead)
MONGODB_URI=mongodb://localhost:27017/your_database

# Add any other environment variables your app needs
SESSION_SECRET=your_random_session_secret_here
`;

archive.append(envTemplate, { name: '.env.example' });

// Create VS Code workspace settings
const vscodeSettings = {
  "typescript.preferences.includePackageJsonAutoImports": "auto",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "tailwindCSS.includeLanguages": {
    "typescript": "typescript",
    "typescriptreact": "typescriptreact"
  },
  "files.associations": {
    "*.css": "tailwindcss"
  }
};

archive.append(JSON.stringify(vscodeSettings, null, 2), { name: '.vscode/settings.json' });

archive.finalize();
