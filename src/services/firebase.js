import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDm0zFBPOFRnaJoAHHH-aDUM4ocWxyFseU",
  authDomain: "ouvidoriaifpe.firebaseapp.com",
  projectId: "ouvidoriaifpe",
  storageBucket: "ouvidoriaifpe.firebasestorage.app",
  messagingSenderId: "315282624159",
  appId: "1:315282624159:web:02df777754dc3d8ea79caa",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let authInstance;
try {
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  authInstance = getAuth(app);
}

export const auth = authInstance;
export const db = getFirestore(app);
