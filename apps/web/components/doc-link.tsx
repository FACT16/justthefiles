// Link to a document page as an ordinary page load. There are thousands of these
// pages, and client-side navigation needs several extra files for each one; plain
// links let scripts/prune-export.mjs drop them and keep the site under GitHub
// Pages' 1 GB limit.

export function DocLink({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/documents/${id}/`} className={className}>
      {children}
    </a>
  );
}
