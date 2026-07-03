import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCKvF-8gh7Q0A-7zmACfHWHgz7L0_z94ok",
  authDomain: "pipeline-8ba8c.firebaseapp.com",
  projectId: "pipeline-8ba8c",
  storageBucket: "pipeline-8ba8c.firebasestorage.app",
  messagingSenderId: "1086531631963",
  appId: "1:1086531631963:web:10ab1c69fe7aa07546387e",
  measurementId: "G-710248HYE4"
};

// Evita que o Next.js inicialize o Firebase duas vezes durante os reloads locais
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Inicializa o Analytics de forma segura apenas no lado do cliente (navegador)
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) getAnalytics(app);
  });
}

// Exporta o que o projeto realmente precisa para as telas funcionarem
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;