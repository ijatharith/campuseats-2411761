import { Suspense } from 'react'
import { Outlet } from 'react-router'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { Loading } from './Status.jsx'

// Shared frame for every page. <Outlet /> is where the matched child route renders.
// Week 8: Suspense shows <Loading /> while a lazy page (dashboard, admin, seed) downloads.
// It sits inside <main>, so Header and Footer stay on screen meanwhile.
function Layout() {
  return (
    <>
      <Header />
      <main className="container">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}

export default Layout
