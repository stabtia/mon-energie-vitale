import { initializeApp, FirebaseApp } from 'firebase/app'
import {
  getFirestore,
  Firestore,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  limit,
  Timestamp,
} from 'firebase/firestore'
import {
  getAuth,
  Auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth'
import { GeneratedContent } from '@/types'

// Firebase configuration — replace with your own Firebase project credentials
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
}

let app: FirebaseApp | null = null
let db: Firestore | null = null
let auth: Auth | null = null

export const initFirebase = () => {
  if (!firebaseConfig.apiKey) return
  app = initializeApp(firebaseConfig)
  db = getFirestore(app)
  auth = getAuth(app)
}

export const getDB = (): Firestore => {
  if (!db) throw new Error('Firebase not initialized')
  return db
}

export const getFirebaseAuth = (): Auth => {
  if (!auth) throw new Error('Firebase Auth not initialized')
  return auth
}

export const saveContent = async (content: GeneratedContent): Promise<string> => {
  const firestore = getDB()
  const docRef = await addDoc(collection(firestore, 'contents'), {
    ...content,
    createdAt: Timestamp.fromDate(content.createdAt),
  })
  return docRef.id
}

export const fetchContents = async (limitCount = 50): Promise<GeneratedContent[]> => {
  const firestore = getDB()
  const q = query(collection(firestore, 'contents'), orderBy('createdAt', 'desc'), limit(limitCount))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => {
    const data = d.data()
    return {
      ...data,
      id: d.id,
      createdAt: (data.createdAt as Timestamp).toDate(),
    } as GeneratedContent
  })
}

export const updateContent = async (id: string, updates: Partial<GeneratedContent>): Promise<void> => {
  const firestore = getDB()
  await updateDoc(doc(firestore, 'contents', id), updates as Record<string, unknown>)
}

export const deleteContent = async (id: string): Promise<void> => {
  const firestore = getDB()
  await deleteDoc(doc(firestore, 'contents', id))
}

export const loginUser = async (email: string, password: string): Promise<User> => {
  const firebaseAuth = getFirebaseAuth()
  const credential = await signInWithEmailAndPassword(firebaseAuth, email, password)
  return credential.user
}

export const registerUser = async (email: string, password: string): Promise<User> => {
  const firebaseAuth = getFirebaseAuth()
  const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password)
  return credential.user
}

export const logoutUser = async (): Promise<void> => {
  const firebaseAuth = getFirebaseAuth()
  await signOut(firebaseAuth)
}

export const onAuthChange = (callback: (user: User | null) => void) => {
  if (!auth) return () => {}
  return onAuthStateChanged(auth, callback)
}
