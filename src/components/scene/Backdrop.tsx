import Image from "next/image";

const layer = { src: "/images/backdrop.jpg", fill: true, sizes: "50vw", loading: "eager" } as const;

export function Backdrop({ focused }: { focused: boolean }) {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden">
      <Image {...layer} alt="" className="scale-110 object-cover blur-[10px]" />
      <Image
        {...layer}
        alt=""
        data-testid="backdrop-focus"
        className={`scale-110 object-cover blur-[14px] transition-opacity duration-300 ${focused ? "opacity-100" : "opacity-0"}`}
      />
      <div className="absolute inset-0 bg-black/35" />
    </div>
  );
}
