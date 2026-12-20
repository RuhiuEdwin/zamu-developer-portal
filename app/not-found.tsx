import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="prose">
      <h1>Page not found</h1>
      <p className="lead">There is nothing at this address. Try the search box above, or start from the reference.</p>
      <div className="row">
        <Link className="btn btn-primary" href="/reference">
          API reference
        </Link>
        <Link className="btn" href="/">
          Overview
        </Link>
      </div>
    </div>
  );
}
