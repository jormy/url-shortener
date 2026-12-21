import Background from "@/components/Background";
import Header from "@/components/Header";
import Input from "@/components/Input";
import Recents from "@/components/Recents";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center font-mono bg-black">
      <Background />
      <main className="flex flex-1 w-full flex-col items-center py-16 px-4 sm:py-32 sm:px-16 z-10 gap-5">
        <Header />
        <h1 className="h-full font-mono text-xl text-zinc-300">
          a url shortener by jorm
        </h1>
        <Input />
        <Recents />
      </main>
    </div>
  );
}
