import React from "react";
import { Icon } from "@iconify/react";
import DataTable from "react-data-table-component";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { ICONS } from "@/contants/icons";
import HandleApiRequest from "@common/methods/axios/handle_requests";
import { Sentry } from "react-activity";
import toast from "react-hot-toast";

type BrandingRow = {
  driverId: string;
  routeId: string;
  driverName: string;
  driverEmail: string;
  uniform: boolean;
  ddsId: boolean;
  vehicleSignLeft: boolean;
  vehicleSignRight: boolean;
  brandingScorePct: number;
  images?: string[];
  lastUpdated: string;
};

const getScorePill = (pct: number) => {
  if (pct >= 75) return { bg: "#ebfdfb", text: "#01daae" };
  if (pct >= 60) return { bg: "#fff8ed", text: "#ffa600" };
  return { bg: "#fef0f0", text: "#f04949" };
};

const ComplianceIcon: React.FC<{ ok: boolean }> = ({ ok }) => {
  return (
    <Icon
      icon={ok ? "mdi:check-circle" : "mdi:close-circle"}
      className={`text-[22px] ${ok ? "text-[#0c9c42]" : "text-[#f04949]"}`}
      aria-hidden="true"
    />
  );
};

type YesNo = "Yes" | "No";

const YesNoToggleOption: React.FC<{
  label: string;
  selected: boolean;
  onClick: () => void;
}> = ({ label, selected, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3"
      aria-pressed={selected}
    >
      <span
        className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
        style={{ borderColor: selected ? "#0882df" : "#d5d9e6" }}
        aria-hidden
      >
        {selected ? (
          <span className="w-2.5 h-2.5 rounded-full bg-[#0882df]" />
        ) : null}
      </span>
      <span className="text-[14px] text-[#070f1b]">{label}</span>
    </button>
  );
};

const YesNoToggleRow: React.FC<{
  value: YesNo;
  onChange: (next: YesNo) => void;
}> = ({ value, onChange }) => {
  return (
    <div className="flex items-center gap-10">
      <YesNoToggleOption
        label="Yes"
        selected={value === "Yes"}
        onClick={() => onChange("Yes")}
      />
      <YesNoToggleOption
        label="No"
        selected={value === "No"}
        onClick={() => onChange("No")}
      />
    </div>
  );
};

const calcBrandingScorePct = (
  uniform: boolean,
  ddsId: boolean,
  left: boolean,
  right: boolean
): number => {
  const okCount = [uniform, ddsId, left, right].filter(Boolean).length;
  return Math.round((okCount / 4) * 100);
};

const SiteManagerBranding: React.FC = () => {
  const {
    handle_get_branding_drivers_req,
    handle_update_branding_req,
    handle_get_presigned_url_req,
  } = HandleApiRequest();
  const [loading, setLoading] = React.useState(true);
  const [rows, setRows] = React.useState<BrandingRow[]>([]);
  const [search, setSearch] = React.useState("");

  // All drivers linked to this site manager's orders.
  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const res = await handle_get_branding_drivers_req({});
        if (cancelled) return;
        setRows(res.success ? res.body?.rows || [] : []);
      } catch {
        if (!cancelled) setRows([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [updateOpen, setUpdateOpen] = React.useState(false);
  const [activeDriverId, setActiveDriverId] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const activeRow = React.useMemo(
    () => rows.find((r) => r.driverId === activeDriverId) || null,
    [rows, activeDriverId]
  );

  const [qUniform, setQUniform] = React.useState<YesNo>("Yes");
  const [qDdsId, setQDdsId] = React.useState<YesNo>("Yes");
  const [qLeftSign, setQLeftSign] = React.useState<YesNo>("Yes");
  const [qRightSign, setQRightSign] = React.useState<YesNo>("Yes");

  // Branding photos: already-saved S3 URLs the user keeps + newly picked files to upload.
  const [imageUrls, setImageUrls] = React.useState<string[]>([]);
  const [imageFiles, setImageFiles] = React.useState<File[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Object-URL previews for the freshly picked files (revoked when files change/unmount).
  const filePreviews = React.useMemo(
    () => imageFiles.map((f) => ({ file: f, url: URL.createObjectURL(f) })),
    [imageFiles]
  );
  React.useEffect(() => {
    return () => filePreviews.forEach((p) => URL.revokeObjectURL(p.url));
  }, [filePreviews]);

  const addFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const picked = Array.from(list).filter((f) => {
      if (!f.type.match("image.*")) {
        toast.error("Please select an image (jpeg, jpg or png)");
        return false;
      }
      if (f.size > 5 * 1024 * 1024) {
        toast.error(`${f.name} is larger than 5MB`);
        return false;
      }
      return true;
    });
    if (picked.length) setImageFiles((prev) => [...prev, ...picked]);
  };

  // Upload one file to S3 via a presigned URL; returns the final URL or null on failure.
  const uploadToS3 = async (file: File): Promise<string | null> => {
    try {
      const res = await handle_get_presigned_url_req({
        fileName: file.name,
        fileType: file.type,
      });
      if (!res.success) return null;
      const { url, newfileUrl } = res.body;
      const up = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      return up.ok ? newfileUrl : null;
    } catch {
      return null;
    }
  };

  const openUpdate = React.useCallback(
    (driverId: string) => {
      const row = rows.find((r) => r.driverId === driverId);
      setActiveDriverId(driverId);
      setQUniform(row?.uniform ? "Yes" : "No");
      setQDdsId(row?.ddsId ? "Yes" : "No");
      setQLeftSign(row?.vehicleSignLeft ? "Yes" : "No");
      setQRightSign(row?.vehicleSignRight ? "Yes" : "No");
      setImageUrls(row?.images ?? []);
      setImageFiles([]);
      setUpdateOpen(true);
    },
    [rows]
  );

  // Client-side search over driver name / email / route.
  const filteredRows = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      `${r.driverName} ${r.driverEmail} ${r.routeId}`.toLowerCase().includes(q)
    );
  }, [rows, search]);

  const pageSize = 8;
  const [page, setPage] = React.useState(1);
  React.useEffect(() => setPage(1), [search]);
  const totalRows = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = totalRows === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const pageEnd = Math.min(safePage * pageSize, totalRows);
  const pagedRows = React.useMemo(
    () => filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredRows, safePage]
  );

  const columns = React.useMemo(
    () => [
      {
        name: "Driver",
        selector: (row: BrandingRow) => row.driverName,
        sortable: false,
        minWidth: "160px",
        cell: (row: BrandingRow) => (
          <div className="flex flex-col">
            <div className="text-[14px] text-[#070f1b] leading-[21px]">
              {row.driverName}
            </div>
            <div className="text-[11px] text-[#888889] leading-[16.5px]">
              {row.driverEmail}
            </div>
          </div>
        ),
      },
      {
        name: "Uniform",
        sortable: false,
        minWidth: "90px",
        cell: (row: BrandingRow) => (
          <div className="">
            <ComplianceIcon ok={row.uniform} />
          </div>
        ),
      },
      {
        name: "DDS ID",
        sortable: false,
        minWidth: "90px",
        cell: (row: BrandingRow) => (
          <div className="">
            <ComplianceIcon ok={row.ddsId} />
          </div>
        ),
      },
      {
        name: "Vehicle Sign Left",
        sortable: false,
        minWidth: "150px",
        cell: (row: BrandingRow) => (
          <div className="">
            <ComplianceIcon ok={row.vehicleSignLeft} />
          </div>
        ),
      },
      {
        name: "Vehicle Sign Right",
        sortable: false,
        minWidth: "160px",
        cell: (row: BrandingRow) => (
          <div className="">
            <ComplianceIcon ok={row.vehicleSignRight} />
          </div>
        ),
      },
      {
        name: "Branding Score",
        selector: (row: BrandingRow) => row.brandingScorePct,
        sortable: false,
        minWidth: "150px",
        cell: (row: BrandingRow) => {
          const ui = getScorePill(row.brandingScorePct);
          return (
            <div
              className="h-[30px] px-4 rounded-full flex items-center justify-center text-[12px] w-fit"
              style={{ background: ui.bg, color: ui.text }}
            >
              {row.brandingScorePct}%
            </div>
          );
        },
      },
      {
        name: "Last Updated",
        selector: (row: BrandingRow) => row.lastUpdated,
        sortable: false,
        minWidth: "140px",
        cell: (row: BrandingRow) => (
          <div className="text-[12px] text-[#888889]">{row.lastUpdated}</div>
        ),
      },
      {
        name: "Actions",
        sortable: false,
        minWidth: "120px",
        cell: (row: BrandingRow) => (
          <button
            type="button"
            onClick={() => openUpdate(row.driverId)}
            className="flex items-center gap-2 text-[14px] text-[#0882df]"
          >
            <Icon icon="mdi:pencil" className="text-[18px]" />
            Update
          </button>
        ),
      },
    ],
    [openUpdate]
  );

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Section heading + search */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="text-[18px] sm:text-[20px] font-bold text-[#070f1b] leading-[27px]">
            Branding Compliance
          </div>
          <div className="text-[12px] sm:text-[14px] text-[#888889] leading-[18px]">
            Ensure all drivers meet company branding standards
          </div>
        </div>
        <div className="relative w-full sm:w-[260px]">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search driver..."
            className="w-full h-[44px] rounded-[12px] border border-[#eff1f8] bg-[#f8f8fa] pl-3 pr-10 text-[13px] text-[#070f1b] outline-none focus:border-[#0882df]/40"
          />
          <Icon
            icon="mdi:magnify"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[20px] text-[#888889]"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Table container */}
      <div className="bg-white border border-[#eff1f8] rounded-[16px] p-2 sm:p-3">
        {/* Mobile list */}
        <div className="md:hidden flex flex-col gap-3 p-2 sm:p-3">
          {loading && (
            <div className="py-8 flex items-center justify-center">
              <Sentry color="#2b5aac" size={28} speed={1} animating={true} />
            </div>
          )}
          {!loading && pagedRows.map((r) => {
            const pill = getScorePill(r.brandingScorePct);
            return (
              <div
                key={r.driverId}
                className="bg-white border border-[#eff1f8] rounded-[14px] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#070f1b]">
                      {r.driverName}
                    </div>
                    <div className="text-[11px] text-[#888889]">
                      {r.driverEmail}
                    </div>
                  </div>
                  <div
                    className="h-[28px] px-3 rounded-full flex items-center justify-center text-[12px] shrink-0"
                    style={{ background: pill.bg, color: pill.text }}
                  >
                    {r.brandingScorePct}%
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 text-[12px] text-[#888889]">
                  <div className="flex items-center justify-between gap-2 border border-[#eff1f8] rounded-[10px] px-3 py-2">
                    <span>Uniform</span>
                    <ComplianceIcon ok={r.uniform} />
                  </div>
                  <div className="flex items-center justify-between gap-2 border border-[#eff1f8] rounded-[10px] px-3 py-2">
                    <span>DDS ID</span>
                    <ComplianceIcon ok={r.ddsId} />
                  </div>
                  <div className="flex items-center justify-between gap-2 border border-[#eff1f8] rounded-[10px] px-3 py-2">
                    <span>Sign Left</span>
                    <ComplianceIcon ok={r.vehicleSignLeft} />
                  </div>
                  <div className="flex items-center justify-between gap-2 border border-[#eff1f8] rounded-[10px] px-3 py-2">
                    <span>Sign Right</span>
                    <ComplianceIcon ok={r.vehicleSignRight} />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 text-[12px] text-[#888889]">
                  <span>Last Updated</span>
                  <span>{r.lastUpdated}</span>
                </div>

                <button
                  type="button"
                  onClick={() => openUpdate(r.driverId)}
                  className="mt-3 w-full flex items-center justify-center gap-2 text-[14px] text-[#0882df] border border-[#eff1f8] rounded-[10px] py-2"
                >
                  <Icon icon="mdi:pencil" className="text-[18px]" />
                  Update
                </button>
              </div>
            );
          })}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block border border-[#eff1f8] rounded-[14px] overflow-hidden">
          <div className="overflow-x-auto -webkit-overflow-scrolling-touch">
            <DataTable
              columns={columns}
              data={pagedRows}
              responsive
              progressPending={loading}
              progressComponent={
                <div className="py-10 flex items-center justify-center">
                  <Sentry color="#2b5aac" size={30} speed={1} animating={true} />
                </div>
              }
              className="modern-data-table"
              pagination={false}
              noDataComponent={
                <div className="text-center py-8 text-[#888889] text-[14px]">
                  No drivers found
                </div>
              }
            />
          </div>
        </div>
      </div>

      {/* Footer / pagination */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="text-[12px] text-[#070f1b] italic">
          Showing {pageStart}-{pageEnd} of {totalRows}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="w-10 h-8 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
            aria-label="Previous page"
          >
            <Icon
              icon="mdi:chevron-left"
              className="text-[20px] text-[#070f1b]"
            />
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="w-10 h-8 rounded-[10px] border border-[#eff1f8] bg-white flex items-center justify-center disabled:opacity-50"
            aria-label="Next page"
          >
            <Icon
              icon="mdi:chevron-right"
              className="text-[20px] text-[#070f1b]"
            />
          </button>
        </div>
      </div>

      {/* Update Branding (Figma node 608:2931) */}
      <Sheet open={updateOpen} onOpenChange={setUpdateOpen}>
        <SheetOverlay onClick={() => setUpdateOpen(false)} />
        <SheetContent>
          <div className="flex flex-col h-full">
            <div className="border-b border-[#eff1f8] px-4 py-4 flex items-center justify-between">
              <div className="text-[20px] font-bold text-[#070f1b] leading-[30px]">
                Update Branding
              </div>
              <button
                type="button"
                onClick={() => setUpdateOpen(false)}
                className="w-10 h-10 rounded-[10px] flex items-center justify-center hover:bg-[#f8f8fa] transition-colors"
                aria-label="Close"
              >
                <img src={ICONS.close} alt="Close" className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6">
              <div className="flex flex-col gap-4">
                <div className="border border-[#eff1f8] rounded-[14px] p-4">
                  <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
                    1. Is the staff member wearing the approved company uniform?
                  </div>
                  <div className="mt-3">
                    <YesNoToggleRow value={qUniform} onChange={setQUniform} />
                  </div>
                </div>

                <div className="border border-[#eff1f8] rounded-[14px] p-4">
                  <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
                    2. Is the official DDS ID clearly visible and valid?
                  </div>
                  <div className="mt-3">
                    <YesNoToggleRow value={qDdsId} onChange={setQDdsId} />
                  </div>
                </div>

                <div className="border border-[#eff1f8] rounded-[14px] p-4">
                  <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
                    3. Is the company branding/signage properly displayed on the
                    left side of the vehicle?
                  </div>
                  <div className="mt-3">
                    <YesNoToggleRow value={qLeftSign} onChange={setQLeftSign} />
                  </div>
                </div>

                <div className="border border-[#eff1f8] rounded-[14px] p-4">
                  <div className="text-[14px] font-bold text-[#070f1b] leading-[21px]">
                    4. Is the company branding/signage properly displayed on the
                    right side of the vehicle?
                  </div>
                  <div className="mt-3">
                    <YesNoToggleRow
                      value={qRightSign}
                      onChange={setQRightSign}
                    />
                  </div>
                </div>

                {/* Optional photos — uploaded to S3 on Update */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    addFiles(e.dataTransfer.files);
                  }}
                  className="border-2 border-dashed border-[#bcdcf5] bg-[#f5f9ff] rounded-[14px] px-4 py-8 flex flex-col items-center text-center cursor-pointer hover:bg-[#eef5ff] transition-colors"
                >
                  <Icon icon="solar:gallery-add-bold" className="text-[#0882df] text-[40px]" />
                  <div className="mt-3 text-[16px] font-bold text-[#070f1b]">
                    Upload Images (Optional)
                  </div>
                  <div className="mt-1 text-[13px] text-[#888889]">
                    Drag and drop here or{" "}
                    <span className="text-[#0882df] underline">click to upload</span>
                  </div>
                  <div className="mt-1 text-[12px] text-[#888889]">
                    Supported Formats: jpeg, jpg or png
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      addFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </div>

                {(imageUrls.length > 0 || filePreviews.length > 0) && (
                  <div className="flex flex-wrap gap-3">
                    {imageUrls.map((url) => (
                      <div key={url} className="relative w-[72px] h-[72px]">
                        <img
                          src={url}
                          alt="Branding"
                          className="w-full h-full object-cover rounded-[10px] border border-[#eff1f8]"
                        />
                        <button
                          type="button"
                          aria-label="Remove image"
                          onClick={() =>
                            setImageUrls((prev) => prev.filter((u) => u !== url))
                          }
                          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#f04949] text-white flex items-center justify-center"
                        >
                          <Icon icon="mdi:close" className="text-[14px]" />
                        </button>
                      </div>
                    ))}
                    {filePreviews.map((p, idx) => (
                      <div key={p.url} className="relative w-[72px] h-[72px]">
                        <img
                          src={p.url}
                          alt="New branding"
                          className="w-full h-full object-cover rounded-[10px] border border-[#eff1f8]"
                        />
                        <button
                          type="button"
                          aria-label="Remove image"
                          onClick={() =>
                            setImageFiles((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#f04949] text-white flex items-center justify-center"
                        >
                          <Icon icon="mdi:close" className="text-[14px]" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="px-4 pb-4">
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  if (!activeRow) {
                    setUpdateOpen(false);
                    return;
                  }
                  const nextUniform = qUniform === "Yes";
                  const nextDdsId = qDdsId === "Yes";
                  const nextLeft = qLeftSign === "Yes";
                  const nextRight = qRightSign === "Yes";
                  try {
                    setSaving(true);
                    // Upload any newly picked photos to S3 first, then send the full URL
                    // list (kept existing + freshly uploaded) with the branding update.
                    const uploaded = await Promise.all(
                      imageFiles.map((f) => uploadToS3(f))
                    );
                    const okUploaded = uploaded.filter(
                      (u): u is string => Boolean(u)
                    );
                    if (okUploaded.length < imageFiles.length) {
                      toast.error("Some images failed to upload");
                    }
                    const nextImages = [...imageUrls, ...okUploaded];
                    const res = await handle_update_branding_req({
                      id: activeRow.driverId,
                      uniform: nextUniform,
                      ddsId: nextDdsId,
                      vehicleSignLeft: nextLeft,
                      vehicleSignRight: nextRight,
                      images: nextImages,
                    });
                    if (res.success) {
                      const nextScore =
                        res.body?.brandingScorePct ??
                        calcBrandingScorePct(nextUniform, nextDdsId, nextLeft, nextRight);
                      setRows((prev) =>
                        prev.map((r) =>
                          r.driverId === activeRow.driverId
                            ? {
                                ...r,
                                uniform: nextUniform,
                                ddsId: nextDdsId,
                                vehicleSignLeft: nextLeft,
                                vehicleSignRight: nextRight,
                                brandingScorePct: nextScore,
                                images: res.body?.images ?? nextImages,
                                lastUpdated: "Just now",
                              }
                            : r
                        )
                      );
                      toast.success("Branding updated");
                      setUpdateOpen(false);
                    } else {
                      toast.error(res.message || "Failed to update branding");
                    }
                  } catch {
                    toast.error("Failed to update branding");
                  } finally {
                    setSaving(false);
                  }
                }}
                className="h-14 rounded-[16px] px-6 text-[16px] font-semibold text-white w-full disabled:opacity-60"
                style={{
                  backgroundImage:
                    "linear-gradient(101.421deg, #0882DF 5.82%, #00DAAE 109.66%)",
                }}
              >
                {saving ? "Updating..." : "Update"}
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default SiteManagerBranding;
