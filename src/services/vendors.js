import { collection, doc, onSnapshot, query, where, addDoc, updateDoc, deleteDoc, writeBatch,
 serverTimestamp, arrayUnion } from 'firebase/firestore'
import { db } from '../firebase.js'

const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }))

// Every subscribe function returns an unsubscribe function for useEffect cleanup.
// (subscribeToVendors is further down: Week 7 version, approved shops only.)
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
 // Week 7: seeded shops are approved demo shops with no owner yet.
 batch.set(doc(db, 'vendors', id), { ...vendor, categories, approved: true, ownerUid: null })
 for (const { id: itemId, ...item } of menu) {
 batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
 }
 }
 await batch.commit()
}

// Students only see approved stalls (and the rules only allow that query).
export function subscribeToVendors(onData, onError) {
 // TODO 2: const q = query(collection(db, 'vendors'), where(...)) approved must be true
 const q = query(collection(db, 'vendors'), where('approved', '==', true))
 return onSnapshot(q, (s) => onData(list(s)), onError)
}
export function subscribeToMyVendor(uid, onData, onError) {
 const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
 return onSnapshot(q, (s) => onData(list(s)[0] ?? null), onError)
}
export function subscribeToPendingVendors(onData, onError) {
 const q = query(collection(db, 'vendors'), where('approved', '==', false))
 return onSnapshot(q, (s) => onData(list(s)), onError)
}
export function applyAsVendor(user, { name, location, openHours }) {
 return addDoc(collection(db, 'vendors'), {
 name, location, openHours, isOpen: false,
 approved: false, ownerUid: user.uid, createdAt: serverTimestamp(),
 })
}
// Approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor) {
 const batch = writeBatch(db)
 batch.update(doc(db, 'vendors', vendor.id), { approved: true })
 batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
 await batch.commit()
}
export const setVendorOpen = (vendorId, isOpen) => updateDoc(doc(db, 'vendors',
vendorId), { isOpen })
// Personal feature (digit 1), Week 7: the vendor chooses each item's category.
// The filter chips on VendorPage come from vendors/{id}.categories, so every write
// that sets a category also adds it to that list (arrayUnion skips duplicates).
// One batch: item and category list change together, or not at all.
// Rules: the menu write and the vendor update are both owner-only (firestore.rules).
export async function addMenuItem(vendorId, item) {
 const batch = writeBatch(db)
 const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
 batch.set(ref, { ...item, photoUrl: item.photoUrl || null, available: true })
 batch.update(doc(db, 'vendors', vendorId), { categories: arrayUnion(item.category) })
 await batch.commit()
}
export async function setItemCategory(vendorId, itemId, category) {
 const batch = writeBatch(db)
 batch.update(doc(db, 'vendors', vendorId, 'menu', itemId), { category })
 batch.update(doc(db, 'vendors', vendorId), { categories: arrayUnion(category) })
 await batch.commit()
}
export const setItemAvailable = (vendorId, itemId, available) =>
 updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available })
export const deleteMenuItem = (vendorId, itemId) => deleteDoc(doc(db, 'vendors',
vendorId, 'menu', itemId))
// seedDemoData: change ONE line so seeded shops are approved demo shops:
// batch.set(doc(db, 'vendors', id), { ...vendor, approved: true, ownerUid: null })
