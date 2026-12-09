import { useState, type FormEvent } from "react";
import { CloseIcon, SearchIcon } from "../shell/icons";
import { IssuerCombobox } from "./IssuerCombobox";
import { Dropdown } from "../shell/Dropdown";
import type { IssuerOption } from "../../lib/numista/proxyClient";
import type { CatalogueChoice } from "./useSearchByKm";
import { block, button, card, cx, field, form, input, label } from "../../ui/classes";

interface Props {
  onSearch: (km: string, issuer: string, choice: CatalogueChoice) => void;
  isSearching: boolean;
  issuers?: IssuerOption[];
  /** Catálogo con el que llegar preseleccionado, al rebuscar desde un aviso. */
  choice?: CatalogueChoice;
}

const CHOICES: { value: CatalogueChoice; label: string }[] = [
  { value: "ambos", label: "KM y Y#" },
  { value: "KM", label: "Sólo KM" },
  { value: "Y", label: "Sólo Y#" },
];

export function KmSearchForm({
  onSearch,
  isSearching,
  issuers = [],
  choice = "ambos",
}: Props) {
  const [km, setKm] = useState("");
  const [issuer, setIssuer] = useState("");
  const [catalogue, setCatalogue] = useState<CatalogueChoice>(choice);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = km.trim();
    if (!trimmed) return;
    onSearch(trimmed, issuer.trim().toLowerCase(), catalogue);
  }

  return (
    <form className={cx(form, card)} onSubmit={handleSubmit}>
      {/* Contexto de posicionamiento del menú de emisores: así se abre al
          ancho de la fila y no al de su propia columna, que en móvil deja la
          lista de países demasiado angosta. Bajo ~380px, una columna. */}
      <div className="relative grid grid-cols-1 gap-3 min-[381px]:grid-cols-[0.5fr_1fr_1fr]">
        <div className={field}>
          <label className={label} htmlFor="catalogo">
            Catálogo
          </label>
          <Dropdown
            id="catalogo"
            value={catalogue}
            onChange={(value) => setCatalogue(value as CatalogueChoice)}
            options={CHOICES}
          />
        </div>

        <div className={field}>
          <label className={label} htmlFor="km">
            Número KM o Y#
          </label>
          <div className="relative">
            <input
              className={cx(input, "pr-10")}
              id="km"
              type="text"
              inputMode="decimal"
              value={km}
              onChange={(e) => setKm(e.target.value)}
              placeholder="Por ejemplo: 360.1"
            />
            {km && (
              <button
                type="button"
                className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-secondary-50 text-muted transition-colors hover:bg-border hover:text-heading"
                aria-label="Borrar el KM"
                onClick={() => setKm("")}
              >
                <CloseIcon size={16} />
              </button>
            )}
          </div>
        </div>

        <div className={field}>
          <label className={label} htmlFor="issuer">
            País / Emisor (opcional)
          </label>
          <IssuerCombobox
            issuers={issuers}
            value={issuer}
            onChange={setIssuer}
          />
        </div>
      </div>

      <button
        type="submit"
        className={cx(button.primary, block)}
        disabled={isSearching}
      >
        {!isSearching && <SearchIcon size={18} />}
        {isSearching ? "Buscando…" : "Buscar"}
      </button>
    </form>
  );
}
