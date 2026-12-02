import type { ReactNode } from "react";

export function Formula({ children }: { children: string }) {
  const parts: ReactNode[] = [];
  children.split(/(\d+)/).forEach((part, index) => {
    if (part === "") return;
    parts.push(
      index % 2 === 1 ? (
        <sub key={index} className="text-[0.75em] leading-[0]">
          {part}
        </sub>
      ) : (
        part
      ),
    );
  });
  return <>{parts}</>;
}
