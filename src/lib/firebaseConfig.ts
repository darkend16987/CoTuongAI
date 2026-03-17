import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
    projectId: 'cotuong-ai',
    appId: '1:578110423885:web:dba53e38e5d145c641ed04',
    storageBucket: 'cotuong-ai.firebasestorage.app',
    apiKey: 'AIzaSyBzPmp6xuouTS_NUtmxvd6OoOtooRl676Q',
    authDomain: 'cotuong-ai.firebaseapp.com',
    messagingSenderId: '578110423885',
    databaseURL: 'https://cotuong-ai-default-rtdb.asia-southeast1.firebasedatabase.app',
};

// Initialize Firebase (prevent re-initialization in dev hot reload)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getDatabase(app);

export { app, db };
