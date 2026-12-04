export function SectionDivider() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex max-w-6xl items-center gap-3 px-4 sm:px-6"
    >
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cloud-200 to-cloud-200" />
      <div className="flex items-center gap-1.5">
        <span className="h-1 w-1 rounded-full bg-cloud-200" />
        <span className="h-1.5 w-1.5 rotate-45 rounded-[1px] border border-orange-500/50 bg-orange-100" />
        <span className="h-1 w-1 rounded-full bg-cloud-200" />
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-cloud-200 to-cloud-200" />
    </div>
  );
}
