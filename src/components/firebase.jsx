// firebase.js
import { initializeApp } from "firebase/app";
import { getDatabase, ref, set } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyAPVHj-3MtKhOOxGPXHOQVkZgmDCICrv2o",
    authDomain: "robopilot-cjmfp.firebaseapp.com",
    databaseURL: "https://robopilot-cjmfp-default-rtdb.firebaseio.com",
    projectId: "robopilot-cjmfp",
    storageBucket: "robopilot-cjmfp.firebasestorage.app",
    messagingSenderId: "27274783626",
    appId: "1:27274783626:web:730082c7cc46418a22f673"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

export { database, ref, set };
