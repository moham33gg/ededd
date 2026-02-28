// =====================================================
//  IMPACT Conference — Firebase Configuration
//  Replace the config below with your Firebase project
// =====================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyA84vMbB9fyqyfNcWuiDkh66TfphvN2_YU",
    authDomain: "menossa-d7171.firebaseapp.com",
    projectId: "menossa-d7171",
    storageBucket: "menossa-d7171.firebasestorage.app",
    messagingSenderId: "355161888991",
    appId: "1:355161888991:web:34ccf1b89ad55cf7ce316a",
    measurementId: "G-0KSZ3SJCCX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db, collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, orderBy, serverTimestamp };

/**
 * Generic Fetch Function
 */
export async function fetchData(collectionName, sortBy = "createdAt") {
    try {
        const q = query(collection(db, collectionName), orderBy(sortBy, "desc"));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error(`Error fetching ${collectionName}:`, error);
        return [];
    }
}

/**
 * Submit a registration to Firestore
 */
export async function submitRegistration(formData) {
    try {
        const docRef = await addDoc(collection(db, "registrations"), {
            ...formData,
            createdAt: serverTimestamp(),
            status: "pending"
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error("Registration error:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Submit a contact message to Firestore
 */
export async function submitContact(formData) {
    try {
        const docRef = await addDoc(collection(db, "contacts"), {
            ...formData,
            createdAt: serverTimestamp(),
            read: false
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error("Contact error:", error);
        return { success: false, error: error.message };
    }
}
