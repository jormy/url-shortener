import Background from "@/components/Background";
import Header from "@/components/Header";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center font-sans bg-black">
      <Background />
      <main className="flex flex-1 w-full flex-col items-center justify-center py-32 px-16 z-10">
        <Header />
      </main>
    </div>
  );
}
