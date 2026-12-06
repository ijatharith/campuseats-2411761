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
