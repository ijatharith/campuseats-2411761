import { collection, doc, onSnapshot, query, where, serverTimestamp, writeBatch,
    updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '../firebase.js'
// One order per vendor in the cart, all in a single batch.
export async function placeOrders(user, cart, details) {
    const byVendor = new Map()
    for (const line of cart) {
        const lines = byVendor.get(line.item.vendorId) ?? []
        byVendor.set(line.item.vendorId, [...lines, line])
    }
    const batch = writeBatch(db)
    for (const [vendorId, lines] of byVendor) {
        const ref = doc(collection(db, 'orders')) // new document, auto id
        batch.set(ref, {
            studentUid: user.uid,
            studentName: details.name,
            mahallah: details.mahallah,
            pickupTime: details.pickupTime,
            vendorId,
            vendorName: lines[0].item.vendorName,
            // Week 7: the shop owner's uid, so the vendor can query their orders
            vendorOwnerUid: lines[0].item.vendorOwnerUid ?? null,
            items: lines.map(({ item, qty }) => ({
                itemId: item.id, name: item.name, price:
                    item.price, qty
            })),
            total: lines.reduce((sum, { item, qty }) => sum + item.price * qty, 0),
            status: 'Received',
            createdAt: serverTimestamp(),
        })
    }
    await batch.commit()
}

// Update: change ONE field. The other fields of the order stay as they are.
export function changePickupTime(orderId, pickupTime) {
 return updateDoc(doc(db, 'orders', orderId), { pickupTime })
}
// Delete: remove the whole document.
export function cancelOrder(orderId) {
 // TODO 5: return deleteDoc(...) for the document orders/{orderId}
 return deleteDoc(doc(db, 'orders', orderId))
 // Hint: the same doc(db, 'orders', orderId) as changePickupTime
}
export function subscribeToMyOrders(uid, onData, onError) {
    // TODO 3: const q = query(collection(db, 'orders'), where(...)) only this student's orders
    // Hint: the field is 'studentUid' and it must equal uid.
    return onSnapshot(
       query(collection(db, 'orders'), where('studentUid', '==', uid)),
        (snapshot) => {
            const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
            // newest first; sorted here because where() + orderBy() on another field needs an index
            orders.sort((a, b) => (b.createdAt?.toMillis?.() ?? Date.now()) -
                (a.createdAt?.toMillis?.() ?? Date.now()))
            onData(orders)
        },
        onError,
    )
}

export const STATUSES = ['Received', 'Preparing', 'Ready', 'Collected']

// Week 7: a vendor's incoming orders (vendorOwnerUid is set in placeOrders)
export function subscribeToVendorOrders(ownerUid, onData, onError) {
 const q = query(collection(db, 'orders'), where('vendorOwnerUid', '==', ownerUid))
 return onSnapshot(q, (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
onError)
}
export const updateOrderStatus = (orderId, status) => updateDoc(doc(db, 'orders',
orderId), { status })
