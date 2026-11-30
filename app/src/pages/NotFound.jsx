import { Button } from "../components/ui";

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] items-center gap-10 py-16 md:grid-cols-2">
      <img src="./images/mask.webp" alt="Woman laughing with a face mask on" className="aspect-[4/3] w-full rounded-[2rem] object-cover" />
      <div>
        <p className="font-display text-8xl font-light text-clay">404</p>
        <h1 className="mt-2 font-display text-5xl">This page needs a facial</h1>
        <p className="mt-3 text-lg text-muted">We couldn't find what you were looking for.</p>
        <div className="mt-8 flex gap-3"><Button to="/">Home</Button><Button to="/treatments" variant="outline">Treatments</Button></div>
      </div>
    </div>
  );
}
