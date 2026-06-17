interface Spec {
  name: string;
  value: string;
}

interface Props {
  specifications: Spec[];
}

export default function SpecificationsTable({ specifications }: Props) {
  if (!specifications || specifications.length === 0) {
    return (
      <p className="text-base-content/60 text-sm">No specifications available.</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="table w-full">
        <tbody>
          {specifications.map((spec, i) => (
            <tr key={i} className="border-b border-base-content/10">
              <td className="py-3 px-0 text-sm font-medium text-base-content/80 w-48">
                {spec.name}
              </td>
              <td className="py-3 px-0 text-sm text-base-content">
                {spec.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
