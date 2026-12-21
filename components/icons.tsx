/* Phosphor filled icons, re-exported under stable names so call sites stay put.
   SSR entry keeps these static (no client context) and usable in both server
   and client components. */
import {
  Robot,
  Plus,
  ArrowSquareOut,
  SignOut,
  Key,
  Warning,
  WarningCircle,
  Trash,
  CircleNotch,
  SquaresFour,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon, IconProps } from "@phosphor-icons/react";

function filled(IconCmp: Icon) {
  function Filled(props: IconProps) {
    return <IconCmp weight="fill" {...props} />;
  }
  return Filled;
}

export const BotIcon = filled(Robot);
export const PlusIcon = filled(Plus);
export const ExternalIcon = filled(ArrowSquareOut);
export const LogoutIcon = filled(SignOut);
export const KeyIcon = filled(Key);
export const TriangleAlertIcon = filled(Warning);
export const CircleAlertIcon = filled(WarningCircle);
export const TrashIcon = filled(Trash);
export const DashboardIcon = filled(SquaresFour);

export function SpinnerIcon({ className, ...props }: IconProps) {
  return <CircleNotch weight="bold" className={`animate-spin ${className ?? ""}`} {...props} />;
}
