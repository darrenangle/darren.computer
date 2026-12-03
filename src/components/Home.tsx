import "./Home.css";

// The home page is a single moving piece: the animation fills the window, with nothing over it.
// It lives as its own static page under /ripple/ (the motion code, its data and maps), shown here full-screen.
export function Home() {
  return (
    <main className="home-art">
      <iframe
        src="/ripple/index.html"
        title="darren.computer"
        className="home-art-frame"
        loading="eager"
        allow="fullscreen"
      />
    </main>
  );
}
