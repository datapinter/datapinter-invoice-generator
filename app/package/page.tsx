"use client";

import Link from "next/link";
import Image from "next/image";
import { FormEvent, useState } from "react";
import { DEFAULT_PACKAGES, SubscriptionPackage, usePackages } from "../lib/packages";

const rupiah = new Intl.NumberFormat("id-ID");

export default function PackageSettingsPage() {
  const { packages, savePackages } = usePackages();
  const [draft, setDraft] = useState<SubscriptionPackage[] | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const rows = draft ?? packages;

  const login = (event: FormEvent) => {
    event.preventDefault();
    const correctPassword = process.env.ACCESS_PASSWORD || "resbal";
    if (password === correctPassword) {
      setIsAuthenticated(true);
      setError("");
    } else {
      setError("Password salah!");
    }
  };

  const update = (id: string, field: keyof SubscriptionPackage, value: string) => {
    setMessage("");
    setDraft(rows.map((item) => item.id === id
      ? {
          ...item,
          [field]: field === "name"
            ? value
            : Math.max(0, Number(value.replace(/\D/g, "")) || 0),
        }
      : item));
  };

  const addPackage = () => {
    setDraft([...rows, {
      id: `paket-${Date.now()}`,
      name: "Paket Baru",
      monthlyPrice: 0,
      yearlyMonthlyPrice: 0,
    }]);
    setMessage("");
  };

  const removePackage = (id: string) => {
    if (rows.length === 1) return;
    setDraft(rows.filter((item) => item.id !== id));
    setMessage("");
  };

  const save = () => {
    const cleaned = rows.map((item) => ({ ...item, name: item.name.trim() }));
    if (cleaned.some((item) => !item.name)) {
      setMessage("Nama paket tidak boleh kosong.");
      return;
    }
    savePackages(cleaned);
    setDraft(cleaned);
    setMessage("Perubahan paket berhasil disimpan.");
  };

  const reset = () => {
    setDraft(DEFAULT_PACKAGES.map((item) => ({ ...item })));
    setMessage("Daftar default dipulihkan. Klik Simpan Perubahan untuk menerapkannya.");
  };

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-orange-50 via-white to-red-50 p-4">
        <form onSubmit={login} className="w-full max-w-md rounded-xl bg-white p-8 shadow-2xl">
          <Image src="/logo_black.png" width={144} height={48} className="mx-auto mb-6 h-auto w-36" alt="DataPinter" />
          <h1 className="mb-1 text-center text-xl font-bold text-gray-800">Pengaturan Paket</h1>
          <p className="mb-5 text-center text-sm text-gray-500">Masukkan password untuk melanjutkan.</p>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
            placeholder="Password"
            autoFocus
          />
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <button className="mt-4 w-full rounded-lg bg-orange-500 py-3 font-medium text-white hover:bg-orange-600">Masuk</button>
          <Link href="/" className="mt-4 block text-center text-sm text-gray-500 hover:text-orange-600">Kembali ke invoice</Link>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-linear-to-br from-orange-50 via-white to-red-50 px-4 py-8 text-gray-800">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Pengaturan Paket</h1>
            <p className="mt-1 text-sm text-gray-500">Harga tahunan pada invoice dihitung otomatis dari harga per bulan × 12.</p>
          </div>
          <Link href="/" className="rounded-lg border border-orange-500 px-4 py-2 text-sm font-medium text-orange-600 hover:bg-orange-50">← Kembali ke Invoice</Link>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-3xl text-left text-sm">
              <thead className="bg-orange-50 text-gray-700">
                <tr>
                  <th className="px-4 py-3">Nama Paket</th>
                  <th className="px-4 py-3">Harga Bulanan</th>
                  <th className="px-4 py-3">Harga/Bulan (Tahunan)</th>
                  <th className="px-4 py-3">Total Tahunan</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((item) => (
                  <tr key={item.id}>
                    <td className="p-3"><input value={item.name} onChange={(e) => update(item.id, "name", e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" /></td>
                    <td className="p-3"><input type="text" inputMode="numeric" value={`Rp ${rupiah.format(item.monthlyPrice)}`} onChange={(e) => update(item.id, "monthlyPrice", e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" /></td>
                    <td className="p-3"><input type="text" inputMode="numeric" value={`Rp ${rupiah.format(item.yearlyMonthlyPrice)}`} onChange={(e) => update(item.id, "yearlyMonthlyPrice", e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2" /></td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold">Rp {rupiah.format(item.yearlyMonthlyPrice * 12)}</td>
                    <td className="p-3 text-right"><button onClick={() => removePackage(item.id)} disabled={rows.length === 1} className="rounded-lg px-3 py-2 text-red-600 hover:bg-red-50 disabled:opacity-30">Hapus</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 p-4">
            <div className="flex gap-2">
              <button onClick={addPackage} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50">+ Tambah Paket</button>
              <button onClick={reset} className="rounded-lg px-4 py-2 text-sm text-gray-500 hover:bg-gray-100">Pulihkan Default</button>
            </div>
            <button onClick={save} className="rounded-lg bg-orange-500 px-5 py-2 font-medium text-white hover:bg-orange-600">Simpan Perubahan</button>
          </div>
        </div>
        {message && <p className={`mt-4 rounded-lg px-4 py-3 text-sm ${message.startsWith("Perubahan") ? "bg-green-50 text-green-700" : "bg-yellow-50 text-yellow-700"}`}>{message}</p>}
        <p className="mt-4 text-xs text-gray-500">Data tersimpan di browser ini. Browser atau perangkat lain memiliki pengaturan paketnya sendiri.</p>
      </div>
    </main>
  );
}
