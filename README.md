# AI Chatbot

Chatbot with Firebase email/password login, Groq replies and Vercel hosting.

## Setup
1. **Firebase:** create a project, enable Authentication > Sign-in method > Email/Password,
   add a Web app, and paste its config into `public/firebase-config.js`.
2. **Groq:** create an API key at https://console.groq.com/keys
3. **GitHub:** create an empty repository, then run:

       git init
       git add .
       git commit -m "AI chatbot"
       git branch -M main
       git remote add origin https://github.com/YOUR_NAME/ai-chatbot.git
       git push -u origin main

4. **Vercel:** Add New > Project, import the repo (preset: Other), and add environment variables:
   - `GROQ_API_KEY`: your Groq key
   - `FIREBASE_API_KEY`: the `apiKey` from your Firebase config
   - `GROQ_MODEL` (optional): defaults to `openai/gpt-oss-20b`

   Then click Deploy. Redeploy if you change variables later.
5. **Firebase:** add your `*.vercel.app` domain under Authentication > Settings > Authorized domains.

## Run locally
    npx vercel link
    npx vercel env pull
    npx vercel dev
