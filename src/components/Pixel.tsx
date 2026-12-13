import type { ComponentProps } from "react";
export function PixelPanel({
  className = "",
  ...props
}: ComponentProps<"div">) {
  return <div className={"panel " + className} {...props} />;
}
export function PixelButton({
  className = "",
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-cursor="pointer"
      className={"pixel " + className}
      {...props}
    />
  );
}
