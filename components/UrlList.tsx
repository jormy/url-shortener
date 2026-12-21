import Divider from "@/components/Divider";

export default function UrlList() {
  return (
    <div className="flex flex-col w-full max-w-xl gap-2">
      <h2 className="text-zinc-300 text-xl">recents</h2>
      <ul className="space-y-2">
        <li className="min-w-0">
          <Divider variant="tapered" />
          <div className="flex items-center justify-between gap-3">
            <a
              href="https://example.com/1"
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 truncate text-zinc-400 hover:text-zinc-100"
            >
              https://example.com/
            </a>
            <div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
              <button className="text-zinc-300 hover:text-zinc-100 transition-colors cursor-pointer underline">
                copy
              </button>
              <span className="text-zinc-600">|</span>
              <span className="text-zinc-400">2 visits</span>
            </div>
          </div>
        </li>
      </ul>
    </div>
  );
}
