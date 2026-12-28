import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot, getDocs, getDoc, query, where, orderBy } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword,
  onAuthStateChanged,
  sendSignInLinkToEmail, 
  isSignInWithEmailLink, 
  signInWithEmailLink,
  signOut as firebaseSignOut,
  type User
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { Product, Project, UserProfile, PlacedOrder, OrderStatus, ReturnRequest, VerifiedComponent, AppNotification } from '../types';

let appInstance: any = null;
let firestoreDb: any = null;
let firebaseStorageInstance: any = null;
let firebaseAuthInstance: any = null;

try {
  appInstance = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  if (appInstance) {
    firestoreDb = getFirestore(appInstance, firebaseConfig.firestoreDatabaseId || undefined);
    firebaseStorageInstance = getStorage(appInstance);
    firebaseAuthInstance = getAuth(appInstance);
  }
} catch (e) {
  console.warn('Firebase initialization notice:', e);
}

export const db = firestoreDb;
export const storage = firebaseStorageInstance;
export const auth = firebaseAuthInstance;

/**
 * Recursively removes `undefined` and function properties (which Firestore `setDoc` rejects).
 * Preserves primitives, Date, null, and arrays.
 */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined && typeof v !== 'function') {
        clean[k] = stripUndefined(v);
      }
    }
    return clean as T;
  }
  return value;
}

/**
 * If an admin uploads a large base64 `data:image/...` string (> 100 KB), upload it to
 * Firebase Storage and return the download URL so Firestore never hits its 1 MB doc limit.
 */
export async function uploadImageDataUrlToStorageIfNeeded(
  imageUrl: string | undefined,
  folder: 'products' | 'projects',
  itemId: string
): Promise<string> {
  if (!imageUrl || !imageUrl.startsWith('data:image/') || imageUrl.length < 100_000) {
    return imageUrl || '';
  }
  if (!storage) return imageUrl;
  try {
    const res = await fetch(imageUrl);
    const blob = await res.blob();
    const ext = (blob.type.split('/')[1] || 'jpg').replace(/[^a-z0-9]/gi, '') || 'jpg';
    const safeId = (itemId || 'item').replace(/[^a-zA-Z0-9_-]/g, '_');
    const storagePath = `${folder}/${safeId}-${Date.now()}.${ext}`;
    const downloadUrl = await uploadFileToFirebaseStorage(storagePath, blob);
    return downloadUrl || imageUrl;
  } catch (err) {
    console.warn('Image Storage upload fallback to inline URL:', err);
    return imageUrl;
  }
}

/**
 * Upload a product datasheet PDF (or document) directly to Firebase Storage and return its URL.
 */
export async function uploadDatasheetToStorage(
  file: File,
  itemId: string
): Promise<{ ok: boolean; url?: string; error?: string }> {
  if (!storage) {
    return { ok: false, error: 'Firebase Storage is not initialized.' };
  }
  try {
    const safeId = (itemId || 'product').replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `datasheets/${safeId}-${Date.now()}-${safeName}`;
    const storageRef = ref(storage, storagePath);
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type || 'application/pdf',
    });
    const downloadUrl = await getDownloadURL(snapshot.ref);
    return { ok: true, url: downloadUrl };
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'storage/unknown' || code === 'storage/bucket-not-found' || code === 'storage/object-not-found') {
      return {
        ok: false,
        error:
          'Firebase Storage is not enabled on this project yet (bucket returned 404). Click "Get started" under Firebase Console → Storage, or paste a direct PDF link instead.',
      };
    }
    if (code === 'storage/unauthorized') {
      return {
        ok: false,
        error:
          'Permission denied by Firebase Storage rules. Make sure your admin email is allowlisted in storage.rules and deployed.',
      };
    }
    return { ok: false, error: err?.message || 'Datasheet upload failed.' };
  }
}

// Admin email allowlist (UX gate; real enforcement lives in firestore.rules & storage.rules
// via Firebase Auth custom claim `admin: true` or the matching allowlisted email list).
const envAdminEmails = (((import.meta as any).env?.VITE_ADMIN_EMAILS as string) || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export const ADMIN_EMAIL_ALLOWLIST = Array.from(
  new Set([
    ...envAdminEmails,
    'admin@inceptionhardware.edu',
    'owner@inceptionhardware.com',
  ])
);

/**
 * Checks whether a signed-in Firebase Auth user is authorized as Store Admin.
 * Trusts Firebase custom claim `admin === true` or allowlisted admin email.
 */
export async function isFirebaseUserAdmin(user: User | null): Promise<boolean> {
  if (!user) return false;
  try {
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult.claims?.admin === true) return true;
  } catch (err) {
    console.warn('Unable to inspect Firebase ID token claims:', err);
  }
  const email = (user.email || '').trim().toLowerCase();
  return Boolean(email && ADMIN_EMAIL_ALLOWLIST.includes(email));
}

export interface AdminAuthProfile {
  uid: string;
  name: string;
  email: string;
  roleTitle: string;
  department: string;
  accessLevel: 'SuperAdmin' | 'StoreOwner';
}

function toAdminProfile(user: User): AdminAuthProfile {
  const email = (user.email || '').toLowerCase().trim();
  return {
    uid: user.uid,
    name: user.displayName || email.split('@')[0] || 'Store Admin',
    email,
    roleTitle: 'Verified Store Admin',
    department: 'Inception Labs Store',
    accessLevel: 'SuperAdmin',
  };
}

/**
 * Sign in to Store Admin with Firebase Email & Password authentication.
 */
export async function signInAdminWithEmailPassword(
  email: string,
  password: string
): Promise<AdminAuthProfile> {
  if (!auth) throw new Error('Firebase Authentication is not initialized.');
  const result = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  const allowed = await isFirebaseUserAdmin(result.user);
  if (!allowed) {
    await firebaseSignOut(auth);
    throw new Error('This account is not authorized for Store Admin access.');
  }
  return toAdminProfile(result.user);
}

/**
 * Sign in to Store Admin with Google OAuth via Firebase Authentication.
 */
export async function signInAdminWithGoogle(): Promise<AdminAuthProfile> {
  if (!auth) throw new Error('Firebase Authentication is not initialized.');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  const allowed = await isFirebaseUserAdmin(result.user);
  if (!allowed) {
    await firebaseSignOut(auth);
    throw new Error('This Google account is not authorized for Store Admin access.');
  }
  return toAdminProfile(result.user);
}

/**
 * Subscribes to real Firebase Auth state and verifies whether the active user is an admin.
 */
export function subscribeToAdminAuth(
  callback: (isAdmin: boolean, adminProfile: AdminAuthProfile | null) => void
) {
  if (!auth) {
    callback(false, null);
    return () => {};
  }
  return onAuthStateChanged(auth, async (fbUser: User | null) => {
    if (!fbUser) {
      callback(false, null);
      return;
    }
    const allowed = await isFirebaseUserAdmin(fbUser);
    callback(allowed, allowed ? toAdminProfile(fbUser) : null);
  });
}

/**
 * Signs out the active Firebase Auth session cleanly.
 */
export async function signOutFirebaseAuth(): Promise<void> {
  try {
    if (auth) await firebaseSignOut(auth);
  } catch (err) {
    console.warn('Firebase sign-out warning:', err);
  }
}

/**
 * 1-Click Google Sign-In via Firebase Auth
 */
export async function signInWithGoogle(): Promise<UserProfile | null> {
  try {
    if (!auth) throw new Error('Firebase Authentication is not initialized');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, provider);
    const fbUser = result.user;
    if (!fbUser) return null;

    const email = (fbUser.email || '').toLowerCase().trim();
    const cleanId = `usr-${email.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const userProfile: UserProfile = {
      id: cleanId,
      name: fbUser.displayName || email.split('@')[0] || '',
      email: email,
      phone: fbUser.phoneNumber || '',
      collegeName: '',
      department: '',
      yearOrRollNo: '',
      hostelAddress: '',
      isLoggedIn: true,
      emailVerified: fbUser.emailVerified,
      ...(fbUser.photoURL ? { avatarUrl: fbUser.photoURL } : {}),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await saveUserToFirestore(userProfile);
    return userProfile;
  } catch (err) {
    console.error('Firebase Google Sign-In error:', err);
    throw err;
  }
}

/**
 * Send Sign-In Link / Verification Email directly via Firebase Auth
 */
export async function sendEmailSignInLink(email: string): Promise<boolean> {
  try {
    if (!auth || !email) return false;
    const actionCodeSettings = {
      url: window.location.origin,
      handleCodeInApp: true,
    };
    await sendSignInLinkToEmail(auth, email.trim().toLowerCase(), actionCodeSettings);
    try {
      localStorage.setItem('emailForSignIn', email.trim().toLowerCase());
    } catch (e) {}
    console.log('[Firebase Auth] Verification email dispatched to:', email);
    return true;
  } catch (err) {
    console.warn('[Firebase Auth] sendSignInLinkToEmail notice:', err);
    return false;
  }
}

/**
 * Complete sign in if returning from Firebase email link
 */
export async function checkAndCompleteEmailSignIn(): Promise<UserProfile | null> {
  try {
    if (!auth) return null;
    if (isSignInWithEmailLink(auth, window.location.href)) {
      let email = localStorage.getItem('emailForSignIn');
      if (!email) {
        email = window.prompt('Please confirm your email address to complete sign in:');
      }
      if (email) {
        const result = await signInWithEmailLink(auth, email, window.location.href);
        const fbUser = result.user;
        const cleanId = `usr-${email.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')}`;
        const userProfile: UserProfile = {
          id: cleanId,
          name: fbUser.displayName || email.split('@')[0] || '',
          email: email.toLowerCase().trim(),
          phone: fbUser.phoneNumber || '',
          collegeName: '',
          department: '',
          yearOrRollNo: '',
          hostelAddress: '',
          isLoggedIn: true,
          emailVerified: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await saveUserToFirestore(userProfile);
        try { localStorage.removeItem('emailForSignIn'); } catch (e) {}
        return userProfile;
      }
    }
  } catch (err) {
    console.warn('Error completing email link sign in:', err);
  }
  return null;
}

/**
 * Upload a file (e.g. project image, student showcase photo, invoice) to Firebase Storage
 */
export async function uploadFileToFirebaseStorage(
  path: string,
  file: Blob | Uint8Array | ArrayBuffer
): Promise<string | null> {
  try {
    if (!storage) {
      console.warn('Firebase Storage is not initialized');
      return null;
    }
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadUrl = await getDownloadURL(snapshot.ref);
    return downloadUrl;
  } catch (err) {
    console.error('Failed to upload file to Firebase Storage:', err);
    return null;
  }
}

/**
 * Delete a file from Firebase Storage
 */
export async function deleteFileFromFirebaseStorage(path: string): Promise<boolean> {
  try {
    if (!storage) return false;
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
    return true;
  } catch (err) {
    console.error('Failed to delete file from Firebase Storage:', err);
    return false;
  }
}

const PRODUCTS_COLLECTION = 'products';
const USERS_COLLECTION = 'users';
const ORDERS_COLLECTION = 'orders';

// ================= USER PERSISTENCE ================= //

export async function saveUserToFirestore(user: UserProfile) {
  try {
    if (!db) return;
    const identifier = user.email || user.phone || user.id;
    if (!identifier && !user.name) return;
    const userDocId = user.id || `usr-${(identifier || user.name || 'user').toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')}`;
    const docRef = doc(db, USERS_COLLECTION, userDocId);
    await setDoc(docRef, stripUndefined({
      ...user,
      id: userDocId,
      updatedAt: new Date().toISOString(),
    }), { merge: true });
    console.log('[Firestore] User profile persisted to users collection:', userDocId);
  } catch (err) {
    console.error('Error saving user profile to Firestore:', err);
  }
}

export async function getUserFromFirestore(emailOrId: string): Promise<UserProfile | null> {
  try {
    if (!db || !emailOrId) return null;
    const cleanId = `usr-${emailOrId.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const directDoc = await getDoc(doc(db, USERS_COLLECTION, cleanId));
    if (directDoc.exists()) {
      return directDoc.data() as UserProfile;
    }
    const q = query(collection(db, USERS_COLLECTION), where('email', '==', emailOrId.toLowerCase()));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs[0].data() as UserProfile;
    }
  } catch (err) {
    console.warn('Error fetching user from Firestore:', err);
  }
  return null;
}

export function subscribeToAllUsers(onUpdate: (users: UserProfile[]) => void) {
  try {
    if (!db) return () => {};
    const colRef = collection(db, USERS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        const list: UserProfile[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ ...docSnap.data(), id: docSnap.id } as UserProfile);
        });
        onUpdate(list);
      },
      (err) => {
        console.warn('Firestore all users subscription error:', err);
      }
    );
  } catch (e) {
    console.warn('Failed to attach all users listener:', e);
    return () => {};
  }
}

// ================= ORDERS PERSISTENCE ================= //

export async function saveOrderToFirestore(order: PlacedOrder): Promise<{ ok: boolean; error?: string }> {
  try {
    if (!db || !order.orderId) {
      return { ok: false, error: 'Firestore is not initialized or orderId is missing.' };
    }
    const docRef = doc(db, ORDERS_COLLECTION, order.orderId);
    await setDoc(docRef, stripUndefined({
      ...order,
      updatedAt: new Date().toISOString(),
    }), { merge: true });
    console.log('[Firestore] Order persisted to orders collection:', order.orderId);
    return { ok: true };
  } catch (err: any) {
    console.error('Error saving order to Firestore:', err);
    return { ok: false, error: err?.message || 'Firestore write failed' };
  }
}

export function subscribeToUserOrders(email: string, onUpdate: (orders: PlacedOrder[]) => void) {
  try {
    if (!db || !email) return () => {};
    const normalizedEmail = email.trim().toLowerCase();
    const colRef = collection(db, ORDERS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        const list: PlacedOrder[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as PlacedOrder;
          if (
            data.buyer?.email?.trim().toLowerCase() === normalizedEmail ||
            data.userEmail?.trim().toLowerCase() === normalizedEmail
          ) {
            list.push({ ...data, orderId: data.orderId || docSnap.id });
          }
        });
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        onUpdate(list);
      },
      (err) => {
        console.warn('Firestore user orders subscription error:', err);
      }
    );
  } catch (e) {
    console.warn('Failed to attach user orders listener:', e);
    return () => {};
  }
}

export async function fetchAllOrdersFromFirestore(): Promise<{
  ok: boolean;
  orders: PlacedOrder[];
  error?: string;
}> {
  try {
    if (!db) {
      return { ok: false, orders: [], error: 'Firestore is not initialized.' };
    }
    const snap = await getDocs(collection(db, ORDERS_COLLECTION));
    const list: PlacedOrder[] = [];
    snap.forEach((docSnap) => {
      list.push({ ...(docSnap.data() as PlacedOrder), orderId: docSnap.id });
    });
    list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    return { ok: true, orders: list };
  } catch (err: any) {
    console.warn('Firestore fetch all orders error:', err);
    return {
      ok: false,
      orders: [],
      error: err?.code ? `${err.code}: ${err.message}` : err?.message || 'Failed to fetch orders',
    };
  }
}

export function subscribeToAllOrders(
  onUpdate: (orders: PlacedOrder[]) => void,
  onError?: (error: string) => void
) {
  try {
    if (!db) return () => {};
    const colRef = collection(db, ORDERS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        const list: PlacedOrder[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ ...(docSnap.data() as PlacedOrder), orderId: docSnap.id });
        });
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        onUpdate(list);
      },
      (err: any) => {
        console.warn('Firestore all orders subscription error:', err);
        if (onError) {
          onError(err?.code ? `${err.code}: ${err.message}` : err?.message || 'Orders listener error');
        }
      }
    );
  } catch (e: any) {
    console.warn('Failed to attach all orders listener:', e);
    if (onError) onError(e?.message || 'Failed to attach orders listener');
    return () => {};
  }
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus,
  ownerNotes?: string,
  statusHistory?: { status: OrderStatus; timestamp: string; note?: string }[]
) {
  try {
    if (!db || !orderId) return;
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    await setDoc(docRef, stripUndefined({
      status,
      ...(ownerNotes !== undefined ? { ownerNotes } : {}),
      ...(statusHistory ? { statusHistory } : {}),
      updatedAt: new Date().toISOString(),
    }), { merge: true });
  } catch (err) {
    console.error('Error updating order status in Firestore:', err);
  }
}

export async function updateOrderDeliveryEtaInFirestore(
  orderId: string,
  estimatedDeliveryDate: string,
  estimatedDeliveryTime: string,
  trackingNote?: string
) {
  try {
    if (!db || !orderId) return;
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    await setDoc(
      docRef,
      stripUndefined({
        estimatedDeliveryDate,
        estimatedDeliveryTime,
        ...(trackingNote !== undefined ? { trackingNote } : {}),
        updatedAt: new Date().toISOString(),
      }),
      { merge: true }
    );
  } catch (err) {
    console.error('Error updating order delivery ETA in Firestore:', err);
  }
}

export async function submitReturnRequestInFirestore(
  orderId: string,
  returnRequest: ReturnRequest,
  itemProductId?: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    if (!db || !orderId) {
      return { ok: false, error: 'Firestore is not initialized or orderId is missing.' };
    }
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    const payload = itemProductId
      ? {
          returnRequests: { [itemProductId]: returnRequest },
          updatedAt: new Date().toISOString(),
        }
      : {
          returnRequest,
          updatedAt: new Date().toISOString(),
        };
    await setDoc(docRef, stripUndefined(payload), { merge: true });
    return { ok: true };
  } catch (err: any) {
    console.error('Error submitting return request in Firestore:', err);
    return { ok: false, error: err?.message || 'Failed to submit return request.' };
  }
}

export async function updateReturnRequestStatusInFirestore(
  orderId: string,
  returnRequest: ReturnRequest,
  ownerNotes?: string,
  itemProductId?: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    if (!db || !orderId) {
      return { ok: false, error: 'Firestore is not initialized or orderId is missing.' };
    }
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    const payload = itemProductId
      ? {
          returnRequests: { [itemProductId]: returnRequest },
          ...(ownerNotes !== undefined ? { ownerNotes } : {}),
          updatedAt: new Date().toISOString(),
        }
      : {
          returnRequest,
          ...(ownerNotes !== undefined ? { ownerNotes } : {}),
          updatedAt: new Date().toISOString(),
        };
    await setDoc(docRef, stripUndefined(payload), { merge: true });
    return { ok: true };
  } catch (err: any) {
    console.error('Error updating return request in Firestore:', err);
    return { ok: false, error: err?.message || 'Failed to update return request.' };
  }
}

export async function updateOrderAddressInFirestore(
  orderId: string,
  updatedBuyer: PlacedOrder['buyer']
): Promise<{ ok: boolean; error?: string }> {
  try {
    if (!db || !orderId) {
      return { ok: false, error: 'Firestore is not initialized or orderId is missing.' };
    }
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    await setDoc(
      docRef,
      stripUndefined({
        buyer: updatedBuyer,
        updatedAt: new Date().toISOString(),
      }),
      { merge: true }
    );
    return { ok: true };
  } catch (err: any) {
    console.error('Error updating order address in Firestore:', err);
    return { ok: false, error: err?.message || 'Failed to update delivery address.' };
  }
}

export async function cancelOrderInFirestore(orderId: string, cancellationReason: string, cancelledBy: 'student' | 'owner' | 'system' = 'student') {
  try {
    if (!db || !orderId) return;
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    await setDoc(docRef, {
      status: 'Cancelled' as OrderStatus,
      cancellationReason,
      cancelledBy,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } catch (err) {
    console.error('Error cancelling order in Firestore:', err);
  }
}

export async function deleteOrderFromFirestore(orderId: string) {
  try {
    if (!db || !orderId) return;
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    await deleteDoc(docRef);
  } catch (err) {
    console.error('Error deleting order from Firestore:', err);
  }
}

// ================= PRODUCTS PERSISTENCE ================= //

// Subscribe to real-time products updates from Cloud Firestore
export function subscribeToProducts(onUpdate: (products: Product[]) => void) {
  try {
    if (!db) return () => {};
    const colRef = collection(db, PRODUCTS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const items: Product[] = [];
          snapshot.forEach((docSnap) => {
            items.push({ ...docSnap.data(), id: docSnap.id } as Product);
          });
          onUpdate(items);
        }
      },
      (err) => {
        console.warn('Firestore products subscription error:', err);
      }
    );
  } catch (e) {
    console.warn('Failed to attach Firestore listener:', e);
    return () => {};
  }
}

// Save or update all products in Firestore
export async function syncAllProductsToFirestore(products: Product[]) {
  try {
    if (!db) return;
    for (const p of products) {
      const docRef = doc(db, PRODUCTS_COLLECTION, p.id);
      await setDoc(docRef, stripUndefined(p), { merge: true });
    }
  } catch (err) {
    console.error('Error syncing products to Firestore:', err);
  }
}

// Save a single product
export async function saveProductToFirestore(product: Product) {
  try {
    if (!db) return;
    const docRef = doc(db, PRODUCTS_COLLECTION, product.id);
    await setDoc(docRef, stripUndefined(product), { merge: true });
  } catch (err) {
    console.error('Error saving product to Firestore:', err);
  }
}

// Delete a product
export async function deleteProductFromFirestore(productId: string) {
  try {
    if (!db) return;
    const docRef = doc(db, PRODUCTS_COLLECTION, productId);
    await deleteDoc(docRef);
  } catch (err) {
    console.error('Error deleting product from Firestore:', err);
  }
}

// Seed initial dataset if collection is currently empty
export async function seedProductsToFirestoreIfEmpty(initialProducts: Product[]) {
  try {
    if (!db) return;
    const colRef = collection(db, PRODUCTS_COLLECTION);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      for (const p of initialProducts) {
        const docRef = doc(db, PRODUCTS_COLLECTION, p.id);
        await setDoc(docRef, stripUndefined(p));
      }
    }
  } catch (err) {
    console.warn('Error checking/seeding Firestore products:', err);
  }
}

// ================= PROJECTS PERSISTENCE ================= //

const PROJECTS_COLLECTION = 'projects';
const STORE_CONFIG_COLLECTION = 'store_config';

export function subscribeToProjects(onUpdate: (projects: Project[]) => void) {
  try {
    if (!db) return () => {};
    const colRef = collection(db, PROJECTS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const items: Project[] = [];
          snapshot.forEach((docSnap) => {
            items.push({ ...docSnap.data(), id: docSnap.id } as Project);
          });
          onUpdate(items);
        }
      },
      (err) => {
        console.warn('Firestore projects subscription error:', err);
      }
    );
  } catch (e) {
    console.warn('Failed to attach Firestore projects listener:', e);
    return () => {};
  }
}

export async function saveProjectToFirestore(project: Project): Promise<boolean> {
  try {
    if (!db || !project.id) return false;
    const docRef = doc(db, PROJECTS_COLLECTION, project.id);
    await setDoc(docRef, stripUndefined(project), { merge: true });
    return true;
  } catch (err) {
    console.error('Error saving project to Firestore:', err);
    return false;
  }
}

export async function deleteProjectFromFirestore(projectId: string): Promise<boolean> {
  try {
    if (!db || !projectId) return false;
    await deleteDoc(doc(db, PROJECTS_COLLECTION, projectId));
    return true;
  } catch (err) {
    console.error('Error deleting project from Firestore:', err);
    return false;
  }
}

export async function seedProjectsToFirestoreIfEmpty(initialProjects: Project[]) {
  try {
    if (!db) return;
    const colRef = collection(db, PROJECTS_COLLECTION);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      for (const proj of initialProjects) {
        const docRef = doc(db, PROJECTS_COLLECTION, proj.id);
        await setDoc(docRef, stripUndefined(proj));
      }
    }
  } catch (err) {
    console.warn('Error checking/seeding Firestore projects:', err);
  }
}

// ================= STORE CONFIG (COUPONS, BANNERS, CATEGORIES, REVIEWS) ================= //

export function subscribeToStoreConfigDoc<T>(
  key: 'coupons' | 'banners' | 'categories' | 'reviews',
  onUpdate: (items: T[]) => void
) {
  try {
    if (!db) return () => {};
    const docRef = doc(db, STORE_CONFIG_COLLECTION, key);
    return onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data?.items)) {
            onUpdate(data.items as T[]);
          }
        }
      },
      (err) => {
        console.warn(`Firestore store_config/${key} listener error:`, err);
      }
    );
  } catch (e) {
    console.warn(`Failed to subscribe to store_config/${key}:`, e);
    return () => {};
  }
}

export async function saveStoreConfigDoc<T>(
  key: 'coupons' | 'banners' | 'categories' | 'reviews',
  items: T[]
): Promise<boolean> {
  try {
    if (!db) return false;
    const docRef = doc(db, STORE_CONFIG_COLLECTION, key);
    await setDoc(
      docRef,
      stripUndefined({
        items,
        updatedAt: new Date().toISOString(),
      }),
      { merge: true }
    );
    return true;
  } catch (err) {
    console.error(`Error saving store_config/${key} to Firestore:`, err);
    return false;
  }
}

// ==========================================
// ELECTRONICS COMPONENT KNOWLEDGE BASE
// ==========================================
export const COMPONENTS_COLLECTION = 'components';

/**
 * Subscribe to real-time verified components from Firestore
 */
export function subscribeToComponents(callback: (components: VerifiedComponent[]) => void) {
  try {
    if (!db) {
      callback([]);
      return () => {};
    }
    const colRef = collection(db, COMPONENTS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        const list: VerifiedComponent[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...(docSnap.data() as any) });
        });
        callback(list);
      },
      (err) => {
        console.warn('Firestore components subscription notice:', err);
        callback([]);
      }
    );
  } catch (e) {
    console.warn('Firestore subscribeToComponents error:', e);
    callback([]);
    return () => {};
  }
}

/**
 * Save or update a verified component in Firestore
 */
export async function saveComponentToFirestore(component: VerifiedComponent): Promise<boolean> {
  try {
    if (!db) return false;
    const cleanId = component.id || `comp-${component.partNumber.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const docRef = doc(db, COMPONENTS_COLLECTION, cleanId);
    const dataToSave = {
      ...component,
      id: cleanId,
      updatedAt: new Date().toISOString(),
      createdAt: component.createdAt || new Date().toISOString(),
    };
    await setDoc(docRef, stripUndefined(dataToSave), { merge: true });
    return true;
  } catch (err) {
    console.error('Error saving component to Firestore:', err);
    return false;
  }
}

/**
 * Delete a component from Firestore
 */
export async function deleteComponentFromFirestore(componentId: string): Promise<boolean> {
  try {
    if (!db) return false;
    const docRef = doc(db, COMPONENTS_COLLECTION, componentId);
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    console.error('Error deleting component from Firestore:', err);
    return false;
  }
}

/**
 * Seed initial verified component catalog to Firestore if empty
 */
export async function seedComponentsToFirestoreIfEmpty(initialComponents: VerifiedComponent[]) {
  try {
    if (!db) return;
    const colRef = collection(db, COMPONENTS_COLLECTION);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      console.log('[Firestore] Seeding verified component library...');
      for (const comp of initialComponents) {
        const cleanId = comp.id || `comp-${comp.partNumber.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
        const docRef = doc(db, COMPONENTS_COLLECTION, cleanId);
        await setDoc(docRef, { ...comp, id: cleanId });
      }
      console.log(`[Firestore] Successfully seeded ${initialComponents.length} verified components.`);
    }
  } catch (err) {
    console.warn('Error checking/seeding Firestore components:', err);
  }
}

// ==========================================
// USER & BROADCAST NOTIFICATIONS
// ==========================================
export const NOTIFICATIONS_COLLECTION = 'notifications';

export function subscribeToNotifications(onUpdate: (notifications: AppNotification[]) => void) {
  try {
    if (!db) return () => {};
    const colRef = collection(db, NOTIFICATIONS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        const list: AppNotification[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ ...(docSnap.data() as AppNotification), id: docSnap.id });
        });
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        onUpdate(list);
      },
      (err) => {
        console.warn('Firestore notifications listener error:', err);
      }
    );
  } catch (e) {
    console.warn('Failed to attach notifications listener:', e);
    return () => {};
  }
}

export async function sendNotificationToFirestore(
  notification: Omit<AppNotification, 'id' | 'createdAt'> & { id?: string; createdAt?: string }
): Promise<{ ok: boolean; error?: string }> {
  try {
    if (!db) return { ok: false, error: 'Firestore is not initialized.' };
    const id = notification.id || `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const payload: AppNotification = {
      ...notification,
      id,
      ...(notification.targetEmail ? { targetEmail: notification.targetEmail.trim().toLowerCase() } : {}),
      createdAt: notification.createdAt || new Date().toISOString(),
    };
    await setDoc(doc(db, NOTIFICATIONS_COLLECTION, id), stripUndefined(payload));
    return { ok: true };
  } catch (err: any) {
    console.error('Error sending notification to Firestore:', err);
    return { ok: false, error: err?.message || 'Failed to send notification.' };
  }
}

export async function deleteNotificationFromFirestore(id: string): Promise<boolean> {
  try {
    if (!db || !id) return false;
    await deleteDoc(doc(db, NOTIFICATIONS_COLLECTION, id));
    return true;
  } catch (err) {
    console.error('Error deleting notification from Firestore:', err);
    return false;
  }
}

