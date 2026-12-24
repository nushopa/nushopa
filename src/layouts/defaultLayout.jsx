export default function DefaultLayout({ children }) {
  return (
    <div>
      <main className="site-container py-5 md:py-12">{children}</main>
    </div>
  );
}
