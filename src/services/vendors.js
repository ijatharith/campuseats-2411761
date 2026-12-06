import { collection, doc, onSnapshot, query, where, writeBatch } from 'firebase/firestore'
import { db } from '../firebase.js'

// Every subscribe function returns an unsubscribe function for useEffect cleanup.
export function subscribeToVendors(onData, onError) {
 return onSnapshot(
 collection(db, 'vendors'),
 (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
 onError,
 )
}
export function subscribeToVendor(vendorId, onData, onError) {
 return onSnapshot(
 doc(db, 'vendors', vendorId),
 (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
 onError,
 )
}
// Menus are a subcollection: vendors/{vendorId}/menu/{itemId}
// Personal feature (digit 1): the category filter runs IN the Firestore query.
// 'All' (or no category) drops the where() and listens to the whole menu.
export function subscribeToMenu(vendorId, category, onData, onError) {
 // TODO 1: copy subscribeToVendors, but listen to collection(db, 'vendors', vendorId, 'menu')
 const menuRef = collection(db, 'vendors', vendorId, 'menu')
 const q = category && category !== 'All'
 ? query(menuRef, where('category', '==', category))
 : menuRef
 return onSnapshot(
 q,
 (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
 onError,
 )
 // Hint: map each doc to ({ id: d.id, vendorId, ...d.data() }) so the cart knows the vendor.
}
// One-off: copy public/api/vendors.json into Firestore. A batch writes all or nothing.
export async function seedDemoData(vendors) {
 const batch = writeBatch(db)
 for (const { menu, id, ...vendor } of vendors) {
 // categories is stored on the vendor so the filter chips still show every
 // category even when the menu query only returns one of them.
 const categories = [...new Set(menu.map((item) => item.category))]
 batch.set(doc(db, 'vendors', id), { ...vendor, categories })
 for (const { id: itemId, ...item } of menu) {
 batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
 }
 }
 await batch.commit()
}
