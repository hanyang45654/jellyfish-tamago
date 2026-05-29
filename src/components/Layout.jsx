import { Outlet, NavLink } from 'react-router-dom'

function Layout() {
  return (
    <div className="app">
      <nav className="navbar">
        <span className="logo">jellyfish-tamago</span>
        <div className="nav-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/chat">Chat</NavLink>
          <NavLink to="/diary">Diary</NavLink>
        </div>
      </nav>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
