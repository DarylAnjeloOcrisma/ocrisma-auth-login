import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, GithubAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBrXNizldY80gpMJdicv_vhG_xbKSNk2c4",
  authDomain: "ocrisma-auth-main-bc728.firebaseapp.com",
  projectId: "ocrisma-auth-main-bc728",
  storageBucket: "ocrisma-auth-main-bc728.firebasestorage.app",
  messagingSenderId: "303430717607",
  appId: "1:303430717607:web:d3ac9237db8a733d87cb82",
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const githubProvider = new GithubAuthProvider();

export { auth, googleProvider, githubProvider };
