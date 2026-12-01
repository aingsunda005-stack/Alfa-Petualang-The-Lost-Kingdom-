# Alfa Petualang — Version 2 UI & account shell

## Run locally

```sh
npm install
npm run dev
npm run lint
npm run build
```

## Firebase Authentication and Cloud Save

Copy `.env.example` to `.env.local` and fill in the Firebase Web App values. In Firebase Console, enable Google and Email/Password sign-in and configure the authorized domains. The app deliberately keeps Google/email sign-in and cloud sync disabled when required Firebase values are missing. Guest mode is local-only and does not claim account/cloud success.

Firestore save documents are stored at `users/{uid}/saves/primary`. Add the rules below in Firestore Rules. A user can access only their own save document; never accept a UID from client input as authorization.

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/saves/{saveId} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

Guest save data and profile data use IndexedDB; passwords and Firebase tokens are not copied into app storage. Existing game save formats are not overwritten by migration code; `gameData` is reserved for integration with the original game save adapter. Cloud conflict replacement prompts for confirmation and creates a local backup first.

## Events and game integration status

Event cards currently use clearly labeled local demo data in `src/App.tsx`. Their participate/detail actions do not claim rewards or imply online persistence. Manage the local banner list in `demoEvents`; a trusted backend is required for live event administration and rewards.

This repository's tracked files contained only the root app config and a 3.5 MB source ZIP (no tracked `src/` files or extracted game runtime). This commit adds the account/UI shell but cannot safely claim integration with the game systems embedded in that archive. The existing ZIP is left untouched. Connect the original game's save and navigation APIs before shipping gameplay or cloud migration. Phaser is retained as a project dependency.
