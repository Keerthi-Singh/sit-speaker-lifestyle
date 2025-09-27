# Speaker Lifecycle Management Platform

A comprehensive React + TypeScript + Vite application for managing speakers, events, and conference logistics. Built with Tailwind CSS for modern, responsive design and React Router for seamless navigation.

## Features

### 🎤 Speaker Management
- **Speaker Dashboard**: Overview of proposals, upcoming events, and activity
- **Proposal Submission**: Comprehensive form for speakers to submit talk proposals
- **Profile Management**: Detailed speaker profiles with bio, specialties, and experience

### 📊 Event Organization
- **Organizer Dashboard**: Manage events, review proposals, and track speakers
- **Agenda Management**: Dynamic event schedules with time slots and room assignments
- **Communication Center**: Integrated messaging system for speaker-organizer communication

### 🚀 Modern Tech Stack
- **React 18** with TypeScript for type-safe development
- **Vite** for lightning-fast development and building
- **Tailwind CSS** for utility-first styling
- **React Router** for client-side routing
- **Firebase** for backend services (Auth, Firestore, Storage)

### 🔐 Firebase Integration
- **Authentication**: Email/password + Google OAuth
- **Firestore**: Real-time database for user profiles, proposals, events
- **Storage**: File uploads for presentations, documents, avatars
- **Analytics**: User engagement tracking

## Routes

The application includes the following main routes:

1. **Landing Page** (`/`) - Welcome page with navigation to dashboards
2. **Login Page** (`/login`) - Authentication with email/password and Google OAuth
3. **Speaker Dashboard** (`/speaker-dashboard`) - Speaker's main control panel
4. **Organizer Dashboard** (`/organizer-dashboard`) - Event organizer's management interface
5. **Proposal Form** (`/proposal-form`) - Submit new speaking proposals
6. **Agenda Page** (`/agenda`) - View event schedules and sessions
7. **Communication Center** (`/communication`) - Messaging and notifications
8. **Profile Page** (`/profile`) - User profile management

## 🔧 Installation & Setup

```bash
# Clone the repository
git clone [repository-url]
cd sit-speaker-lifecycle

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🔐 Firebase Configuration

The application is pre-configured with Firebase services:

### Authentication Providers
- **Email/Password**: Traditional email registration and login
- **Google OAuth**: One-click Google sign-in
- **User Profiles**: Automatic profile creation in Firestore

### Firestore Collections
- `users` - User profiles and authentication data
- `proposals` - Speaker proposals and submissions
- `events` - Event information and schedules
- `messages` - Communication between users
- `speakers` - Speaker-specific data
- `organizers` - Organizer-specific data

### Firebase Storage
- Profile pictures and avatars
- Presentation files and documents
- Event media and resources

### Available Firebase Functions
```typescript
// Authentication
import { authFunctions } from './config/firebase';
await authFunctions.signInWithEmail(email, password);
await authFunctions.signInWithGoogle();
await authFunctions.signOut();

// Firestore Operations
import { firestoreFunctions } from './config/firebase';
await firestoreFunctions.createDocument('users', userData);
await firestoreFunctions.getDocument('users', userId);
await firestoreFunctions.updateDocument('users', userId, updates);

// Storage Operations
import { storageFunctions } from './config/firebase';
await storageFunctions.uploadFile(file, 'avatars/user123.jpg');
await storageFunctions.getDownloadURL('avatars/user123.jpg');
```

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
