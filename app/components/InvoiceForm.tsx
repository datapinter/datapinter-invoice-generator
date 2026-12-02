"use client";

import { useEffect, useMemo } from "react";
import { InvoiceData } from "../page";
import { toInvoicePackages, usePackages } from "../lib/packages";

interface InvoiceFormProps {
  invoiceData: InvoiceData;
  setInvoiceDataAction: (data: InvoiceData) => void;
}

export default function InvoiceForm({
  invoiceData,
  setInvoiceDataAction,
}: InvoiceFormProps) {
  const signatories = [
    { nama: "Marcel Christianis" },
    { nama: "Barron Konstantin" },
  ];

  const { packages } = usePackages();
  const paketList = useMemo(() => toInvoicePackages(packages), [packages]);
  const getPackageRank = (packageName: string) => {
    const index = paketList.findIndex((item) => item.nama === packageName);
    return index < 0 ? -1 : index % packages.length;
  };
  const isValidUpgrade = (
    currentPackage: (typeof paketList)[number],
    targetPackage: (typeof paketList)[number]
  ) => {
    const currentRank = getPackageRank(currentPackage.nama);
    const targetRank = getPackageRank(targetPackage.nama);

    if (currentPackage.durasi === "1 Bulan" && targetPackage.durasi === "1 Tahun") {
      return targetRank > currentRank;
    }

    return targetPackage.durasi === currentPackage.durasi
      && targetRank > currentRank;
  };
  const currentPackageOptions = paketList.filter(
    (item) => paketList.some((target) => isValidUpgrade(item, target))
  );
  const upgradePackageOptions = paketList.filter((item) => {
    const currentPackage = paketList.find(
      (paket) => paket.nama === invoiceData.paketSekarang
    );
    return currentPackage && isValidUpgrade(currentPackage, item);
  });

  const isCosmetrik = invoiceData.brand === "cosmetrik";
  const inputClass =
    "w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm";

  const updateCosmetrikItem = (
    index: number,
    field: "nama" | "jumlah",
    value: string
  ) => {
    setInvoiceDataAction({
      ...invoiceData,
      cosmetrikItems: invoiceData.cosmetrikItems.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    });
  };

  const updateCosmetrikNote = (index: number, value: string) => {
    setInvoiceDataAction({
      ...invoiceData,
      cosmetrikKeterangan: invoiceData.cosmetrikKeterangan.map((note, i) =>
        i === index ? value : note
      ),
    });
  };

  useEffect(() => {
    if (invoiceData.brand !== "datapinter") return;
    if (paketList.some((item) => item.nama === invoiceData.paket)) return;

    const firstPaket = paketList[0];
    if (firstPaket && invoiceData.jenisItem === "paket") {
      setInvoiceDataAction({
        ...invoiceData,
        paket: firstPaket.nama,
        hargaPerUnit: firstPaket.harga,
        durasi: firstPaket.durasi,
      });
    }
  }, [invoiceData, paketList, setInvoiceDataAction]);

  const quotaList: Array<{ nama: string; harga: number; durasi: string }> = [];
  for (let i = 10000; i <= 1000000; i += 10000) {
    quotaList.push({
      nama: `DataPinter - Quota Download`,
      harga: (i / 10000) * 200000,
      durasi: `${i.toLocaleString("id-ID")} Produk`,
    });
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setInvoiceDataAction({
      ...invoiceData,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : type === "number"
            ? parseFloat(value)
            : value,
    });
  };

  const handleInvoiceNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow numbers
    const numbersOnly = value.replace(/\D/g, '');
    setInvoiceDataAction({
      ...invoiceData,
      noInvoice: numbersOnly ? `INV-${numbersOnly}` : '',
    });
  };

  const handleSignatoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedIndex = parseInt(e.target.value);
    setInvoiceDataAction({
      ...invoiceData,
      penandatangan: signatories[selectedIndex],
    });
  };

  const handlePaketChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedIndex = parseInt(e.target.value);
    const selectedPaket = paketList[selectedIndex];
    setInvoiceDataAction({
      ...invoiceData,
      paket: selectedPaket.nama,
      hargaPerUnit: selectedPaket.harga,
      durasi: selectedPaket.durasi,
    });
  };

  const handleCurrentPackageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedPackage = currentPackageOptions[parseInt(e.target.value)];
    const firstUpgrade = paketList.find(
      (item) => isValidUpgrade(selectedPackage, item)
    );

    if (!firstUpgrade) return;
    setInvoiceDataAction({
      ...invoiceData,
      paketSekarang: selectedPackage.nama,
      hargaPaketSekarang: selectedPackage.harga,
      durasiPaketSekarang: selectedPackage.durasi,
      paket: firstUpgrade.nama,
      hargaPerUnit: firstUpgrade.harga,
      durasi: firstUpgrade.durasi,
    });
  };

  const handleUpgradePackageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedPackage = upgradePackageOptions[parseInt(e.target.value)];
    setInvoiceDataAction({
      ...invoiceData,
      paket: selectedPackage.nama,
      hargaPerUnit: selectedPackage.harga,
      durasi: selectedPackage.durasi,
    });
  };

  const handleQuotaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedIndex = parseInt(e.target.value);
    const selectedQuota = quotaList[selectedIndex];
    setInvoiceDataAction({
      ...invoiceData,
      paket: selectedQuota.nama,
      hargaPerUnit: selectedQuota.harga,
      durasi: selectedQuota.durasi,
    });
  };

  const handleJenisItemChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const jenisItem = e.target.value as "paket" | "quota" | "upgrade";
    if (jenisItem === "paket") {
      const firstPaket = paketList[0];
      setInvoiceDataAction({
        ...invoiceData,
        jenisItem,
        paket: firstPaket.nama,
        hargaPerUnit: firstPaket.harga,
        durasi: firstPaket.durasi,
      });
    } else if (jenisItem === "quota") {
      const firstQuota = quotaList[0];
      setInvoiceDataAction({
        ...invoiceData,
        jenisItem,
        paket: firstQuota.nama,
        hargaPerUnit: firstQuota.harga,
        durasi: firstQuota.durasi,
      });
    } else {
      const currentPackage = currentPackageOptions[0];
      if (!currentPackage) return;
      const firstUpgrade = paketList.find(
        (item) => isValidUpgrade(currentPackage, item)
      );
      if (!firstUpgrade) return;
      setInvoiceDataAction({
        ...invoiceData,
        jenisItem,
        paketSekarang: currentPackage.nama,
        hargaPaketSekarang: currentPackage.harga,
        durasiPaketSekarang: currentPackage.durasi,
        paket: firstUpgrade.nama,
        hargaPerUnit: firstUpgrade.harga,
        durasi: firstUpgrade.durasi,
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-5 sm:p-6 text-black border border-gray-100">
      <div className="flex items-center space-x-2 mb-6">
        <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
          <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-gray-800">
          Data Invoice
        </h2>
      </div>

      <div className="space-y-4">
        <fieldset>
          <legend className="block text-sm font-semibold text-gray-700 mb-2">
            Brand <span className="text-red-500">*</span>
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: "datapinter", label: "DataPinter", pt: "PT. Solusi Penjual Pintar" },
                { value: "cosmetrik", label: "Cosmetrik", pt: "PT. Bisnis Teknologi Cerdas" },
              ] as const
            ).map((brand) => (
              <label
                key={brand.value}
                className={`cursor-pointer rounded-lg border p-3 transition-colors ${invoiceData.brand === brand.value ? "border-orange-500 bg-orange-50" : "border-gray-200 hover:border-orange-300"}`}
              >
                <input
                  type="radio"
                  name="brand"
                  value={brand.value}
                  checked={invoiceData.brand === brand.value}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span className="block text-sm font-semibold">{brand.label}</span>
                <span className="mt-0.5 block text-xs text-gray-500">{brand.pt}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Nama Perusahaan <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="namaPerusahaan"
            value={invoiceData.namaPerusahaan}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm"
            placeholder="PT. Solusi Penjual Pintar"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Alamat Perusahaan <span className="text-red-500">*</span>
          </label>
          <textarea
            name="alamatPerusahaan"
            value={invoiceData.alamatPerusahaan}
            onChange={handleChange}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm resize-none"
            placeholder="Jl. HR. Rasuna Said No. 38, Panguggugaan Utara, Pinang Kota Tangerang, Banten, 15810 atau PIC : Barron Konstantin - (08XXXXXXXXXX)"
          />
        </div>

        <div className={`grid grid-cols-1 gap-4 ${isCosmetrik ? "" : "sm:grid-cols-2"}`}>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              No. Invoice <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-700 text-sm font-medium">
                INV -
              </span>
              <input
                type="text"
                name="noInvoice"
                value={invoiceData.noInvoice.replace('INV-', '')}
                onChange={handleInvoiceNumberChange}
                className="w-full pl-14 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm"
                placeholder="0001"
              />
            </div>
          </div>

          {!isCosmetrik && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                User ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="userId"
                value={invoiceData.userId}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm"
                placeholder="191912"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Tanggal Invoice
          </label>
          <input
            type="date"
            name="tanggalInvoice"
            value={invoiceData.tanggalInvoice}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm"
          />
        </div>

        {isCosmetrik ? (
          <>
            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="block text-sm font-semibold text-gray-700">
                  Item <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setInvoiceDataAction({
                      ...invoiceData,
                      cosmetrikItems: [...invoiceData.cosmetrikItems, { nama: "", jumlah: "" }],
                    })
                  }
                  className="shrink-0 cursor-pointer rounded-lg border border-orange-500 px-3 py-1.5 text-sm font-medium text-orange-600 transition-colors hover:bg-orange-50"
                >
                  + Tambah Item
                </button>
              </div>
              <div className="space-y-2">
                {invoiceData.cosmetrikItems.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="w-5 shrink-0 text-sm text-gray-500">{index + 1}.</span>
                    <input
                      type="text"
                      value={item.nama}
                      onChange={(e) => updateCosmetrikItem(index, "nama", e.target.value)}
                      className={`${inputClass} flex-1`}
                      placeholder="Cosmetrik – Enterprise Monthly"
                    />
                    <input
                      type="text"
                      value={item.jumlah}
                      onChange={(e) => updateCosmetrikItem(index, "jumlah", e.target.value)}
                      className={`${inputClass} w-28! shrink-0`}
                      placeholder="1 Bulan"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setInvoiceDataAction({
                          ...invoiceData,
                          cosmetrikItems: invoiceData.cosmetrikItems.filter((_, i) => i !== index),
                        })
                      }
                      disabled={invoiceData.cosmetrikItems.length === 1}
                      className="shrink-0 cursor-pointer rounded-lg px-2 py-2 text-sm text-red-600 hover:bg-red-50 disabled:cursor-default disabled:opacity-30"
                      aria-label={`Hapus item ${index + 1}`}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Label Total <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="cosmetrikTotalLabel"
                  value={invoiceData.cosmetrikTotalLabel}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="PELUNASAN 50%"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nominal Total <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={`Rp ${invoiceData.cosmetrikTotal.toLocaleString("id-ID")}`}
                  onChange={(e) =>
                    setInvoiceDataAction({
                      ...invoiceData,
                      cosmetrikTotal: Number(e.target.value.replace(/\D/g, "")) || 0,
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="block text-sm font-semibold text-gray-700">
                  Keterangan
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setInvoiceDataAction({
                      ...invoiceData,
                      cosmetrikKeterangan: [...invoiceData.cosmetrikKeterangan, ""],
                    })
                  }
                  className="shrink-0 cursor-pointer rounded-lg border border-orange-500 px-3 py-1.5 text-sm font-medium text-orange-600 transition-colors hover:bg-orange-50"
                >
                  + Tambah Keterangan
                </button>
              </div>
              <div className="space-y-2">
                {invoiceData.cosmetrikKeterangan.map((note, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="w-5 shrink-0 text-sm text-gray-500">{index + 1}.</span>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => updateCosmetrikNote(index, e.target.value)}
                      className={`${inputClass} flex-1`}
                      placeholder="DP 50% telah dilunaskan"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setInvoiceDataAction({
                          ...invoiceData,
                          cosmetrikKeterangan: invoiceData.cosmetrikKeterangan.filter((_, i) => i !== index),
                        })
                      }
                      className="shrink-0 cursor-pointer rounded-lg px-2 py-2 text-sm text-red-600 hover:bg-red-50"
                      aria-label={`Hapus keterangan ${index + 1}`}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Jenis Item <span className="text-red-500">*</span>
          </label>
          <select
            name="jenisItem"
            value={invoiceData.jenisItem}
            onChange={handleJenisItemChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm bg-white cursor-pointer"
          >
            <option value="paket">Paket Langganan</option>
            <option value="upgrade" disabled={packages.length < 2}>Upgrade Paket</option>
            <option value="quota">Quota Download</option>
          </select>
        </div>

        {invoiceData.jenisItem === "paket" ? (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Pilih Paket <span className="text-red-500">*</span>
            </label>
            <select
              value={paketList.findIndex((p) => p.nama === invoiceData.paket)}
              onChange={handlePaketChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm bg-white cursor-pointer"
            >
              {paketList.map((paket, index) => (
                <option key={index} value={index}>
                  {paket.nama} - Rp {paket.harga.toLocaleString("id-ID")}
                </option>
              ))}
            </select>
          </div>
        ) : invoiceData.jenisItem === "upgrade" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Paket Sekarang <span className="text-red-500">*</span>
              </label>
              <select
                value={currentPackageOptions.findIndex((item) => item.nama === invoiceData.paketSekarang)}
                onChange={handleCurrentPackageChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm bg-white cursor-pointer"
              >
                {currentPackageOptions.map((item, index) => (
                  <option key={item.nama} value={index}>
                    {item.nama} - Rp {item.harga.toLocaleString("id-ID")}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Paket Upgrade <span className="text-red-500">*</span>
              </label>
              <select
                value={upgradePackageOptions.findIndex((item) => item.nama === invoiceData.paket)}
                onChange={handleUpgradePackageChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm bg-white cursor-pointer"
              >
                {upgradePackageOptions.map((item, index) => (
                  <option key={item.nama} value={index}>
                    {item.nama} - Rp {item.harga.toLocaleString("id-ID")}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Pilih Quota Download <span className="text-red-500">*</span>
            </label>
            <select
              value={quotaList.findIndex((q) => q.nama === invoiceData.paket)}
              onChange={handleQuotaChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm bg-white cursor-pointer"
            >
              {quotaList.map((quota, index) => (
                <option key={index} value={index}>
                  {quota.nama} - Rp {quota.harga.toLocaleString("id-ID")}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="pt-4 border-t border-gray-200 space-y-4">
          <label className="flex items-center justify-between gap-4 cursor-pointer group">
            <div>
              <span className="text-sm font-semibold text-gray-700 group-hover:text-orange-600 transition-colors">
                Gunakan PPh 23 (2%)
              </span>
              <p className="text-xs text-gray-500 mt-0.5">
                Aktifkan jika invoice dikenakan PPh 23
              </p>
            </div>
            <div className="relative shrink-0">
              <input
                type="checkbox"
                name="usePph"
                checked={invoiceData.usePph}
                onChange={handleChange}
                className="peer sr-only"
              />
              <div className="h-6 w-11 rounded-full bg-gray-300 transition-colors peer-checked:bg-orange-500 peer-focus-visible:ring-2 peer-focus-visible:ring-orange-300 peer-focus-visible:ring-offset-2" />
              <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
            </div>
          </label>

          {invoiceData.usePph && (
            <fieldset>
              <legend className="mb-2 text-xs font-semibold text-gray-600">
                PPh ditanggung oleh
              </legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label className={`cursor-pointer rounded-lg border p-3 transition-colors ${invoiceData.pphResponsibility === "company" ? "border-orange-500 bg-orange-50" : "border-gray-200 hover:border-orange-300"}`}>
                  <input
                    type="radio"
                    name="pphResponsibility"
                    value="company"
                    checked={invoiceData.pphResponsibility === "company"}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <span className="block text-sm font-semibold">DataPinter</span>
                  <span className="mt-0.5 block text-xs text-gray-500">Total dikurangi 2%</span>
                </label>
                <label className={`cursor-pointer rounded-lg border p-3 transition-colors ${invoiceData.pphResponsibility === "user" ? "border-orange-500 bg-orange-50" : "border-gray-200 hover:border-orange-300"}`}>
                  <input
                    type="radio"
                    name="pphResponsibility"
                    value="user"
                    checked={invoiceData.pphResponsibility === "user"}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <span className="block text-sm font-semibold">User</span>
                  <span className="mt-0.5 block text-xs text-gray-500">Gross-up agar DataPinter menerima harga penuh</span>
                </label>
              </div>
            </fieldset>
          )}
        </div>

        {/* <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Harga Per Unit <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">
                Rp
              </span>
              <input
                type="number"
                name="hargaPerUnit"
                value={invoiceData.hargaPerUnit}
                onChange={handleChange}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm"
                placeholder="299000"
                readOnly
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {invoiceData.jenisItem === "paket" ? "Durasi" : "Jumlah"} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="durasi"
              value={invoiceData.durasi}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm bg-gray-50"
              placeholder={invoiceData.jenisItem === "paket" ? "1 bulan" : "10.000 Produk"}
              readOnly
            />
          </div>
        </div> */}

        <div className="pt-4 border-t border-gray-200">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Status Pembayaran <span className="text-red-500">*</span>
          </label>
          <select
            name="statusPembayaran"
            value={invoiceData.statusPembayaran}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm bg-white cursor-pointer"
          >
            <option value="belum_bayar">Belum Dibayar</option>
            <option value="sudah_bayar">Sudah Dibayar</option>
          </select>
        </div>

        {invoiceData.statusPembayaran === "sudah_bayar" && (
          <div className="pt-4 border-t border-gray-200 space-y-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tanggal Pembayaran <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="tanggalPembayaran"
                value={invoiceData.tanggalPembayaran}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Penagihan
              </label>
              <input
                type="email"
                name="emailPenagihan"
                value={invoiceData.emailPenagihan}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm"
                placeholder="email@perusahaan.com"
              />
            </div>

            <label className="flex items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 cursor-pointer group">
              <div className="pt-0.5">
                <input
                  type="checkbox"
                  name="showPaymentDateInStatus"
                  checked={invoiceData.showPaymentDateInStatus}
                  onChange={handleChange}
                  className="h-5 w-5 border-gray-300 rounded cursor-pointer accent-orange-600"
                />
              </div>
              <div>
                <span className="block text-sm font-semibold text-gray-700 group-hover:text-orange-600 transition-colors">
                  Tambahkan tanggal di cell Status Pembayaran
                </span>
                <span className="block text-xs text-gray-500 mt-0.5">
                  Contoh: PAID - 3 September 2026
                </span>
              </div>
            </label>
          </div>
        )}

          </>
        )}

        <div className="pt-4 border-t border-gray-200">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Penandatangan <span className="text-red-500">*</span>
          </label>
          <select
            value={signatories.findIndex(
              (s) => s.nama === invoiceData.penandatangan.nama
            )}
            onChange={handleSignatoryChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm bg-white cursor-pointer"
          >
            {signatories.map((signatory, index) => (
              <option key={index} value={index}>
                {signatory.nama}
              </option>
            ))}
          </select>
        </div>

      </div>
    </div>
  );
}
