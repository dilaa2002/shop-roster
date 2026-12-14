
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCwN0AU_on58qT-jee2vKaH-9gd_SePktA",
  authDomain: "daily-roster-93b1b.firebaseapp.com",
  projectId: "daily-roster-93b1b",
  storageBucket: "daily-roster-93b1b.firebasestorage.app",
  messagingSenderId: "869885478886",
  appId: "1:869885478886:web:d13808978b2be832403827",
  measurementId: "G-SEESYKCW2B"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
