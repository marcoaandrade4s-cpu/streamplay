// ⚠️ COLE AQUI a configuração do SEU projeto Firebase
// Firebase Console > Configurações do projeto > Seus apps > Web
const firebaseConfig = {
  apiKey: "AIzaSyB563R-3hQbaiUoTJkkh3s9tYw_zKVoQK0",
  authDomain: "streamplay-ca931.firebaseapp.com",
  projectId: streamplay-ca931",
  storageBucket: "streamplay-ca931.firebasestorage.app",
  messagingSenderId: "869592220298",
  appId: "1:869592220298:web:2835f2714c7c6863fe6373"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// 👑 E-MAIL DO ADMIN (você)
const ADMIN_EMAIL = "marcoaandrade4s@gmail.com";
