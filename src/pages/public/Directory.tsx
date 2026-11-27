import { useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import { PhysioCard } from "@/components/client/PhysioCard";
import { PageHeader, EmptyState, Segmented } from "@/components/common/ui";
import { Button } from "@/components/common/Button";
import { SearchInput, SelectField } from "@/components/forms/Fields";
import { useDataStore } from "@/store/useDataStore";

const sorts = ["Recommended", "Nearest", "Top rated", "Lowest fee"] as const;

export default function Directory({ basePath, embedded }: { basePath: string; embedded?: boolean }) {
  const physios = useDataStore((s) => s.physios).filter((p) => p.status === "approved");
  const [q, setQ] = useState("");
  const [spec, setSpec] = useState("all");
  const [sort, setSort] = useState<(typeof sorts)[number]>("Recommended");
  const [onlineOnly, setOnlineOnly] = useState(false);

  const specs = useMemo(() => Array.from(new Set(physios.map((p) => p.specialisation))), [physios]);
  const list = useMemo(() => {
    let l = physios.filter((p) => (spec === "all" || p.specialisation === spec) && (!onlineOnly || p.online) && (p.name + p.specialisation + p.qualification).toLowerCase().includes(q.toLowerCase()));
    if (sort === "Nearest") l = [...l].sort((a, b) => a.distance - b.distance);
    if (sort === "Top rated") l = [...l].sort((a, b) => b.rating - a.rating);
    if (sort === "Lowest fee") l = [...l].sort((a, b) => a.fee - b.fee);
    return l;
  }, [physios, q, spec, sort, onlineOnly]);

  return (
    <div className={embedded ? "" : "mx-auto max-w-[1240px] px-5 py-14 md:px-8"}>
      <PageHeader eyebrow={embedded ? undefined : "Find a physiotherapist"} title="Verified physiotherapists near you" subtitle="Every professional is council-registered and background-checked. Filter by specialisation, distance or fee." />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Search by name or specialisation" className="w-full sm:w-72" />
        <SelectField value={spec} onChange={(e) => setSpec(e.target.value)} wrapperClassName="w-full sm:w-60" aria-label="Specialisation">
          <option value="all">All specialisations</option>
          {specs.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </SelectField>
        <Segmented options={sorts} value={sort} onChange={setSort} />
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={onlineOnly} onChange={(e) => setOnlineOnly(e.target.checked)} className="h-4 w-4 accent-forest" /> Available now
        </label>
      </div>
      {list.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-5 w-5" />}
          title="No physiotherapists match your filters"
          text="Try removing a filter or searching a different specialisation."
          action={<Button variant="soft" onClick={() => { setQ(""); setSpec("all"); setOnlineOnly(false); }}>Clear filters</Button>}
        />
      ) : (
        <div className={embedded ? "grid gap-6 sm:grid-cols-2 xl:grid-cols-3" : "grid gap-6 sm:grid-cols-2 lg:grid-cols-4"}>
          {list.map((p) => (
            <PhysioCard key={p.id} p={p} to={`${basePath}/${p.id}`} />
          ))}
        </div>
      )}
    </div>
  );
}
