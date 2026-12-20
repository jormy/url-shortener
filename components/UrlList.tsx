import Divider from "@/components/Divider";

export default function UrlList() {
  return (
    <div className="flex flex-col w-full max-w-xl gap-2">
      <h2 className="text-zinc-300 text-xl">recents</h2>
      <ul className="space-y-2">
        <li>
          <Divider variant="tapered" width={60} />
          <div className="flex items-center gap-2 justify-between">
            <a
              href="https://example.com/1"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-zinc-100"
            >
              https://example.com/
            </a>
            <div className="flex gap-3">
              <button className="text-zinc-300 hover:text-zinc-100 transition-colors cursor-pointer underline">
                copy
              </button>
              <span>|</span>
              <span className="text-zinc-400">2 visits</span>
            </div>
          </div>
        </li>
      </ul>
    </div>
  );
}
