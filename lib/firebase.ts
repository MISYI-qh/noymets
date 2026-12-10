import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";

// Konfigurasi web Firebase bersifat publik. authDomain memakai domain sendiri
// (proxy /__/auth di next.config.ts) supaya layar Google tidak menampilkan nama firebase.
const cfg = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "AIzaSyBLE8tZFcD_Fnk8VbPexjnWbPz5mJJW8UY",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "noymets.my.id",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "noymets",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "1:91720295230:web:068a3dc78582d7cab6026f",
};

export function getFirebaseAuth(): Auth {
  return getAuth(getApps().length ? getApp() : initializeApp(cfg));
}

export function googleProvider() {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  return p;
}
