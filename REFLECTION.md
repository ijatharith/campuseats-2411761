# Week 1 reflection

Answer each question in 1–3 sentences, in your own words.

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?

   Imperatively is when I write every step myself to find the element, create new elements, change their text and add or remove them whenever something changes. Declaratively is when I only describe what the page should look like for the current data, and React works out which DOM changes are needed when the data changes.

2. Why must a component name start with a capital letter?

   JSX uses the first letter to tell components apart from HTML tags. And because if I write `<menuList />` it is treated as an HTML tag called "menulist" that does not exist, while `<MenuList />` tells React to call my `MenuList` function.

3. What does a fragment <>...</> do, and why not just use a <div>?

   A component can only return one parent element, and a fragment groups several elements without adding anything to the page. And using `<div>` would add an extra element to the DOM, which can break layouts such as a grid or flex container and clutters the HTML.

4. Name one benefit of splitting the UI into small components.

   Each component can be reused. In CampusEats I write `VendorCard` once and use it for every vendor in the list, so a fix in that one file updates every card.

# Week 6

Answer each question in 4–8 sentences, in your own words.

1. Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page. Name the functions in your own code that run, and say why you never call setOrders yourself.

   When I click Place order, `CheckoutForm` first runs `validate`, and only if there are no errors it calls `onPlaceOrder`, which is `handlePlaceOrder` in `CartPage.jsx`. `handlePlaceOrder` calls `await placeOrders(user, cart, details)` from `services/orders.js`. `placeOrders` groups the cart lines by `vendorId` in a `Map`, then adds one new order document per vendor to a `writeBatch`, with `studentUid`, the items, the total, `status: 'Received'` and `createdAt: serverTimestamp()`, and `batch.commit()` writes them all at once (all or nothing). If that works, `clearCart()` empties the cart and `navigate('/orders')` opens the Orders page; if it fails, the `catch` shows the error instead. On the Orders page, `useMyOrders` has already started a listener with `subscribeToMyOrders`, which is `onSnapshot` on a query `where('studentUid', '==', uid)`. Firestore pushes the new order to that listener, the callback sorts the orders newest first and calls `setOrders`, and React re-renders the list. I never call `setOrders` myself because the listener does it for every change, whether it comes from my own write, another browser, or the console. That is also why `createdAt` shows "just now" for a moment: the listener fires before the server has filled in the timestamp.

2. Why is orders a top-level collection, and why does each order copy vendorName and each item's name and price instead of storing only IDs?

   `orders` is top-level because an order belongs to a student as much as to a vendor, and the Orders page needs "all my orders from every shop" in one query. With a top-level collection that is just one `where('studentUid', '==', uid)`; if orders were a subcollection under each vendor, I would have to query every vendor separately. It also leaves room for a vendor page later that queries `where('vendorId', '==', id)` on the same collection. Each order copies `vendorName` and the item `name` and `price` because an order is a record of what was bought at that moment. If the shop later changes a price or deletes an item, the old order must still show what the student actually paid, so it cannot just point at the current menu document. Copying also means the Orders page can draw every order from the order documents alone, without extra reads for each vendor and item. The cost is that the same name is stored in more than one place, but for a receipt that is what we want.

3. Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it? Paste that line.

   My feature is digit 1, filter by category. Each menu item at `vendors/{vendorId}/menu/{itemId}` has a `category` field (for example `"Pizza"`), and each vendor document at `vendors/{vendorId}` has a `categories` array that `seedDemoData` builds from its menu. I needed the array because once the menu is filtered in the query, only one category comes back, so the chips cannot be worked out from the menu any more. The line in `src/services/vendors.js` that reads the filtered menu is:

   ```js
   ? query(menuRef, where('category', '==', category))
   ```

   When "All" is picked the query is just `menuRef`, with no `where`. Picking a chip changes the `category` dependency of the effect in `useVendor`, so React stops the old `onSnapshot` listener and starts a new query, and if I change an item's `category` in the console it appears or disappears live.

## Bugs I hit this week (M2 section 4.3)

- **Home page crashed with "Cannot read properties of undefined (reading 'indexOf')".** Cause: I put the `useVendor` code (one vendor + menu) into `useVendors.js`, so HomePage called it without an id and `doc(db, 'vendors', undefined)` failed. Fix: two separate hooks, `useVendors()` for the list and `useVendor(id)` for one shop.
- **Menu was empty / crashed after TODO 1.** Cause: a typo (`vendorI`) and `snap.exists()`, which only exists on a single document, not a collection. Fix: map `snapshot.docs` like `subscribeToVendors`.
- **"Cannot read properties of undefined (reading 'menu')" on the vendor page.** Cause: my old `MenuList` expects a `vendor` prop, but VendorPage passed `items`. Fix: pass the props `MenuList` actually uses.
- **"useAuth is not defined" on the cart page, and the old order code still running.** Cause: missing imports, and my Week 4 `handlePlaceOrder` was still below the new one with the same name, so it replaced it. Fix: added the imports and deleted the old function.
- **Cancel order would not delete.** Cause: `deleteDoc(db, 'orders', orderId)`; `deleteDoc` needs a document reference. Fix: `deleteDoc(doc(db, 'orders', orderId))`.

# Week 7

Answer each question in 4–8 sentences, in your own words.

1. Copy one rule from your firestore.rules (the order or the menu rule) and explain it line by line: who is allowed, and which condition stops everyone else.

   ```
   allow create: if signedIn()
     && request.resource.data.studentUid == request.auth.uid
     && request.resource.data.status == 'Received'
     && request.resource.data.vendorOwnerUid == vendorOwner(request.resource.data.vendorId);
   ```

   This is my order `create` rule (TODO 4), and all four lines must be true. `signedIn()` checks `request.auth != null`, so a visitor who is not logged in cannot place an order at all. The second line compares the `studentUid` written in the new order (`request.resource.data`) with the uid Firebase Auth proved for this request, so I cannot place an order in another student's name. The third line makes every order start as `'Received'`, which stops a student from creating an order that already says `'Ready'` or `'Collected'`. The last line uses my `vendorOwner()` function to `get()` the shop document and compares its real `ownerUid` with the `vendorOwnerUid` on the order. Without it, a student could write any uid there and send the order to the wrong dashboard, because `VendorOrders` queries `where('vendorOwnerUid', '==', uid)`. So the only person allowed is a signed-in student creating a fresh order for themselves, pointed at the shop's real owner. If any line is false the whole write is rejected with `permission-denied`.

2. For users, vendors, menu and orders: who can read and who can write each one, according to your rules?

   | Collection | Who can read | Who can write |
   |---|---|---|
   | `users/{uid}` | that user, or an admin | **create**: only yourself, and only with `role: 'student'`. **update**: yourself without changing `role`, or an admin (who can change it). **delete**: admin |
   | `vendors/{id}` | anyone if `approved == true` (even logged out); the owner sees their own pending shop; admin sees all | **create**: a signed-in user for themselves with `approved: false`, or an admin. **update**: the owner, but not `approved` or `ownerUid`; or an admin. **delete**: admin |
   | `vendors/{id}/menu/{item}` | anyone | only the shop's owner (`vendorOwner(vendorId) == request.auth.uid`) or an admin |
   | `orders/{id}` | the student who placed it, the shop's owner (`vendorOwnerUid`), or an admin | **create**: the student, as in Q1. **update**: the owner may change only `status`; the student may change only `pickupTime` while it is `'Received'`. **delete**: the student while it is `'Received'` |

   The pattern is that reading is wide for public things (approved shops and menus, so guests can browse) and narrow for private things (profiles and orders). Writing always needs the right uid or the admin role, and the role itself lives in `users/{uid}`, which a student cannot change. Approving a shop is admin-only because a vendor cannot change `approved` on their own shop. Admins can read every order but my rules do not let them change or delete one.

3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?

   React only runs in the student's own browser, so they control it completely. `RoleRoute` and the role links in `Header` only decide what my code draws: a student who opens `/dashboard` sees "This page is for vendor accounts", but nothing stops them pressing F12 and calling `updateDoc(doc(db, 'vendors', id, 'menu', itemId), { price: 1 })` from the console. The Firebase SDK then sends that request straight to Firestore with their real login token, and my React code is never asked. What actually stops it is `firestore.rules`, which Google checks on its own servers for every single request, whatever app or console it came from. My menu rule allows a write only if `isAdmin()` or `vendorOwner(vendorId) == request.auth.uid`, and `request.auth.uid` comes from the verified token, so a student cannot fake it. Because the student's uid is not the shop's `ownerUid`, the write fails with `permission-denied`. I showed this in the Rules Playground (`fig-2-2-playground-denied.png`: a student update on a menu price is denied), and the same rule protects `category` for my personal feature (`fig-3-2-feature-rule.png`). Hiding buttons keeps the UI tidy; the rules are the lock.

## Bugs I hit this week (M2 section 4.3)

- **No `users` collection in Firestore.** Cause: I typed the new AuthProvider code into my old `campuseats-week5-starter` folder, pasted after the component's closing `}`, while my real `campuseats` AuthProvider never called `ensureUserProfile`. Fix: put the new effect and `profile`/`role` inside the AuthProvider of the right project.
- **Blank page after B2.** Cause: `subscribeToVendors` was declared twice in `vendors.js` (old and new), which is a syntax error. Fix: deleted the old one.
- **Syntax error in `orders.js`.** Cause: I wrote `batch.set(vendorOwnerUid: ...)` as its own line. Fix: `vendorOwnerUid` is one more field inside the existing `batch.set(ref, { ... })`.
- **Lines broken by copying from the PDF.** `'Fill in all three fields.'` in BecomeVendorPage and `${i.name}` in VendorOrders were split over two lines; the second still ran but showed "1× $ {i.name}" on the dashboard. The same thing broke `firestore.rules`. Fix: joined the lines.
- **Dashboard menu would crash.** Cause: my `subscribeToMenu` takes `(vendorId, category, ...)` since Week 6, but the sheet's MenuManager passed only `[vendorId]`. Fix: `[vendorId, 'All']`.
- **Role pages broke.** Cause: `RoleRoute` imported `useAuth` from the starter folder (a different context, so `role` was always empty) and used `s.includes`; Header had `useAuth()` and the links above the component. Fix: correct imports, `roles.includes(role)`, and everything inside the components.
