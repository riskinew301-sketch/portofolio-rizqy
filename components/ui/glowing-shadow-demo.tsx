import { GlowingShadow } from "@/components/ui/glowing-shadow";

// Optional component example, not a route or content inserted into Journal.
export default function DemoOne() {
  return (
    <div className="mx-auto w-full max-w-lg p-6">
      <GlowingShadow>
        <div className="rounded-[26px] bg-zinc-900 px-6 py-12 text-center">
          <span className="font-mono text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Glowing Shadow
          </span>
        </div>
      </GlowingShadow>
    </div>
  );
}
