import Background from "@/components/Background";
import Header from "@/components/Header";
import Input from "@/components/Input";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans bg-black">
      <Background />
      <main className="flex flex-1 w-full flex-col items-center justify-center py-32 px-16 z-10 gap-5">
        <Header />
        <h1 className="h-full font-mono font-semibold text-xl text-zinc-400">
          a url shorterner by jorm
        </h1>
        <Input />
      </main>
    </div>
  );
}
