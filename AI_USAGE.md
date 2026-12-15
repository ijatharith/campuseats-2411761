# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).

## Week 1
- Tool(s):
- What I asked for:
- What I kept, changed or rejected, and why:
- One thing the AI got wrong and how I fixed it:

## Week 2
- Tool(s): Antigravity (Gemini)
- What I asked for: Why my CampusEats website was showing a completely blank white screen.
- What I kept, changed or rejected, and why: I kept the explanation and fix. The screen was blank because of a crash: the main `App.jsx` file passed a function called `onAdd` to `MenuList.jsx`, but `MenuList` forgot to catch/receive it in its parameters (`props`). So when `MenuList` tried to use `onAdd`, JavaScript crashed with "onAdd is not defined" and hid the whole page. Adding `onAdd` to `MenuList({ items, onAdd })` and linking it to the "Add to cart" button in `MenuItemCard` fixed the crash and made the button work.
- One thing the AI got wrong and how I fixed it: None. It found the missing prop right away and explained why React crashed.

## Week 3
- Tool(s): Claude Code (Claude)
- What I asked for: built my personal feature (filter by category), added the 600 ms loading delay from the stretch task, and fixed a lint error by moving the loading/error reset out of the effect into the Try again handler.
- What I kept, changed or rejected, and why: 
- One thing the AI got wrong and how I fixed it: When I said the "Loading menus…" test failed, the AI said my code was fine and told me to slow the network in DevTools. It did not point to the 600 ms delay in the lab sheet's stretch task. I gave it the lab sheet, and the delay it then added is what made the loading message visible.

## Week 4
- Tool(s): Claude Code (Claude)
- What I asked for: My app stopped working after I put the Part A code-along into my CampusEats App.jsx, so I asked why. Then I gave it the Lab 4 sheet, asked what I still had to do, and asked it to build the Part B work: the useLocalStorage (with try/catch), useVendors and useCart hooks, the CartContext and CartProvider, a Layout with Outlet, the five pages (Home, Vendor, Cart, Orders, NotFound), NavLink in the header, VendorCard as a Link, useNavigate after checkout, and my Week 4 feature step (keeping the category in the URL with useSearchParams).
- What I kept, changed or rejected, and why: 
- One thing the AI got wrong and how I fixed it: At first it told me to replace my CampusEats App with the code-along demo routes. But the code-along was supposed to be a separate project (week4-codealong), so that would have thrown away my Week 3 app. Once I showed it the lab sheet, it kept my Week 3 logic and moved it into hooks and the cart context instead.

## Week 5
- Tool(s): Claude Code (Claude)
- What I asked for: My page was blank after I typed in the Part B code, so I sent a screenshot of the console error ("Invalid hook call") and asked why. Then I asked it to finish my answers for TODOs 1 to 4 in AuthProvider and LoginPage, to check my work against the Lab 5 sheet, to check my attempt at my Week 5 feature step in MenuList (remember each user's category), and in the end to implement that step and fix my RegisterPage. I also asked how to commit, push and tag safely.
- What I kept, changed or rejected, and why: I typed the starter files and wrote my own answers first, and the AI corrected them. I kept its fixes because each one came with a reason I could follow:
  - Header.jsx: I had pasted the lab snippet above the Header function. Hooks (useAuth, useNavigate) only work inside a component, so it moved them, handleLogout and the Log in / Log out JSX inside Header.
  - App.jsx: I used AuthProvider, ProtectedRoute and LoginPage without importing them. It added the imports.
  - authErrors.js: two messages were split over two lines, which is a syntax error. It joined them.
  - AuthProvider (TODOs 1 and 2): my return signInWithEmailAndPassword(...) and return signOut(auth) lines were correct but written after the closing } of login and logout, so the functions were empty and the stray return stopped the provider rendering. It moved them inside.
  - LoginPage (TODOs 3 and 4): I wrote Login(...) with a capital L and no await. It changed it to await login(email, password) then navigate(goTo, { replace: true }), and explained that without await a wrong password never reaches the catch. loginWithGoogle takes no arguments because it uses the pop-up.
  - RegisterPage: my copy had two handleSubmit functions, still used login instead of register, and checked the name with try/catch, which never fails. It merged them into one handleSubmit with an if check that sets the error and returns, removed the Google button, and changed the button and link text to match the sheet.
  - Week 5 feature: my attempt was one line, useLocalStorage('ce-category-' + user.uid, 'All'), with no imports, no user, and the result not stored. The AI wrote the working version: MenuList reads user from useAuth, saves the category under ce-category-<uid>, and still lets ?cat= in the URL win so my Week 4 step keeps working. It also changed useLocalStorage so a null key means "do not save" (for guests) and so it reloads when the key changes.
  - What I learned: hooks cannot go inside an if, so the guest case is handled with a null key instead; and after a refresh the user is null for a moment until Firebase answers, which would have saved "All" over my stored category if the hook did not reload on a key change.
- One thing the AI got wrong and how I fixed it: The first time I asked it to check my work, the lab sheet PDF I attached came through blank, so it could only check that the code ran. It missed things only the sheet says: RegisterPage should drop the Google button and use the Register / Creating… text, .env.local needs all six values, and B5 (my feature step) had not been started. It told me it could not read the sheet. I attached the PDF again, and the second check found these.

## Week 6
- Tool(s): Claude Code (Claude)
- What I asked for: I typed the Part B code and TODOs myself, then pasted each console error with the Lab 6 sheet and asked why it crashed. After that I asked whether to commit before my feature, asked it to build my Week 6 feature step (filter by category in the Firestore query), asked what to do before pushing, and asked it to save my screenshots into docs/m2/. In the end I also asked it to write my three Week 6 answers and the bug list in REFLECTION.md; I read them and checked them against my code.
- What I kept, changed or rejected, and why: I kept its fixes because each one came with the cause:
  - useVendors / useVendor: I put the useVendor code (one vendor plus its menu) into useVendors.js, so HomePage called it with no id and doc(db, 'vendors', undefined) crashed with "reading 'indexOf'". Later I renamed useVendors.js to useVendor.js, which overwrote the single-vendor hook. It split them back into two files: useVendors() for the home page list, useVendor(id) for one shop.
  - subscribeToMenu (TODO 1): I typed vendorI instead of vendorId and used snap.exists(), which only exists on a single document. A collection listener gives a list, so it now maps snapshot.docs like subscribeToVendors.
  - VendorPage / MenuList: my Week 4–5 MenuList takes a vendor prop, but the lab's VendorPage passed items, so vendor was undefined ("reading 'menu'").
  - CartPage (TODO 4): useState, useAuth and placeOrders were not imported, and my old Week 4 handlePlaceOrder was still below the new one with the same name, so the old one replaced it. It removed the old one and added the error message and defaultName.
  - orders.js: I pasted the B5 import a second time, which is a syntax error, and wrote deleteDoc(db, 'orders', orderId) for TODO 5. It merged the imports and changed it to deleteDoc(doc(db, 'orders', orderId)).
  - CartProvider: removed the localStorage orders and the old placeOrder, and put clearCart in value.
  - OrdersPage: I had pasted the B4/B5 JSX outside the return and put OrderActions inside OrderStatus's status prop, while the old Week 4 list was still the part that rendered. It rewrote the page with useMyOrders, Loading/ErrorMessage, OrderStatus and OrderActions only while Received.
  - Week 6 feature (digit 1, filter by category): the AI wrote it. subscribeToMenu adds where('category', '==', category) and "All" drops the where. Because a filtered menu only contains one category, the chips can no longer be worked out from the menu, so seedDemoData now saves a categories array on each vendor document. The URL and saved-category logic from Weeks 4–5 moved from MenuList up to VendorPage, because the category has to be known before the query runs.
  - useVendors lint error (set-state-in-effect): the lab's code reset loading/error inside the effect. Like in Week 3, it moved the reset into reload, so the effect only subscribes.
  - What I learned: a hook with an id argument must always get one; two functions with the same name means the last one wins; and changing a useEffect dependency (the category) stops the old onSnapshot listener and starts a new query by itself.
- One thing the AI got wrong and how I fixed it: Its first version of my feature sent the wanted category (from the URL or my saved one) straight into the query. If I had saved a category from another shop, for example "Rice" at a vendor with no rice, Firestore would return an empty menu while the "All" chip looked selected. It caught this before I tested and changed useVendor to use two listeners: the vendor first, then the menu query only with a category that vendor really has, otherwise "All". Because of that, TODO 2 is now two cleanups (one per effect) instead of one combined function.

## Week 7
- Tool(s): Claude Code (Claude)
- What I asked for: I gave it the Lab 7 sheet and asked for the steps in order for my CampusEats. Then, each time something broke, I asked it to fix it: my AuthProvider (no `users` in Firestore), the blank page from `vendors.js`, `orders.js`, `VendorPage`, `BecomeVendorPage`, `App.jsx` (the new routes), the `useSubscription` lint error and the B4 menu photos. I asked it to do the firestore.rules TODOs 4–6 and my Week 7 feature step, to save my M2 screenshots into docs/m2/ and check them, to give me the commit steps, and to write my Week 7 answers and bug list in REFLECTION.md and this entry. I read the answers and checked them against my own rules file.
- What I kept, changed or rejected, and why: I kept its fixes because each one came with the cause:
  - authProvider.jsx: I had typed the new code into my old `campuseats-week5-starter` folder (after the closing `}`), and the real project never called `ensureUserProfile`. It moved the two-listener effect, `profile` and `role` into the right AuthProvider.
  - vendors.js: `subscribeToVendors` was declared twice, so the whole app was blank. It removed the old one and added `approved: true, ownerUid: null` to the seed while keeping my Week 6 `categories` field.
  - orders.js: my `batch.set(vendorOwnerUid: ...)` line was a syntax error; the field belongs inside the existing `batch.set`. It also merged the second `updateDoc` import.
  - RoleRoute and Header: RoleRoute imported `useAuth` from the starter folder and used `s.includes` (TODO 1), and Header had `useAuth()` above the component. It fixed the imports and moved everything inside the components. It also fixed TODO 3 in VendorOrders (`const next = STATUSES[...]`).
  - App.jsx: added become-vendor inside ProtectedRoute, `/dashboard` and `/admin` behind RoleRoute, and moved `/seed` behind the admin RoleRoute.
  - MenuManager: the sheet's `useSubscription(subscribeToMenu, [vendorId])` does not fit my Week 6 `subscribeToMenu(vendorId, category, ...)`, so it passes `[vendorId, 'All']`.
  - useSubscription lint error: it removed `setLoading(true)` from the effect (loading already starts true) and added a commented eslint-disable for the deps warning.
  - firestore.rules: copying from the PDF broke the `userDoc()` path and several comments over two lines. It rewrote the file and filled in TODOs 4–6. I published it myself and took the Playground screenshots myself.
  - Week 7 feature (digit 1): the AI wrote it. Vendors pick each item's category from a dropdown (or "New category…") on the dashboard, and can change it per item. `addMenuItem` and `setItemCategory` write the item and `arrayUnion` the category into the shop's `categories` in one batch, so the filter chips stay correct. The rule part is the existing menu rule (owner only).
  - What I learned: hiding a page with RoleRoute is only UI, the rules are checked by Google on every request; rules are not filters, so each query needs the same `where` as its rule; and code copied from a PDF can break silently when a line wraps.
- One thing the AI got wrong and how I fixed it: When it fixed the PDF line break in BecomeVendorPage, it checked the project with lint and said everything passed, but it missed the same line break in VendorOrders: `${i.qty}× $` and `{i.name}` on two lines. That is still valid JavaScript, so lint could not catch it, and my first dashboard screenshot showed "1× $ {i.name}" instead of the food names. It only saw it in my screenshot. It joined the line, and I retook `fig-1-3-vendor-dashboard.png`. Also, its first version of my category dropdown only used the shop's `categories` list, which is empty for my Palas Western shop because I made it through "Sell food", so the dropdown showed only "New category…". It found this when it checked the dashboard in my browser and added the categories already on the menu.
