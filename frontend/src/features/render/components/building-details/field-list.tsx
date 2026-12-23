interface Props {
  fields: string[];
}

export function FieldList({ fields }: Props) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {fields.map((field, i) => (
        <li
          key={i}
          className="font-code bg-paper/10 max-w-full rounded px-1.5 py-1 break-all"
        >
          {field}
        </li>
      ))}
    </ul>
  );
}
