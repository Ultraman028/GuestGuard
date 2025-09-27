
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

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
const setupInstructions = `# Local Setup Instructions

## Prerequisites
- Node.js (version 18 or higher)
- npm or yarn

## Setup Steps

1. Extract this zip file to your desired directory
2. Open terminal/command prompt in the project directory
3. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

4. Set up environment variables:
   - Create a \`.env\` file in the root directory
   - Add your database connection string:
     \`\`\`
     DATABASE_URL=your_postgresql_connection_string
     \`\`\`

5. Install MongoDB and Mongoose (if switching to MongoDB):
   \`\`\`bash
   npm install mongodb mongoose
   \`\`\`

6. Run the development server:
   \`\`\`bash
   npm run dev
   \`\`\`

7. Open your browser and go to: http://localhost:5000

## Notes
- This project was originally configured for Replit
- You may need to adjust the database configuration in \`server/db.ts\`
- The upload directory will be created automatically
- Make sure to update any hardcoded URLs or paths for your local environment

## Scripts Available
- \`npm run dev\` - Start development server
- \`npm run build\` - Build for production
- \`npm run start\` - Start production server
`;

archive.append(setupInstructions, { name: 'LOCAL_SETUP.md' });

// Create a local environment template
const envTemplate = `# Copy this file to .env and fill in your values

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/your_database

# Server Configuration
PORT=5000
NODE_ENV=development

# Add any other environment variables your app needs
`;

archive.append(envTemplate, { name: '.env.example' });

archive.finalize();
