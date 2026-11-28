import Navbar from './Navbar';

// Mise en page commune
function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main className="container">{children}</main>
    </>
  );
}

export default Layout;
