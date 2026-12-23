import { Icon, type IconName } from "../../../components/icon";

interface Props {
  icon: IconName;
  value: number;
  meaning: string;
}

export function HeaderCount({ icon, value, meaning }: Props) {
  return (
    <span className="flex items-center gap-1.5 text-lg">
      <Icon name={icon} className="size-5" />
      <span aria-hidden>{value.toLocaleString("en-US")}</span>
      <span className="sr-only">{meaning}</span>
    </span>
  );
}
